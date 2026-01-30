import { useState, useRef } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import { trpc } from '@/lib/trpc';
import { toast } from 'sonner';
import { Upload, Trash2, Copy, Clock, Infinity, Plus } from 'lucide-react';

export default function AdminDocuments() {
  const [activeTab, setActiveTab] = useState<'documents' | 'links'>('documents');
  const [selectedDocId, setSelectedDocId] = useState<number | null>(null);
  const [showUploadForm, setShowUploadForm] = useState(false);
  const [showLinkForm, setShowLinkForm] = useState(false);
  const [uploadData, setUploadData] = useState({ title: '', description: '', file: null as File | null });
  const [linkData, setLinkData] = useState({ comment: '', expiresInDays: '' });
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Queries
  const { data: documents, refetch: refetchDocuments, isLoading: docsLoading } = trpc.documents.listDocuments.useQuery();
  const { data: accessLinks, refetch: refetchLinks } = trpc.documents.listAccessLinks.useQuery(
    { documentId: selectedDocId || 0 },
    { enabled: !!selectedDocId }
  );

  // Mutations
  const uploadMutation = trpc.documents.uploadDocument.useMutation();
  const deleteMutation = trpc.documents.deleteDocument.useMutation();
  const createLinkMutation = trpc.documents.createAccessLink.useMutation();
  const deleteLinkMutation = trpc.documents.deleteAccessLink.useMutation();

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!uploadData.file || !uploadData.title) {
      toast.error('Veuillez remplir tous les champs');
      return;
    }

    const buffer = await uploadData.file.arrayBuffer();
    uploadMutation.mutate(
      {
        title: uploadData.title,
        description: uploadData.description,
        file: Buffer.from(buffer),
        fileName: uploadData.file.name,
        mimeType: uploadData.file.type,
      },
      {
        onSuccess: () => {
          toast.success('Document uploadé avec succès');
          setUploadData({ title: '', description: '', file: null });
          setShowUploadForm(false);
          refetchDocuments();
        },
        onError: (err: any) => {
          toast.error(err.message || 'Erreur lors de l\'upload');
        },
      }
    );
  };

  const handleDeleteDocument = (id: number) => {
    if (confirm('Êtes-vous sûr de vouloir supprimer ce document ?')) {
      deleteMutation.mutate(
        { id },
        {
          onSuccess: () => {
            toast.success('Document supprimé');
            refetchDocuments();
            if (selectedDocId === id) setSelectedDocId(null);
          },
          onError: (err: any) => {
            toast.error(err.message || 'Erreur lors de la suppression');
          },
        }
      );
    }
  };

  const handleCreateLink = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDocId) return;

    createLinkMutation.mutate(
      {
        documentId: selectedDocId,
        comment: linkData.comment,
        expiresInDays: linkData.expiresInDays ? parseInt(linkData.expiresInDays) : undefined,
      },
      {
        onSuccess: (result) => {
          toast.success('Lien créé avec succès');
          setLinkData({ comment: '', expiresInDays: '' });
          setShowLinkForm(false);
          refetchLinks();
          // Copy link to clipboard
          const fullLink = `${window.location.origin}/document/${result.token}`;
          navigator.clipboard.writeText(fullLink);
          toast.success('Lien copié dans le presse-papiers');
        },
        onError: (err: any) => {
          toast.error(err.message || 'Erreur lors de la création du lien');
        },
      }
    );
  };

  const handleDeleteLink = (id: number) => {
    if (confirm('Êtes-vous sûr de vouloir supprimer ce lien ?')) {
      deleteLinkMutation.mutate(
        { id },
        {
          onSuccess: () => {
            toast.success('Lien supprimé');
            refetchLinks();
          },
          onError: (err: any) => {
            toast.error(err.message || 'Erreur lors de la suppression');
          },
        }
      );
    }
  };

  const copyToClipboard = (token: string) => {
    const fullLink = `${window.location.origin}/document/${token}`;
    navigator.clipboard.writeText(fullLink);
    toast.success('Lien copié dans le presse-papiers');
  };

  return (
    <DashboardLayout>
      <div className="p-6">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900 mb-2">Gestion des Documents</h1>
          <p className="text-slate-600">Gérez vos documents et créez des liens d'accès privés</p>
        </div>

        {/* Tabs */}
        <div className="flex gap-4 mb-6 border-b border-slate-200">
          <button
            onClick={() => setActiveTab('documents')}
            className={`px-4 py-2 font-medium transition ${
              activeTab === 'documents'
                ? 'text-blue-600 border-b-2 border-blue-600'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Documents
          </button>
          <button
            onClick={() => setActiveTab('links')}
            className={`px-4 py-2 font-medium transition ${
              activeTab === 'links'
                ? 'text-blue-600 border-b-2 border-blue-600'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Liens d'accès
          </button>
        </div>

        {/* Documents Tab */}
        {activeTab === 'documents' && (
          <div>
            <button
              onClick={() => setShowUploadForm(!showUploadForm)}
              className="mb-6 px-4 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition flex items-center gap-2"
            >
              <Upload size={18} />
              Uploader un document
            </button>

            {/* Upload Form */}
            {showUploadForm && (
              <div className="bg-white rounded-lg shadow-md p-6 mb-6">
                <form onSubmit={handleUpload} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">
                      Titre du document *
                    </label>
                    <input
                      type="text"
                      value={uploadData.title}
                      onChange={(e) => setUploadData({ ...uploadData, title: e.target.value })}
                      className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="Ex: Méthodologie d'alignement"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">
                      Description
                    </label>
                    <textarea
                      value={uploadData.description}
                      onChange={(e) => setUploadData({ ...uploadData, description: e.target.value })}
                      className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="Description du document"
                      rows={3}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">
                      Fichier PDF *
                    </label>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept=".pdf"
                      onChange={(e) => setUploadData({ ...uploadData, file: e.target.files?.[0] || null })}
                      className="w-full px-4 py-2 border border-slate-300 rounded-lg"
                    />
                    {uploadData.file && (
                      <p className="text-sm text-slate-600 mt-2">Fichier sélectionné: {uploadData.file.name}</p>
                    )}
                  </div>

                  <div className="flex gap-2">
                    <button
                      type="submit"
                      disabled={uploadMutation.isPending}
                      className="px-4 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition disabled:opacity-50"
                    >
                      {uploadMutation.isPending ? 'Upload...' : 'Uploader'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowUploadForm(false)}
                      className="px-4 py-2 bg-slate-200 text-slate-700 rounded-lg font-medium hover:bg-slate-300 transition"
                    >
                      Annuler
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* Documents List */}
            <div className="space-y-4">
              {docsLoading ? (
                <p className="text-slate-600">Chargement des documents...</p>
              ) : documents && documents.length > 0 ? (
                documents.map((doc) => (
                  <div
                    key={doc.id}
                    onClick={() => {
                      setSelectedDocId(doc.id);
                      setActiveTab('links');
                    }}
                    className="bg-white rounded-lg shadow-md p-4 hover:shadow-lg transition cursor-pointer border border-slate-200"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h3 className="text-lg font-semibold text-slate-900">{doc.title}</h3>
                        {doc.description && (
                          <p className="text-sm text-slate-600 mt-1">{doc.description}</p>
                        )}
                        <div className="flex gap-4 mt-3 text-xs text-slate-500">
                          <span>Fichier: {doc.fileName}</span>
                          <span>Taille: {(doc.fileSize ? doc.fileSize / 1024 : 0).toFixed(2)} KB</span>
                          <span>Liens: {doc.accessLinks?.length || 0}</span>
                        </div>
                      </div>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteDocument(doc.id);
                        }}
                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-slate-600 text-center py-8">Aucun document uploadé</p>
              )}
            </div>
          </div>
        )}

        {/* Links Tab */}
        {activeTab === 'links' && (
          <div>
            {!selectedDocId ? (
              <p className="text-slate-600 text-center py-8">
                Sélectionnez un document pour gérer ses liens d'accès
              </p>
            ) : (
              <>
                <button
                  onClick={() => setShowLinkForm(!showLinkForm)}
                  className="mb-6 px-4 py-2 bg-green-600 text-white rounded-lg font-medium hover:bg-green-700 transition flex items-center gap-2"
                >
                  <Plus size={18} />
                  Créer un nouveau lien
                </button>

                {/* Create Link Form */}
                {showLinkForm && (
                  <div className="bg-white rounded-lg shadow-md p-6 mb-6">
                    <form onSubmit={handleCreateLink} className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">
                          Commentaire (ex: nom du client)
                        </label>
                        <input
                          type="text"
                          value={linkData.comment}
                          onChange={(e) => setLinkData({ ...linkData, comment: e.target.value })}
                          className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                          placeholder="Ex: Client ABC"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">
                          Durée de validité (jours)
                        </label>
                        <input
                          type="number"
                          value={linkData.expiresInDays}
                          onChange={(e) => setLinkData({ ...linkData, expiresInDays: e.target.value })}
                          className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                          placeholder="Laisser vide pour un lien permanent"
                          min="1"
                        />
                        <p className="text-xs text-slate-500 mt-1">
                          Laisser vide = lien permanent
                        </p>
                      </div>

                      <div className="flex gap-2">
                        <button
                          type="submit"
                          disabled={createLinkMutation.isPending}
                          className="px-4 py-2 bg-green-600 text-white rounded-lg font-medium hover:bg-green-700 transition disabled:opacity-50"
                        >
                          {createLinkMutation.isPending ? 'Création...' : 'Créer le lien'}
                        </button>
                        <button
                          type="button"
                          onClick={() => setShowLinkForm(false)}
                          className="px-4 py-2 bg-slate-200 text-slate-700 rounded-lg font-medium hover:bg-slate-300 transition"
                        >
                          Annuler
                        </button>
                      </div>
                    </form>
                  </div>
                )}

                {/* Links List */}
                <div className="space-y-4">
                  {!accessLinks || accessLinks.length === 0 ? (
                    <p className="text-slate-600 text-center py-8">Aucun lien créé pour ce document</p>
                  ) : (
                    accessLinks.map((link) => (
                      <div key={link.id} className="bg-white rounded-lg shadow-md p-4 border border-slate-200">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                              <span className="font-semibold text-slate-900">{link.comment || 'Lien sans nom'}</span>
                              {link.expiresAt ? (
                                <span className="flex items-center gap-1 text-xs bg-yellow-50 text-yellow-700 px-2 py-1 rounded">
                                  <Clock size={14} />
                                  Expire le {new Date(link.expiresAt).toLocaleDateString('fr-FR')}
                                </span>
                              ) : (
                                <span className="flex items-center gap-1 text-xs bg-green-50 text-green-700 px-2 py-1 rounded">
                                  <Infinity size={14} />
                                  Permanent
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-slate-500">
                              Accès: {link.accessCount || 0} fois
                              {link.lastAccessedAt && ` - Dernier: ${new Date(link.lastAccessedAt).toLocaleDateString('fr-FR')}`}
                            </p>
                            <p className="text-xs text-slate-400 mt-2 font-mono break-all">
                              {link.token}
                            </p>
                          </div>
                          <div className="flex gap-2">
                            <button
                              onClick={() => copyToClipboard(link.token)}
                              className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition"
                              title="Copier le lien"
                            >
                              <Copy size={18} />
                            </button>
                            <button
                              onClick={() => handleDeleteLink(link.id)}
                              className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition"
                            >
                              <Trash2 size={18} />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
