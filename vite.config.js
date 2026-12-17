import { defineConfig } from "vite";

// Vite 8 compiles JSX itself (Oxc), so no React plugin is needed. The SWC plugin
// fails to load on this machine (its native cache folder has the wrong permissions).
export default defineConfig(({ command, isPreview }) => ({
  base: command === "build" || isPreview ? "/XCOMTMG-versus-mode-builder/" : "/",
  oxc: { jsx: { runtime: "automatic" } },
  server: { port: 5191 },
}));
