import { ProviderResult } from "@app/core/ProviderResult.js";
import { ProviderProgress } from "@app/core/ProviderProgress.js";
import type { Progress } from "@app/core/Progress.js";
import { setTimeout } from "node:timers/promises"; // https://stackoverflow.com/questions/14226803/wait-5-seconds-before-executing-next-line
import { Provider } from "@app/core/Provider.js";

export default class OneProvider extends Provider {
    public Name = "One";

    public Supports(uri: URL): boolean { return uri.host.includes('one') }

    public async Download(url: URL, progress: Progress<ProviderProgress>, signal: AbortSignal): Promise<ProviderResult> {
        for (let index = 0; index <= 100; index++) {
            progress.Report(new ProviderProgress(index, "Downloading one thing..."));
            await setTimeout(20);
        }

        return new ProviderResult(true, "Downloaded one thing!");
    }
}