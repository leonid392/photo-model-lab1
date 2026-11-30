import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";

// Плагин @vitejs/plugin-vue компилирует однофайловые компоненты .vue.
export default defineConfig({
    plugins: [vue()]
});
