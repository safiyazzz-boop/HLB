import type { CreateExpressContextOptions } from "@trpc/server/adapters/express";
import { sdk } from "./sdk";
import { getDb } from "../db-client";

// Type User simple pour OAuth Manus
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

// Fonction pour créer le context
export async function createContext(
  opts: CreateExpressContextOptions
): Promise<TrpcContext> {
  let user: User | null = null;

  try {
    user = await sdk.authenticateRequest(opts.req);
  } catch (error) {
    // Authentication is optional for public procedures
    user = null;
  }

  const db = await getDb();

  return {
    req: opts.req,
    res: opts.res,
    user,
    db,
  };
}
