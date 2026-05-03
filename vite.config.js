import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from "@tailwindcss/vite";


// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    // Bind IPv4 + IPv6 so http://localhost:5173 works when the browser uses 127.0.0.1
    host: true,
    port: 5173,
    strictPort: true,
    proxy: {
      "^/backend": {
        target: "http://127.0.0.1:5000",
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/backend/, "") || "/",
      },
    },
  },
})
