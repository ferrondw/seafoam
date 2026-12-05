import { JobState } from "@app/core/JobState.js";
import type { Job } from "@app/core/Job.js";
import EventEmitter from "node:events";

export class Queue {
    public static Jobs: Job[] = [];
    public static EventEmitter = new EventEmitter();

    private static _running: boolean;

    public static Enqueue(job: Job) {
        console.log(`Enqueued using ${job.Provider?.Name}`);
        this.Jobs.push(job);
        job.EventEmitter.on('changed', () => { this.EventEmitter.emit('changed'); });

        if (this._running) return job;

        this._running = true;
        this.Process();

        return job;
    }

    public static Abort(job: Job) {
        job.Abort();
    }

    public static async Process() {
        while (true) {
            var job = this.Jobs.find(job => { return job.State === JobState.Queued });

            if (job === undefined) {
                this._running = false;
                return;
            }

            await job.Start();
        }
    }
}
