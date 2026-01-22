import "dotenv/config";
import express from "express";
import cookieParser from "cookie-parser";
import { createServer } from "http";
import net from "net";
import { createExpressMiddleware } from "@trpc/server/adapters/express";
import { registerOAuthRoutes } from "./oauth";
import { appRouter } from "../routers";
import { createContext } from "./context";
import { serveStatic, setupVite } from "./vite";
import { getDb } from "../db";
import { ebookDownloads } from "../../drizzle/schema";
import { eq } from "drizzle-orm";
import path from "path";
import fs from "fs";
import { handleStripeWebhook } from "../api/webhooks/stripe";
import sandboxBridgeRouter from "../api/routers/sandboxBridge";
import cron from 'node-cron';
import { checkAndSendReminders } from "../services/reminderService";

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

let isServerReady = false;

async function startServer() {
  const app = express();
  const server = createServer(app);
  
  // Healthcheck endpoint - MUST be first for orchestration/wait-on
  app.get('/healthz', (req, res) => {
    if (isServerReady) {
      res.status(200).json({ status: 'ok', timestamp: new Date().toISOString() });
    } else {
      res.status(503).json({ status: 'initializing' });
    }
  });
  
  // Trust proxy - OBLIGATOIRE derrière Cloudflare/reverse proxy pour les cookies Secure
  app.set('trust proxy', 1);
  
  // Cookie parser - OBLIGATOIRE pour lire les cookies (req.cookies)
  app.use(cookieParser());
  
  // Configure body parser with larger size limit for file uploads
  app.use(express.json({ limit: "50mb" }));
  app.use(express.urlencoded({ limit: "50mb", extended: true }));
  // OAuth callback under /api/oauth/callback
  registerOAuthRoutes(app);
  
  // Endpoint pour télécharger l'ebook
  app.get('/api/download-ebook', async (req, res) => {
    try {
      const token = req.query.token as string;
      if (!token) {
        return res.status(400).json({ error: 'Token manquant' });
      }

      // Vérifier que le token existe
      const db = await getDb();
      const download = await db.query.ebookDownloads.findFirst({
        where: eq(ebookDownloads.token, token),
      });

      if (!download) {
        return res.status(404).json({ error: 'Token invalide ou expiré' });
      }

      // Mettre à jour la date de téléchargement
      await db.update(ebookDownloads)
        .set({ downloadedAt: new Date() })
        .where(eq(ebookDownloads.token, token));

      // Chemin du fichier PDF
      const pdfPath = path.join(process.cwd(), 'client', 'public', 'ebooks', 'Ebook-entreprise-individuelle-SASU.pdf');

      // Vérifier que le fichier existe
      if (!fs.existsSync(pdfPath)) {
        return res.status(404).json({ error: 'Fichier PDF non trouvé' });
      }

      // Envoyer le fichier
      res.download(pdfPath, 'ebook-high-level-business.pdf');
    } catch (error) {
      console.error('Erreur lors du téléchargement:', error);
      res.status(500).json({ error: 'Erreur serveur' });
    }
  });
  
  // Webhook Stripe (doit être avant express.json pour accéder au raw body)
  app.post('/api/webhooks/stripe', express.raw({ type: 'application/json' }), handleStripeWebhook);
  
  // Bridge inter-sandbox
  app.use("/api", sandboxBridgeRouter);
  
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
    isServerReady = true;
    console.log(`✅ Server is ready and accepting requests`);
  });

  // Initialize reminder cron job (runs every hour)
  console.log('🕐 Initializing reminder cron job (runs every hour)...');
  cron.schedule('0 * * * *', async () => {
    try {
      await checkAndSendReminders();
    } catch (error) {
      console.error('❌ Reminder cron job failed:', error);
    }
  });
  console.log('✅ Reminder cron job initialized');
}

startServer().catch(console.error);

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM received, shutting down gracefully...');
  process.exit(0);
});

process.on('SIGINT', () => {
  console.log('SIGINT received, shutting down gracefully...');
  process.exit(0);
});
