import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from 'path'
import { spawn } from 'child_process'

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    {
      name: 'start-mock-server',
      configureServer(server) {
        // Spawn the mock backend server
        const child = spawn('node', ['server.cjs'], {
          stdio: 'inherit',
          shell: true
        });

        // Ensure the child process is killed when the Vite server closes
        server.httpServer?.on('close', () => {
          child.kill();
        });
      }
    }
  ],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    proxy: {
      '/api': {
        target: 'http://localhost:3001',
        changeOrigin: true,
      },
    },
  },
})

