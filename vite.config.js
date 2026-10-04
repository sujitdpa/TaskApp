import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tasksHandler from './api/tasks.js';
import ideationHandler from './api/ideation.js';

export default defineConfig({
  plugins: [
    react(),
    {
      name: 'api-server-middleware',
      configureServer(server) {
        server.middlewares.use(async (req, res, next) => {
          const isTasks = req.url && req.url.startsWith('/api/tasks');
          const isIdeation = req.url && req.url.startsWith('/api/ideation');
          
          if (isTasks || isIdeation) {
            const activeHandler = isIdeation ? ideationHandler : tasksHandler;
            const urlObj = new URL(req.url, 'http://localhost:3000');
            req.query = Object.fromEntries(urlObj.searchParams);

            if (req.method === 'POST' || req.method === 'PATCH' || req.method === 'PUT') {
              let body = '';
              req.on('data', chunk => { body += chunk; });
              req.on('end', async () => {
                try {
                  req.body = body ? JSON.parse(body) : {};
                } catch (e) {
                  req.body = {};
                }
                res.status = (code) => { res.statusCode = code; return res; };
                res.json = (data) => {
                  res.setHeader('Content-Type', 'application/json');
                  res.end(JSON.stringify(data));
                };
                await activeHandler(req, res);
              });
              return;
            }

            res.status = (code) => { res.statusCode = code; return res; };
            res.json = (data) => {
              res.setHeader('Content-Type', 'application/json');
              res.end(JSON.stringify(data));
            };
            await activeHandler(req, res);
            return;
          }
          next();
        });
      }
    }
  ],
  server: {
    port: 3000,
    open: false,
    host: true
  }
});
