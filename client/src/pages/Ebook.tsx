import { useEffect } from 'react';

export default function Ebook() {
  useEffect(() => {
    // Télécharger directement le PDF
    const link = document.createElement('a');
    link.href = '/ebooks/Ebook-entreprise-individuelle-SASU.pdf';
    link.download = 'Ebook-entreprise-individuelle-SASU.pdf';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    // Log pour tracker que c'est venu d'Instagram
    console.log('📊 [EBOOK] Téléchargement depuis Instagram');
  }, []);

  return (
    <div className="flex items-center justify-center min-h-screen bg-white">
      <div className="text-center">
        <p className="text-gray-600">Votre ebook est en cours de téléchargement...</p>
      </div>
    </div>
  );
}
