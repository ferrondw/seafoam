import { ProviderRegistry } from '@app/services/ProviderRegistry.js';
import { WebSocket, WebSocketServer, type RawData } from 'ws';
import { Queue } from '@app/services/Queue.js';
import { createServer } from 'node:http';
import { Job } from '@app/core/Job.js';
import config from '@app/config.js';
import express from 'express';
import path from 'node:path';

const app = express();
const server = createServer(app);
const wss = new WebSocketServer({ server: server });

app.use(express.json());
app.use(express.static(path.resolve(config.rootDir, "./public")));
server.listen(config.port, () => {
	console.log(`Server running at http://localhost:${config.port}`);
});

await ProviderRegistry.Refresh();
Queue.EventEmitter.on('changed', () => { broadcast({ type: 'queue:update', message: JSON.stringify(Queue.Jobs) }); });

function broadcast(data: { type: string, message: string }): void {
	wss.clients.forEach(client => {
		send(client, data);
	});
}

function send(ws: WebSocket, data: { type: string, message: string }): void {
	if (ws.readyState === WebSocket.OPEN) {
		ws.send(JSON.stringify(data));
	}
}

wss.on("connection", ws => {
	send(ws, { type: 'queue:update', message: JSON.stringify(Queue.Jobs) });

	ws.on("message", (data: RawData) => {
		var parsed: { type: string, message: string };
		try {
			parsed = JSON.parse(data.toString());
		} catch {
			send(ws, { type: "error", message: "Invalid JSON" });
			return;
		}

		if (parsed.type === "queue:add") {
			const url = new URL(parsed.message);
			const foundProvider = ProviderRegistry.FindByUrl(url);
			if (foundProvider === null) return;

			Queue.Enqueue(new Job(url));
		}

		if (parsed.type === "url:validate") {
			const url = new URL(parsed.message);
			const foundProvider = ProviderRegistry.FindByUrl(url) !== null;
			send(ws, { type: "url:validate", message: JSON.stringify(foundProvider) });
		}
	});
});