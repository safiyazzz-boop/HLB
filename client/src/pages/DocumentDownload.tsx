import { useEffect, useState } from 'react';
import { useRoute } from 'wouter';
import { trpc } from '@/lib/trpc';
import { Download, AlertCircle, Loader } from 'lucide-react';

export default function DocumentDownload() {
  const [, params] = useRoute('/document/:token');
  const token = params?.token as string;
  const [isDownloading, setIsDownloading] = useState(false);

  const { data: documentData, isLoading, error } = trpc.documents.getDocumentByToken.useQuery(
    { token: token || '' },
    { enabled: !!token }
  );

  const handleDownload = async () => {
    if (!documentData?.downloadUrl) return;

    setIsDownloading(true);
    try {
      const response = await fetch(documentData.downloadUrl);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = documentData.document.fileName;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (err) {
      console.error('Download error:', err);
      alert('Erreur lors du téléchargement');
    } finally {
      setIsDownloading(false);
    }
  };

  if (!token) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center p-4">
        <div className="bg-white rounded-lg shadow-lg p-8 max-w-md w-full text-center">
          <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-slate-900 mb-2">Lien invalide</h1>
          <p className="text-slate-600">Le lien d'accès au document n'est pas valide.</p>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center p-4">
        <div className="bg-white rounded-lg shadow-lg p-8 max-w-md w-full text-center">
          <Loader className="w-12 h-12 text-blue-600 mx-auto mb-4 animate-spin" />
          <h1 className="text-2xl font-bold text-slate-900 mb-2">Chargement...</h1>
          <p className="text-slate-600">Vérification du lien d'accès...</p>
        </div>
      </div>
    );
  }

  if (error || !documentData) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center p-4">
        <div className="bg-white rounded-lg shadow-lg p-8 max-w-md w-full text-center">
          <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-slate-900 mb-2">Accès refusé</h1>
          <p className="text-slate-600 mb-4">
            {error?.message || 'Le lien d\'accès au document a expiré ou n\'est plus valide.'}
          </p>
          <a
            href="/"
            className="inline-block px-6 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition"
          >
            Retour à l'accueil
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg shadow-lg p-8 max-w-md w-full">
        {/* Document Info */}
        <div className="mb-6">
          <div className="flex items-center justify-center w-12 h-12 bg-blue-100 rounded-lg mx-auto mb-4">
            <Download className="w-6 h-6 text-blue-600" />
          </div>
          <h1 className="text-2xl font-bold text-slate-900 text-center mb-2">
            {documentData.document.title}
          </h1>
          {documentData.document.description && (
            <p className="text-slate-600 text-center text-sm mb-4">
              {documentData.document.description}
            </p>
          )}
          {documentData.comment && (
            <div className="bg-slate-50 rounded-lg p-3 mb-4">
              <p className="text-xs text-slate-500 mb-1">Destinataire</p>
              <p className="text-sm font-medium text-slate-900">{documentData.comment}</p>
            </div>
          )}
        </div>

        {/* Document Details */}
        <div className="bg-slate-50 rounded-lg p-4 mb-6 space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-slate-600">Fichier</span>
            <span className="font-medium text-slate-900">{documentData.document.fileName}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-slate-600">Taille</span>
            <span className="font-medium text-slate-900">
              {(documentData.document.fileSize ? documentData.document.fileSize / 1024 : 0).toFixed(2)} KB
            </span>
          </div>
        </div>

        {/* Download Button */}
        <button
          onClick={handleDownload}
          disabled={isDownloading}
          className="w-full px-6 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          {isDownloading ? (
            <>
              <Loader className="w-5 h-5 animate-spin" />
              Téléchargement...
            </>
          ) : (
            <>
              <Download className="w-5 h-5" />
              Télécharger le document
            </>
          )}
        </button>

        {/* Footer */}
        <p className="text-xs text-slate-500 text-center mt-6">
          Ce lien d'accès a été généré spécifiquement pour vous. Veuillez ne pas le partager.
        </p>
      </div>
    </div>
  );
}
