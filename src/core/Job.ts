import { ProviderRegistry } from "@app/services/ProviderRegistry.js";
import { ProviderProgress } from "@app/core/ProviderProgress.js";
import { ProviderResult } from "@app/core/ProviderResult.js";
import type { Provider } from "@app/core/Provider.js";
import { Progress } from "@app/core/Progress.js";
import { JobState } from "@app/core/JobState.js";
import { randomUUID } from "node:crypto";
import EventEmitter from "node:events";

export class Job {
    constructor(public Url: URL) {
        this.Provider = ProviderRegistry.FindByUrl(Url);
    }

    public readonly Provider: Provider | null;
    public readonly UUID = randomUUID();

    public State: JobState = JobState.Queued;
    public Progress: ProviderProgress = new ProviderProgress(0);
    public Result?: ProviderResult;

    public readonly EventEmitter = new EventEmitter(); // https://nodejs.org/learn/asynchronous-work/the-nodejs-event-emitter
    public readonly AbortController: AbortController = new AbortController();

    public async Start() {
        try {
            this.State = JobState.Running;
            var progress = new Progress<ProviderProgress>(progress => { this.Progress = progress; this.EventEmitter?.emit('changed'); });

            if (this.Provider === null) throw new Error(`Job ${this.UUID} doesn't have a provider!`);
            this.Result = await this.Provider.Download(this.Url, progress, this.AbortController.signal);
        }
        catch {
            const aborted = this.AbortController.signal.aborted;
            this.State = aborted ? JobState.Cancelled : JobState.Failed;
            this.Result = new ProviderResult(false, `Job ${aborted ? "cancelled" : "failed"}!`);
        }
        finally {
            this.EventEmitter?.emit('changed');
        }
    }

    public Abort() {
        this.AbortController.abort();
    }
}