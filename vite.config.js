import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000, // Фиксируем порт, чтобы не искать его
    open: true,  // Автоматически открывать браузер
    host: true   // <--- ДОБАВЬТЕ ЭТУ СТРОКУ (Разрешает доступ по локальной сети)
  }
})