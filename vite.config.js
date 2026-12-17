import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

function createApiProxy(port) {
  return {
    target: `http://127.0.0.1:${port}`,
    changeOrigin: false,
    configure(proxy) {
      proxy.on('error', (_error, _req, res) => {
        if (!res || typeof res.writeHead !== 'function' || res.headersSent || res.writableEnded)
          return;
        res.writeHead(503, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(
          JSON.stringify({
            message:
              'ยังเชื่อมต่อระบบบันทึกไม่ได้ (ยังไม่ได้เปิดเซิร์ฟเวอร์ API) ลองรัน npm run dev แล้วลองอีกครั้งนะ',
          }),
        );
      });
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const apiProxy = createApiProxy(env.PORT || 3001);
  return {
    plugins: [react(), tailwindcss()],
    base: './',
    server: {
      port: 5173,
      strictPort: true,
      proxy: { '/api': apiProxy },
    },
    preview: {
      proxy: { '/api': apiProxy },
    },
  };
});
