import type { Provider } from "@app/core/Provider.js";
import { pathToFileURL } from "node:url";
import config from "@app/config.js";
import path from "node:path";
import fg from "fast-glob";

export class ProviderRegistry {
    private static _providers: Provider[] = [];

    public static async Refresh() {
        const files = await fg("**/*.ts", { cwd: path.resolve(config.rootDir, "./providers"), absolute: true });
        this._providers = await Promise.all(
            files.map(async file => {
                const module = await import(pathToFileURL(file).href);
                return new module.default();
            })
        );
        console.log(`Loaded ${this._providers.length} providers!`);
    }

    public static GetAll() {
        return this._providers;
    }

    public static FindByUrl(url: URL): Provider | null {
        return this._providers.find(provider => provider.Supports(url)) ?? null;
    }
}