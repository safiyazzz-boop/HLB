import "dotenv/config";
import express from "express";
import { createServer } from "http";
import net from "net";
import { createExpressMiddleware } from "@trpc/server/adapters/express";
import { registerOAuthRoutes } from "./oauth";
import { appRouter } from "../routers";
import { createContext } from "./context";
import { serveStatic, setupVite } from "./vite";
import path from "path";
import fs from "fs";

function isPortAvailable(port: number): Promise<boolean> {
  return new Promise(resolve => {
    const server = net.createServer();
    server.listen(port, () => {
      server.close(() => resolve(true));
    });
    server.on("error", () => resolve(false));
  });
}

async function findAvailablePort(startPort: number = 3000): Promise<number> {
  for (let port = startPort; port < startPort + 20; port++) {
    if (await isPortAvailable(port)) {
      return port;
    }
  }
  throw new Error(`No available port found starting from ${startPort}`);
}

async function startServer() {
  const app = express();
  const server = createServer(app);
  // Configure body parser with larger size limit for file uploads
  app.use(express.json({ limit: "50mb" }));
  app.use(express.urlencoded({ limit: "50mb", extended: true }));
  // OAuth callback under /api/oauth/callback
  registerOAuthRoutes(app);
  
  // Download ebook route
  app.get('/api/download-ebook', (req, res) => {
    try {
      const token = req.query.token as string;
      if (!token) return res.status(400).send('Invalid token');

      const decoded = Buffer.from(token, 'base64').toString();
      const [clientId, ebookId, expires] = decoded.split(':');
      
      if (Date.now() > Number(expires)) {
        return res.status(410).send('Link expired');
      }

      const ebookFilenames: { [key: number]: string } = {
        1: 'Ebook-entreprise-individuelle-SASU.pdf',
      };

      const filename = ebookFilenames[Number(ebookId)];
      if (!filename) return res.status(404).send('Ebook not found');

      const filePath = path.join(process.cwd(), 'public', 'ebooks', filename);
      
      if (!fs.existsSync(filePath)) {
        return res.status(404).send('File not found');
      }

      res.download(filePath, filename);
    } catch (error) {
      res.status(400).send('Invalid token');
    }
  });

  // Track ebook view route
  app.get('/api/track-ebook', async (req, res) => {
    try {
      const clientId = req.query.client_id as string;
      const ebookId = req.query.ebook_id as string;
      const page = req.query.page as string;

      console.log(`[EBOOK TRACKING] Client: ${clientId}, Ebook: ${ebookId}, Page: ${page}`);

      const pixel = Buffer.from([
        0x47, 0x49, 0x46, 0x38, 0x39, 0x61, 0x01, 0x00, 0x01, 0x00, 0x80, 0x00,
        0x00, 0xff, 0xff, 0xff, 0x00, 0x00, 0x00, 0x21, 0xf9, 0x04, 0x01, 0x0a,
        0x00, 0x01, 0x00, 0x2c, 0x00, 0x00, 0x00, 0x00, 0x01, 0x00, 0x01, 0x00,
        0x00, 0x02, 0x02, 0x4c, 0x01, 0x00, 0x3b,
      ]);

      res.set('Content-Type', 'image/gif');
      res.set('Cache-Control', 'no-cache, no-store, must-revalidate');
      res.send(pixel);
    } catch (error) {
      res.status(500).send('Error tracking view');
    }
  });
  
  // tRPC API
  app.use(
    "/api/trpc",
    createExpressMiddleware({
      router: appRouter,
      createContext,
    })
  );
  // development mode uses Vite, production mode uses static files
  if (process.env.NODE_ENV === "development") {
    await setupVite(app, server);
  } else {
    serveStatic(app);
  }

  const preferredPort = parseInt(process.env.PORT || "3000");
  const port = await findAvailablePort(preferredPort);

  if (port !== preferredPort) {
    console.log(`Port ${preferredPort} is busy, using port ${port} instead`);
  }

  server.listen(port, () => {
    console.log(`Server running on http://localhost:${port}/`);
  });
}

startServer().catch(console.error);
