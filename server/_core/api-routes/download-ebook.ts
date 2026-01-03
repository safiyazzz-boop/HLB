import { Request, Response } from 'express';
import { getDb } from '../../db-client';
import { ebookDownloads } from '../../../drizzle/schema';
import { eq } from 'drizzle-orm';

export async function downloadEbookHandler(req: Request, res: Response) {
  const { token } = req.query;

  if (!token || typeof token !== 'string') {
    return res.status(400).send('Token manquant');
  }

  try {
    const db = await getDb();

    // Tracker l'ouverture du lien
    await db.update(ebookDownloads)
      .set({ downloadedAt: new Date() })
      .where(eq(ebookDownloads.token, token));

    // Rediriger vers le PDF
    res.redirect('/ebooks/Ebook-entreprise-individuelle-SASU.pdf');
  } catch (error) {
    console.error('Erreur lors du tracking:', error);
    res.status(500).send('Erreur lors du téléchargement');
  }
}
