import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { componentTagger } from "lovable-tagger";
import { createApiMiddleware } from "./server/api.js";

// Mounts the local admin/content API on the Vite dev server so
// `npm run dev` serves both the site and the admin editor.
const localApiPlugin = () => ({
  name: "natyakshetra-local-api",
  configureServer(server: { middlewares: { use: (handler: unknown) => void } }) {
    server.middlewares.use(createApiMiddleware());
  },
});

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  server: {
    host: "::",
    port: 8080,
  },
  plugins: [
    react(),
    mode === "development" && componentTagger(),
    localApiPlugin(),
  ].filter(Boolean),
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
}));
