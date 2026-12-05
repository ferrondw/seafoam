import type { ProviderResult } from "@app/core/ProviderResult.js";
import { ProviderProgress } from "@app/core/ProviderProgress.js";
import type { Progress } from "@app/core/Progress.js";
import { Provider } from "@app/core/Provider.js";

export default class FailingProvider extends Provider {
    public Name = "Failing";

    public Supports(uri: URL): boolean { return uri.host.includes('error') }

    public async Download(url: URL, progress: Progress<ProviderProgress>, signal: AbortSignal): Promise<ProviderResult> {
        throw new Error(); // test thingy
    }
}