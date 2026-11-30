import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";

const root = dirname(fileURLToPath(import.meta.url));

// Многостраничный режим: каждая HTML-страница — отдельная точка входа сборки.
export default defineConfig({
    build: {
        rollupOptions: {
            input: {
                main: resolve(root, "index.html"),
                catalog: resolve(root, "catalog.html"),
                collection: resolve(root, "collection.html"),
                detail: resolve(root, "detail.html"),
                checkout: resolve(root, "checkout.html")
            }
        }
    }
});
