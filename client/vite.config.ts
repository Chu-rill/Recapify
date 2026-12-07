import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  server: {
    port: 5173,
    host: true,
  },
  build: {
    // No maps in the deployed folder. Build with SOURCEMAP=1 to write unlinked
    // maps for uploading to an error tracker (then keep them out of the deploy).
    sourcemap: process.env.SOURCEMAP ? "hidden" : false,
    rollupOptions: {
      output: {
        manualChunks: {
          react: ["react", "react-dom"],
          radix: ["@radix-ui/react-icons", "@radix-ui/react-slot"],
        },
      },
    },
  },
});