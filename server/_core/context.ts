import type { CreateExpressContextOptions } from "@trpc/server/adapters/express";
import { getDb } from "../db";
import jwt from 'jsonwebtoken';
import { ENV } from "./env";
import { adminAccounts } from '../../drizzle/schema';
import { eq } from 'drizzle-orm';

// Type User pour les comptes admin créés via /admin/register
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

// Type Context tRPC avec db et user
export type TrpcContext = {
  req: CreateExpressContextOptions["req"];
  res: CreateExpressContextOptions["res"];
  user: User | null;
  db: Awaited<ReturnType<typeof getDb>>;
};

// Helper: Verify JWT admin session
function verifyAdminSessionToken(token: string): { adminId: number; email: string } | null {
  try {
    const decoded = jwt.verify(token, ENV.jwtSecret) as any;
    if (decoded.type !== 'admin_session') return null;
    return { adminId: decoded.adminId, email: decoded.email };
  } catch {
    return null;
  }
}

// Fonction pour créer le context
export async function createContext(
  opts: CreateExpressContextOptions
): Promise<TrpcContext> {
  let user: User | null = null;
  const db = await getDb();

  try {
    // Vérifier le cookie admin_session (comptes créés via /admin/register)
    const adminSessionToken = opts.req.cookies?.admin_session;
    
    if (adminSessionToken) {
      const decoded = verifyAdminSessionToken(adminSessionToken);
      
      if (decoded) {
        // Récupérer les infos du compte admin depuis la base de données
        const adminAccount = await db.query.adminAccounts.findFirst({
          where: eq(adminAccounts.id, decoded.adminId),
        });
        
        if (adminAccount && adminAccount.emailVerified) {
          // Créer un objet User compatible avec le système existant
          user = {
            id: adminAccount.id,
            openId: `admin_${adminAccount.id}`,
            name: adminAccount.name,
            email: adminAccount.email,
            role: 'admin',
            loginMethod: 'email',
            createdAt: adminAccount.createdAt || new Date(),
            updatedAt: adminAccount.createdAt || new Date(),
            lastSignedIn: adminAccount.lastLoginAt || new Date(),
          };
        }
      }
    }
  } catch (error) {
    // Authentication is optional for public procedures
    user = null;
  }

  return {
    req: opts.req,
    res: opts.res,
    user,
    db,
  };
}
