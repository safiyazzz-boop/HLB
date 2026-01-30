import { drizzle } from "drizzle-orm/mysql2";
import { documents } from "../drizzle/schema.ts";
import { storagePut } from "../server/storage.ts";
import fs from 'fs';

const db = drizzle(process.env.DATABASE_URL);

async function seedDocuments() {
  try {
    // 1. Insert ebook reference
    console.log('📚 Inserting ebook reference...');
    const ebookResult = await db.insert(documents).values({
      title: 'Ebook - Guide Complet',
      description: 'Ressource éducative pour les entrepreneurs',
      fileUrl: 'https://highlevel.business/ebook',
      fileKey: 'ebook/guide-complet',
      fileName: 'ebook.pdf',
      fileSize: 0,
      mimeType: 'application/pdf',
      uploadedBy: 'system',
      isActive: 1,
    });
    console.log('✅ Ebook reference inserted:', ebookResult.insertId);

    // 2. Upload Méthodologie document
    console.log('📄 Uploading Méthodologie document...');
    const filePath = '/home/ubuntu/upload/methodologie_alignement_eclosion_business_HLB.pdf';
    const fileBuffer = fs.readFileSync(filePath);
    const fileName = 'methodologie_alignement_eclosion_business_HLB.pdf';
    
    const { url } = await storagePut(
      `documents/${Date.now()}-${fileName}`,
      fileBuffer,
      'application/pdf'
    );
    
    console.log('✅ Document uploaded to S3:', url);

    // 3. Insert document record
    const docResult = await db.insert(documents).values({
      title: 'Méthodologie - Alignement Éclosion Business',
      description: 'Guide complet de la méthodologie d\'alignement pour les entrepreneurs',
      fileUrl: url,
      fileKey: `documents/${Date.now()}-${fileName}`,
      fileName: fileName,
      fileSize: fileBuffer.length,
      mimeType: 'application/pdf',
      uploadedBy: 'system',
      isActive: 1,
    });
    console.log('✅ Méthodologie document inserted:', docResult.insertId);

    console.log('\n✨ All documents seeded successfully!');
    process.exit(0);
  } catch (err) {
    console.error('❌ Error seeding documents:', err);
    process.exit(1);
  }
}

seedDocuments();
