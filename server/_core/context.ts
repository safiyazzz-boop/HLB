import type { CreateExpressContextOptions } from "@trpc/server/adapters/express";
import { sdk } from "./sdk";
import { getDb } from "../db";
import { ENV } from "./env";
import jwt from "jsonwebtoken";
import { adminAccounts } from "../../drizzle/schema";
import { eq } from "drizzle-orm";

// Type User simple pour OAuth Manus et Admin
export type User = {
  id: number;
  openId: string;
  name: string;
  email: string;
  role: 'admin' | 'user';
  loginMethod: null | string;
  createdAt: Date;
  updatedAt: Date;
  lastSignedIn: Date;
};

// Type pour le payload JWT admin
type AdminSessionPayload = {
  adminId: number;
  email: string;
  type: 'admin_session';
};

// Fonction pour vérifier le token admin_session
function verifyAdminSessionToken(token: string): AdminSessionPayload | null {
  try {
    const payload = jwt.verify(token, ENV.jwtSecret) as AdminSessionPayload;
    if (payload.type === 'admin_session') {
      return payload;
    }
    return null;
  } catch {
    return null;
  }
}

// Type Context tRPC avec db et user
export type TrpcContext = {
  req: CreateExpressContextOptions["req"];
  res: CreateExpressContextOptions["res"];
  user: User | null;
  db: Awaited<ReturnType<typeof getDb>>;
};

// Fonction pour créer le context
export async function createContext(
  opts: CreateExpressContextOptions
): Promise<TrpcContext> {
  let user: User | null = null;
  const db = await getDb();

  // 1. D'abord, vérifier le cookie admin_session
  const adminSessionCookie = opts.req.cookies?.admin_session;
  if (adminSessionCookie) {
    const payload = verifyAdminSessionToken(adminSessionCookie);
    if (payload) {
      // Récupérer le compte admin depuis la base de données
      const [adminAccount] = await db
        .select()
        .from(adminAccounts)
        .where(eq(adminAccounts.id, payload.adminId))
        .limit(1);

      if (adminAccount && adminAccount.emailVerified) {
        // Créer un objet User compatible pour les comptes admin
        user = {
          id: adminAccount.id,
          openId: `admin_${adminAccount.id}`,
          name: adminAccount.name,
          email: adminAccount.email,
          role: 'admin',
          loginMethod: 'admin_session',
          createdAt: adminAccount.createdAt,
          updatedAt: adminAccount.createdAt,
          lastSignedIn: adminAccount.lastLoginAt || adminAccount.createdAt,
        };
      }
    }
  }

  // 2. Si pas d'admin session, essayer OAuth Manus (fallback)
  if (!user) {
    try {
      user = await sdk.authenticateRequest(opts.req);
    } catch (error) {
      // Authentication is optional for public procedures
      user = null;
    }
  }

  return {
    req: opts.req,
    res: opts.res,
    user,
    db,
  };
}
