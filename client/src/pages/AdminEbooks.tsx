import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Trash2, Edit2, Plus, Upload } from "lucide-react";
import { trpc } from "@/lib/trpc";

export default function AdminEbooks() {
  const [isAddingNew, setIsAddingNew] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    filePath: "",
    fileName: "",
    fileSize: 0,
  });

  const ebooksQuery = trpc.ebook.list.useQuery();
  const createEbookMutation = trpc.ebook.create.useMutation();
  const updateEbookMutation = trpc.ebook.update.useMutation();
  const deleteEbookMutation = trpc.ebook.delete.useMutation();
  const uploadEbookMutation = trpc.ebook.uploadToS3.useMutation();
  const downloadsQuery = trpc.ebook.getAllDownloads.useQuery();

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.name.endsWith(".pdf")) {
      alert("Veuillez sélectionner un fichier PDF");
      return;
    }

    setIsUploading(true);
    try {
      const arrayBuffer = await file.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);
      
      const result = await uploadEbookMutation.mutateAsync({
        fileName: file.name,
        fileSize: file.size,
        fileBuffer: Array.from(new Uint8Array(arrayBuffer)),
      });

      setFormData({
        ...formData,
        filePath: result.url,
        fileName: file.name,
        fileSize: file.size,
      });
    } catch (error) {
      console.error("Error uploading file:", error);
      alert("Erreur lors de l'upload du fichier");
    } finally {
      setIsUploading(false);
    }
  };

  const handleAdd = async () => {
    if (!formData.title || !formData.filePath) {
      alert("Veuillez remplir le titre et uploader un fichier");
      return;
    }

    try {
      await createEbookMutation.mutateAsync(formData);
      setFormData({
        title: "",
        description: "",
        filePath: "",
        fileName: "",
        fileSize: 0,
      });
      setIsAddingNew(false);
      ebooksQuery.refetch();
    } catch (error) {
      console.error("Error creating ebook:", error);
      alert("Erreur lors de la création de l'ebook");
    }
  };

  const handleEdit = (id: number) => {
    const ebook = ebooksQuery.data?.find((e: any) => e.id === id);
    if (ebook) {
      setFormData(ebook);
      setEditingId(id);
    }
  };

  const handleSaveEdit = async () => {
    if (!formData.title || !formData.filePath) {
      alert("Veuillez remplir le titre et l'URL du fichier");
      return;
    }

    try {
      await updateEbookMutation.mutateAsync({
        id: editingId!,
        ...formData,
      });
      setEditingId(null);
      setFormData({
        title: "",
        description: "",
        filePath: "",
        fileName: "",
        fileSize: 0,
      });
      ebooksQuery.refetch();
    } catch (error) {
      console.error("Error updating ebook:", error);
      alert("Erreur lors de la modification de l'ebook");
    }
  };

  const handleDelete = async (id: number) => {
    if (confirm("Êtes-vous sûr de vouloir supprimer cet ebook ?")) {
      try {
        await deleteEbookMutation.mutateAsync({ id });
        ebooksQuery.refetch();
      } catch (error) {
        console.error("Error deleting ebook:", error);
        alert("Erreur lors de la suppression de l'ebook");
      }
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="bg-gradient-to-r from-[#0087B2] to-[#004c85] text-white py-8 px-4">
        <div className="container mx-auto">
          <h1 className="text-3xl font-bold">Gestion des Ebooks</h1>
          <p className="text-blue-100 mt-2">Créer, modifier et supprimer les ebooks gratuits</p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        {!isAddingNew && !editingId && (
          <Button
            onClick={() => setIsAddingNew(true)}
            className="mb-8 bg-[#0087B2] hover:bg-[#006b8f]"
          >
            <Plus className="mr-2 h-4 w-4" />
            Ajouter un Ebook
          </Button>
        )}

        {(isAddingNew || editingId) && (
          <Card className="mb-8">
            <CardHeader>
              <CardTitle>{editingId ? "Modifier l'Ebook" : "Ajouter un Ebook"}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Titre *</label>
                  <Input
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    placeholder="Ex: Guide des Statuts Juridiques"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">Description</label>
                  <Textarea
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    placeholder="Description de l'ebook"
                    rows={3}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">Fichier PDF *</label>
                  <div className="flex items-center gap-2">
                    <Input
                      type="file"
                      accept=".pdf"
                      onChange={handleFileUpload}
                      disabled={isUploading}
                      className="flex-1"
                    />
                    {isUploading && <span className="text-sm text-gray-500">Upload en cours...</span>}
                  </div>
                  {formData.fileName && (
                    <p className="text-sm text-gray-600 mt-2">
                      Fichier: {formData.fileName} ({(formData.fileSize / 1024).toFixed(2)} KB)
                    </p>
                  )}
                </div>

                <div className="flex gap-2 pt-4">
                  <Button
                    onClick={editingId ? handleSaveEdit : handleAdd}
                    disabled={createEbookMutation.isPending || updateEbookMutation.isPending || isUploading}
                    className="bg-[#0087B2] hover:bg-[#006b8f]"
                  >
                    {editingId ? "Enregistrer" : "Ajouter"}
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => {
                      setIsAddingNew(false);
                      setEditingId(null);
                      setFormData({
                        title: "",
                        description: "",
                        filePath: "",
                        fileName: "",
                        fileSize: 0,
                      });
                    }}
                  >
                    Annuler
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        <div className="space-y-4">
          {ebooksQuery.isLoading ? (
            <p className="text-gray-500">Chargement...</p>
          ) : ebooksQuery.data && ebooksQuery.data.length > 0 ? (
            ebooksQuery.data.map((ebook: any) => (
              <Card key={ebook.id}>
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle>{ebook.title}</CardTitle>
                      <CardDescription>{ebook.description}</CardDescription>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold">{ebook.downloadCount} téléchargements</p>
                      <p className="text-sm text-muted-foreground">
                        Créé le {new Date(ebook.createdAt).toLocaleDateString("fr-FR")}
                      </p>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="flex justify-between items-center">
                    <p className="text-sm text-muted-foreground">
                      {ebook.fileName || "Pas de fichier"}
                    </p>
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleEdit(ebook.id)}
                      >
                        <Edit2 className="h-4 w-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => handleDelete(ebook.id)}
                        disabled={deleteEbookMutation.isPending}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          ) : (
            <p className="text-gray-500">Aucun ebook trouvé</p>
          )}
        </div>

        <Card className="mt-8">
          <CardHeader>
            <CardTitle>Statistiques de téléchargement</CardTitle>
          </CardHeader>
          <CardContent>
            {downloadsQuery.isLoading ? (
              <p className="text-gray-500">Chargement...</p>
            ) : downloadsQuery.data && downloadsQuery.data.length > 0 ? (
              <div className="space-y-2">
                {downloadsQuery.data.map((download: any) => (
                  <div key={download.id} className="p-3 border rounded-lg text-sm">
                    <p className="font-medium text-gray-900">{download.email}</p>
                    <p className="text-gray-500">
                      {new Date(download.downloadedAt).toLocaleDateString("fr-FR")}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500">Aucun téléchargement enregistré</p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
