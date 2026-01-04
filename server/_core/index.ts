import "dotenv/config";
import express from "express";
import { createServer } from "http";
import net from "net";
import { createExpressMiddleware } from "@trpc/server/adapters/express";
import { registerOAuthRoutes } from "./oauth";
import { appRouter } from "../routers";
import { createContext } from "./context";
import { serveStatic, setupVite } from "./vite";
import { getDb } from "../db";
import { ebookDownloads } from "../../drizzle/schema";
import { eq, sql } from "drizzle-orm";
import path from "path";
import fs from "fs";
import { handleStripeWebhook } from "../api/webhooks/stripe";
import { initializeCronJobs } from "../api/services/cronJobs";

// Add error handlers at the top level
process.on("unhandledRejection", (err) => console.error("[unhandledRejection]", err));
process.on("uncaughtException", (err) => console.error("[uncaughtException]", err));
console.log("[boot] starting server...");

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
  try {
    console.log("[boot] initializing express app...");
    const app = express();
    const server = createServer(app);
    console.log("[boot] express app created");
  // Configure body parser with larger size limit for file uploads
  app.use(express.json({ limit: "50mb" }));
  app.use(express.urlencoded({ limit: "50mb", extended: true }));
  
  // Initialize cron jobs for reminders
  initializeCronJobs();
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
        .set({ downloadedAt: sql`NOW()` })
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
  
  // Test email endpoint (dev only)
  app.get('/api/dev/test-email', async (_req, res) => {
    try {
      const { sendNotificationEmail } = await import('../email');
      await sendNotificationEmail({
        to: process.env.ADMIN_EMAIL!,
        subject: 'Test Brevo - High Level Business',
        html: '<p>Test OK - Brevo is working!</p>'
      });
      res.json({ ok: true, message: 'Email sent successfully' });
    } catch (err: any) {
      console.error('[test-email] error:', err);
      res.status(500).json({ ok: false, error: String(err?.message ?? err) });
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
    console.log(`[boot] Server running on http://localhost:${port}/`);
  });
  } catch (error) {
    console.error("[boot] Fatal error during startup:", error);
    process.exit(1);
  }
}

startServer().catch(console.error);
