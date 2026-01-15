import { z } from 'zod';
import { publicProcedure, adminProcedure, router } from '../../_core/trpc';
import { TRPCError } from '@trpc/server';
import { adminAccounts } from '../../../drizzle/schema';
import { eq } from 'drizzle-orm';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import { sendConfirmationEmail } from '../../email';
import { ENV } from '../../_core/env';

const SALT_ROUNDS = 12;
const TOKEN_EXPIRY_HOURS = 24;
const JWT_EXPIRY = '7d';

// Helper: Generate random token
function generateToken(): string {
  return crypto.randomBytes(32).toString('hex');
}

// Helper: Generate JWT for session
function generateSessionToken(adminId: number, email: string): string {
  return jwt.sign(
    { adminId, email, type: 'admin_session' },
    ENV.jwtSecret,
    { expiresIn: JWT_EXPIRY }
  );
}

// Helper: Verify JWT
function verifySessionToken(token: string): { adminId: number; email: string } | null {
  try {
    const decoded = jwt.verify(token, ENV.jwtSecret) as any;
    if (decoded.type !== 'admin_session') return null;
    return { adminId: decoded.adminId, email: decoded.email };
  } catch {
    return null;
  }
}

// Email template for verification
function getVerificationEmailHtml(name: string, verificationUrl: string): string {
  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
  <div style="background: linear-gradient(135deg, #0055A5 0%, #003d7a 100%); padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
    <h1 style="color: white; margin: 0; font-size: 28px;">High Level Business</h1>
    <p style="color: #e0e0e0; margin: 10px 0 0 0;">Administration</p>
  </div>
  
  <div style="background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px;">
    <h2 style="color: #0055A5; margin-top: 0;">Confirmez votre adresse email</h2>
    
    <p>Bonjour <strong>${name}</strong>,</p>
    
    <p>Merci de vous être inscrit en tant qu'administrateur sur High Level Business.</p>
    
    <p>Pour activer votre compte, veuillez cliquer sur le bouton ci-dessous :</p>
    
    <div style="text-align: center; margin: 30px 0;">
      <a href="${verificationUrl}" style="background: #00D4B5; color: white; padding: 15px 30px; text-decoration: none; border-radius: 5px; font-weight: bold; display: inline-block;">
        Confirmer mon email
      </a>
    </div>
    
    <p style="color: #666; font-size: 14px;">Ce lien expire dans 24 heures.</p>
    
    <p style="color: #666; font-size: 14px;">Si vous n'avez pas créé de compte, vous pouvez ignorer cet email.</p>
    
    <hr style="border: none; border-top: 1px solid #ddd; margin: 30px 0;">
    
    <p style="color: #999; font-size: 12px; text-align: center;">
      © ${new Date().getFullYear()} High Level Business. Tous droits réservés.
    </p>
  </div>
</body>
</html>
  `;
}

// Email template for password reset
function getPasswordResetEmailHtml(name: string, resetUrl: string): string {
  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
  <div style="background: linear-gradient(135deg, #0055A5 0%, #003d7a 100%); padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
    <h1 style="color: white; margin: 0; font-size: 28px;">High Level Business</h1>
    <p style="color: #e0e0e0; margin: 10px 0 0 0;">Administration</p>
  </div>
  
  <div style="background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px;">
    <h2 style="color: #0055A5; margin-top: 0;">Réinitialisation de votre mot de passe</h2>
    
    <p>Bonjour <strong>${name}</strong>,</p>
    
    <p>Vous avez demandé à réinitialiser votre mot de passe pour votre compte administrateur High Level Business.</p>
    
    <p>Cliquez sur le bouton ci-dessous pour définir un nouveau mot de passe :</p>
    
    <div style="text-align: center; margin: 30px 0;">
      <a href="${resetUrl}" style="background: #00D4B5; color: white; padding: 15px 30px; text-decoration: none; border-radius: 5px; font-weight: bold; display: inline-block;">
        Réinitialiser mon mot de passe
      </a>
    </div>
    
    <p style="color: #666; font-size: 14px;">Ce lien expire dans 1 heure.</p>
    
    <p style="color: #666; font-size: 14px;">Si vous n'avez pas demandé cette réinitialisation, vous pouvez ignorer cet email. Votre mot de passe restera inchangé.</p>
    
    <hr style="border: none; border-top: 1px solid #ddd; margin: 30px 0;">
    
    <p style="color: #999; font-size: 12px; text-align: center;">
      © ${new Date().getFullYear()} High Level Business. Tous droits réservés.
    </p>
  </div>
</body>
</html>
  `;
}

