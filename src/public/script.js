const enqueueButton = document.getElementById('enqueueButton');
const urlInput = document.getElementById('search');
const queueContainer = document.getElementById('queue');

var socketReconnectInterval = null;
var socket;
setupWebSocket();

async function validateUrl() {
    socket.send(JSON.stringify({ type: "url:validate", message: urlInput.value.trim() }));
}

async function enqueue() {
    socket.send(JSON.stringify({ type: "queue:add", message: urlInput.value.trim() }));
}

async function renderQueue(data) {
    const queue = JSON.parse(data);
    if (queue.length < 1) return;

    var html = '';
    queue.forEach(job => {
        html += `<div class="job"><h1>${job.Provider.Name}</h1><p>${job.UUID}</p><p>${job.Progress?.Progress}</p></div>`
    });
    queueContainer.innerHTML = html;
}

//#region WebSocket
// original implementation from Gusarski
function setupWebSocket() {
    var protocol = location.protocol === 'https:' ? 'wss://' : 'ws://';
    socket = new WebSocket(protocol + location.host);

    socket.addEventListener('open', () => {
        console.log('WebSocket connected');
        if (!socketReconnectInterval) return;

        clearInterval(socketReconnectInterval);
        socketReconnectInterval = null;
    });

    socket.addEventListener('close', () => {
        console.log('WebSocket disconnected');
        attemptReconnect();
    });

    socket.addEventListener('error', () => {
        console.error('WebSocket error');
        attemptReconnect();
    });

    socket.addEventListener('message', event => {
        var data = JSON.parse(event.data);
        console.log(data);
        switch (data.type) {
            case 'queue:update':
                renderQueue(data.message);
                break;
            case 'url:validate':
                enqueueButton.classList.toggle('hidden', data.message !== 'true');
                break;
            default: break;
        }
    });
}

function attemptReconnect() {
    if (!socketReconnectInterval) {
        socketReconnectInterval = setInterval(() => {
            console.log('Attempting to reconnect WebSocket...');
            setupWebSocket();
        }, 1000);
    }
}
//#endregion