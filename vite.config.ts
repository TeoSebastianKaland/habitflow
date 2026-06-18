import path from "node:path"
import react from "@vitejs/plugin-react"
import { defineConfig } from "vitest/config"

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  build: {
    rollupOptions: {
      output: {
        // Split heavy vendors into their own chunks so the initial bundle isn't
        // one monolithic file — they cache independently and load in parallel.
        manualChunks(id) {
          if (!id.includes("node_modules")) return undefined
          if (id.includes("framer-motion")) return "vendor-motion"
          if (id.includes("@supabase")) return "vendor-supabase"
          if (id.includes("@tanstack")) return "vendor-query"
          if (id.includes("lucide-react")) return "vendor-icons"
          if (
            id.includes("react-hook-form") ||
            id.includes("@hookform") ||
            id.includes("zod")
          ) {
            return "vendor-forms"
          }
          if (
            id.includes("react-router") ||
            id.includes("react-dom") ||
            id.includes("/react/") ||
            id.includes("scheduler")
          ) {
            return "vendor-react"
          }
          return "vendor"
        },
      },
    },
  },
  test: {
    globals: true,
    environment: "jsdom",
    setupFiles: "./src/test/setup.ts",
  },
})