// Helper: Verify admin session and return admin info
async function getAuthenticatedAdmin(ctx: any): Promise<{ adminId: number; email: string }> {
  const sessionToken = ctx.req.cookies?.admin_session;
  if (!sessionToken) {
    throw new TRPCError({
      code: 'UNAUTHORIZED',
      message: 'Non authentifié',
    });
  }

  const decoded = verifySessionToken(sessionToken);
  if (!decoded) {
    throw new TRPCError({
      code: 'UNAUTHORIZED',
      message: 'Session invalide',
    });
  }

  return decoded;
}

export const adminAuthRouter = router({
  // ===== LIST ALL ADMIN ACCOUNTS =====
  listAdmins: publicProcedure.query(async ({ ctx }) => {
    // Verify the requester is an authenticated admin
    await getAuthenticatedAdmin(ctx);

    const admins = await ctx.db.query.adminAccounts.findMany({
      columns: {
        id: true,
        email: true,
        name: true,
        emailVerified: true,
        lastLoginAt: true,
        createdAt: true,
      },
      orderBy: (adminAccounts, { desc }) => [desc(adminAccounts.createdAt)],
    });

    return admins;
  }),

  // ===== DELETE ADMIN ACCOUNT =====
  deleteAdmin: publicProcedure
    .input(z.object({
      adminId: z.number(),
    }))
    .mutation(async ({ ctx, input }) => {
      // Verify the requester is an authenticated admin
      const currentAdmin = await getAuthenticatedAdmin(ctx);

      // Prevent self-deletion
      if (currentAdmin.adminId === input.adminId) {
        throw new TRPCError({
          code: 'BAD_REQUEST',
          message: 'Vous ne pouvez pas supprimer votre propre compte',
        });
      }

      // Check if the admin to delete exists
      const adminToDelete = await ctx.db.query.adminAccounts.findFirst({
        where: eq(adminAccounts.id, input.adminId),
      });

      if (!adminToDelete) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Compte administrateur non trouvé',
        });
      }

      // Delete the admin account
      await ctx.db.delete(adminAccounts).where(eq(adminAccounts.id, input.adminId));

      return {
        success: true,
        message: 'Compte administrateur supprimé avec succès',
      };
    }),

  // ===== REGISTER =====
  register: adminProcedure
    .input(z.object({
      email: z.string().email('Email invalide'),
      name: z.string().min(2, 'Le nom doit contenir au moins 2 caractères'),
      password: z.string().min(8, 'Le mot de passe doit contenir au moins 8 caractères'),
    }))
    .mutation(async ({ ctx, input }) => {
      // Check if email already exists
      const existingAccount = await ctx.db.query.adminAccounts.findFirst({
        where: eq(adminAccounts.email, input.email.toLowerCase()),
      });

      if (existingAccount) {
        throw new TRPCError({
          code: 'CONFLICT',
          message: 'Un compte avec cet email existe déjà',
        });
      }

      // Hash password
      const passwordHash = await bcrypt.hash(input.password, SALT_ROUNDS);

      // Generate verification token
      const verificationToken = generateToken();
      const verificationTokenExpires = new Date(Date.now() + TOKEN_EXPIRY_HOURS * 60 * 60 * 1000);

      // Create account
      const result = await ctx.db.insert(adminAccounts).values({
        email: input.email.toLowerCase(),
        name: input.name,
        passwordHash,
        verificationToken,
        verificationTokenExpires,
        emailVerified: 0,
      });

      // Send verification email
      const appUrl = ENV.appUrl || 'https://highlevel.business';
      const verificationUrl = `${appUrl}/admin/verify-email?token=${verificationToken}`;

      try {
        await sendConfirmationEmail(
          input.email,
          'Confirmez votre compte administrateur - High Level Business',
          getVerificationEmailHtml(input.name, verificationUrl)
        );
      } catch (error) {
        console.error('Failed to send verification email:', error);
        // Don't fail the registration if email fails
      }

      return {
        success: true,
        message: 'Compte créé avec succès. Veuillez vérifier votre email pour confirmer votre compte.',
      };
    }),

  // ===== VERIFY EMAIL =====
  verifyEmail: publicProcedure
    .input(z.object({
      token: z.string(),
    }))
    .mutation(async ({ ctx, input }) => {
      const account = await ctx.db.query.adminAccounts.findFirst({
        where: eq(adminAccounts.verificationToken, input.token),
      });

      if (!account) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Token de vérification invalide',
        });
      }

      if (account.verificationTokenExpires && new Date(account.verificationTokenExpires) < new Date()) {
        throw new TRPCError({
          code: 'BAD_REQUEST',
          message: 'Le token de vérification a expiré. Veuillez vous réinscrire.',
        });
      }

      // Update account as verified
      await ctx.db.update(adminAccounts)
        .set({
          emailVerified: 1,
          verificationToken: null,
          verificationTokenExpires: null,
        })
        .where(eq(adminAccounts.id, account.id));

      return {
        success: true,
        message: 'Email vérifié avec succès. Vous pouvez maintenant vous connecter.',
      };
    }),

  // ===== LOGIN =====
  login: publicProcedure
    .input(z.object({
      email: z.string().email('Email invalide'),
      password: z.string().min(1, 'Mot de passe requis'),
    }))
    .mutation(async ({ ctx, input }) => {
      const account = await ctx.db.query.adminAccounts.findFirst({
        where: eq(adminAccounts.email, input.email.toLowerCase()),
      });

      if (!account) {
        throw new TRPCError({
          code: 'UNAUTHORIZED',
          message: 'Email ou mot de passe incorrect',
        });
      }

      // Check password
      const isValidPassword = await bcrypt.compare(input.password, account.passwordHash);
      if (!isValidPassword) {
        throw new TRPCError({
          code: 'UNAUTHORIZED',
          message: 'Email ou mot de passe incorrect',
        });
      }

      // Check if email is verified
      if (!account.emailVerified) {
        throw new TRPCError({
          code: 'FORBIDDEN',
          message: 'Veuillez confirmer votre email avant de vous connecter',
        });
      }

      // Update last login
      await ctx.db.update(adminAccounts)
        .set({ lastLoginAt: new Date() })
        .where(eq(adminAccounts.id, account.id));

      // Generate session token
      const sessionToken = generateSessionToken(account.id, account.email);

      // Set cookie - Config robuste pour même domaine
      const isProduction = process.env.NODE_ENV === 'production';
      ctx.res.cookie('admin_session', sessionToken, {
        httpOnly: true,
        secure: isProduction,
        sameSite: 'lax',  // lax est plus compatible que strict
        maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
        path: '/',
        // Pas de domain pour cookie host-only (plus robuste)
      });
      // Empêcher le cache Cloudflare sur cette réponse
      ctx.res.setHeader('Cache-Control', 'no-store');

      return {
        success: true,
        admin: {
          id: account.id,
          email: account.email,
          name: account.name,
        },
      };
    }),

  // ===== LOGOUT =====
  logout: publicProcedure.mutation(async ({ ctx }) => {
    const isProduction = process.env.NODE_ENV === 'production';
    ctx.res.clearCookie('admin_session', {
      httpOnly: true,
      secure: isProduction,
      sameSite: 'lax',
      path: '/',
    });
    ctx.res.setHeader('Cache-Control', 'no-store');

    return { success: true };
  }),

  // ===== GET CURRENT ADMIN =====
  me: publicProcedure.query(async ({ ctx }) => {
    try {
    const sessionToken = ctx.req.cookies?.admin_session;
    
    if (!sessionToken) {
      return null;
    }

    const decoded = verifySessionToken(sessionToken);
    if (!decoded) {
      return null;
    }

    const account = await ctx.db.query.adminAccounts.findFirst({
      where: eq(adminAccounts.id, decoded.adminId),
      columns: {
        id: true,
        email: true,
        name: true,
        emailVerified: true,
        lastLoginAt: true,
        createdAt: true,
      },
    });

    if (!account || !account.emailVerified) {
      return null;
    }

    return {
      id: account.id,
      email: account.email,
      name: account.name,
      lastLoginAt: account.lastLoginAt,
      createdAt: account.createdAt,
    };
    } catch (error) {
      console.error('Error in adminAuth.me:', error);
      return null;
    }
  }),

  // ===== RESEND VERIFICATION EMAIL =====
  resendVerification: publicProcedure
    .input(z.object({
      email: z.string().email('Email invalide'),
    }))
    .mutation(async ({ ctx, input }) => {
      const account = await ctx.db.query.adminAccounts.findFirst({
        where: eq(adminAccounts.email, input.email.toLowerCase()),
      });

      if (!account) {
        // Don't reveal if account exists
        return {
          success: true,
          message: 'Si un compte existe avec cet email, un nouveau lien de vérification a été envoyé.',
        };
      }

      if (account.emailVerified) {
        throw new TRPCError({
          code: 'BAD_REQUEST',
          message: 'Cet email est déjà vérifié',
        });
      }

      // Generate new verification token
      const verificationToken = generateToken();
      const verificationTokenExpires = new Date(Date.now() + TOKEN_EXPIRY_HOURS * 60 * 60 * 1000);

      await ctx.db.update(adminAccounts)
        .set({
          verificationToken,
          verificationTokenExpires,
        })
        .where(eq(adminAccounts.id, account.id));

      // Send verification email
      const appUrl = ENV.appUrl || 'https://highlevel.business';
      const verificationUrl = `${appUrl}/admin/verify-email?token=${verificationToken}`;

      try {
        await sendConfirmationEmail(
          account.email,
          'Confirmez votre compte administrateur - High Level Business',
          getVerificationEmailHtml(account.name, verificationUrl)
        );
      } catch (error) {
        console.error('Failed to send verification email:', error);
      }

      return {
        success: true,
        message: 'Si un compte existe avec cet email, un nouveau lien de vérification a été envoyé.',
      };
    }),

  // ===== FORGOT PASSWORD =====
  forgotPassword: publicProcedure
    .input(z.object({
      email: z.string().email('Email invalide'),
    }))
    .mutation(async ({ ctx, input }) => {
      const account = await ctx.db.query.adminAccounts.findFirst({
        where: eq(adminAccounts.email, input.email.toLowerCase()),
      });

      // Always return success to prevent email enumeration
      if (!account) {
        return {
          success: true,
          message: 'Si un compte existe avec cet email, un lien de réinitialisation a été envoyé.',
        };
      }

      // Generate reset token (expires in 1 hour)
      const resetToken = generateToken();
      const resetTokenExpires = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

      await ctx.db.update(adminAccounts)
        .set({
          resetToken,
          resetTokenExpires,
        })
        .where(eq(adminAccounts.id, account.id));

      // Send reset email
      const appUrl = ENV.appUrl || 'https://highlevel.business';
      const resetUrl = `${appUrl}/admin/reset-password?token=${resetToken}`;

      try {
        await sendConfirmationEmail(
          account.email,
          'Réinitialisation de votre mot de passe - High Level Business',
          getPasswordResetEmailHtml(account.name, resetUrl)
        );
      } catch (error) {
        console.error('Failed to send password reset email:', error);
      }

      return {
        success: true,
        message: 'Si un compte existe avec cet email, un lien de réinitialisation a été envoyé.',
      };
    }),

  // ===== RESET PASSWORD =====
  resetPassword: publicProcedure
    .input(z.object({
      token: z.string(),
      newPassword: z.string().min(8, 'Le mot de passe doit contenir au moins 8 caractères'),
    }))
    .mutation(async ({ ctx, input }) => {
      const account = await ctx.db.query.adminAccounts.findFirst({
        where: eq(adminAccounts.resetToken, input.token),
      });

      if (!account) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Token de réinitialisation invalide',
        });
      }

      if (account.resetTokenExpires && new Date(account.resetTokenExpires) < new Date()) {
        throw new TRPCError({
          code: 'BAD_REQUEST',
          message: 'Le lien de réinitialisation a expiré. Veuillez en demander un nouveau.',
        });
      }

      // Hash new password
      const passwordHash = await bcrypt.hash(input.newPassword, SALT_ROUNDS);

      // Update password and clear reset token
      await ctx.db.update(adminAccounts)
        .set({
          passwordHash,
          resetToken: null,
          resetTokenExpires: null,
        })
        .where(eq(adminAccounts.id, account.id));

      return {
        success: true,
        message: 'Mot de passe réinitialisé avec succès. Vous pouvez maintenant vous connecter.',
      };
    }),

  // ===== CHANGE PASSWORD (authenticated) =====
  changePassword: publicProcedure
    .input(z.object({
      currentPassword: z.string().min(1, 'Mot de passe actuel requis'),
      newPassword: z.string().min(8, 'Le nouveau mot de passe doit contenir au moins 8 caractères'),
    }))
    .mutation(async ({ ctx, input }) => {
      // Vérifier que l'utilisateur est connecté
      const sessionToken = ctx.req.cookies?.admin_session;
      if (!sessionToken) {
        throw new TRPCError({
          code: 'UNAUTHORIZED',
          message: 'Vous devez être connecté pour changer votre mot de passe',
        });
      }

      const decoded = verifySessionToken(sessionToken);
      if (!decoded) {
        throw new TRPCError({
          code: 'UNAUTHORIZED',
          message: 'Session invalide',
        });
      }

      // Récupérer le compte admin
      const account = await ctx.db.query.adminAccounts.findFirst({
        where: eq(adminAccounts.id, decoded.adminId),
      });

      if (!account) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Compte non trouvé',
        });
      }

      // Vérifier le mot de passe actuel
      const isValidPassword = await bcrypt.compare(input.currentPassword, account.passwordHash);
      if (!isValidPassword) {
        throw new TRPCError({
          code: 'BAD_REQUEST',
          message: 'Mot de passe actuel incorrect',
        });
      }

      // Hasher le nouveau mot de passe
      const hashedPassword = await bcrypt.hash(input.newPassword, SALT_ROUNDS);

      // Mettre à jour le mot de passe
      await ctx.db.update(adminAccounts)
        .set({
          passwordHash: hashedPassword,
          updatedAt: new Date(),
        })
        .where(eq(adminAccounts.id, account.id));

      return {
        success: true,
        message: 'Mot de passe modifié avec succès',
      };
    }),
});
