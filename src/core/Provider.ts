import type { ProviderProgress } from "@app/core/ProviderProgress.js";
import type { ProviderResult } from "@app/core/ProviderResult.js";
import type { Progress } from "@app/core/Progress.js";

export abstract class Provider {
    public abstract Name: string;
    public abstract Supports(uri: URL): boolean;
    public abstract Download(uri: URL, report: Progress<ProviderProgress>, signal: AbortSignal): Promise<ProviderResult>;
} 