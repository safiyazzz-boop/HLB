import { useState } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { useLocation } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Trash2, Edit2, Plus } from "lucide-react";

interface Ebook {
  id: number;
  title: string;
  description?: string;
  fileUrl?: string;
  downloadCount: number;
  createdAt: string;
}

export default function AdminEbooks() {
  const { user } = useAuth();
  const [, navigate] = useLocation();
  const [ebooks, setEbooks] = useState<Ebook[]>([
    {
      id: 1,
      title: "Guide des Statuts Juridiques",
      description: "Comprendre les différents statuts juridiques pour votre entreprise",
      fileUrl: "/ebooks/statuts-juridiques.pdf",
      downloadCount: 142,
      createdAt: "2025-12-01",
    },
    {
      id: 2,
      title: "Financement et Subventions",
      description: "Les différentes sources de financement pour votre projet",
      fileUrl: "/ebooks/financement-subventions.pdf",
      downloadCount: 89,
      createdAt: "2025-12-05",
    },
  ]);
  const [isAddingNew, setIsAddingNew] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] = useState<Partial<Ebook>>({
    title: "",
    description: "",
    fileUrl: "",
  });

  // Redirect if not admin
  if (user && user.role !== "admin") {
    navigate("/");
    return null;
  }

  const handleAdd = () => {
    if (!formData.title) {
      alert("Veuillez remplir le titre");
      return;
    }

    const newEbook: Ebook = {
      id: Math.max(...ebooks.map(e => e.id), 0) + 1,
      title: formData.title,
      description: formData.description,
      fileUrl: formData.fileUrl,
      downloadCount: 0,
      createdAt: new Date().toISOString().split("T")[0],
    };

    setEbooks([...ebooks, newEbook]);
    setFormData({ title: "", description: "", fileUrl: "" });
    setIsAddingNew(false);
  };

  const handleEdit = (id: number) => {
    const ebook = ebooks.find(e => e.id === id);
    if (ebook) {
      setFormData(ebook);
      setEditingId(id);
    }
  };

  const handleSaveEdit = () => {
    if (!formData.title) {
      alert("Veuillez remplir le titre");
      return;
    }

    setEbooks(
      ebooks.map(e =>
        e.id === editingId
          ? {
              ...e,
              title: formData.title || e.title,
              description: formData.description,
              fileUrl: formData.fileUrl,
            }
          : e
      )
    );
    setEditingId(null);
    setFormData({ title: "", description: "", fileUrl: "" });
  };

  const handleDelete = (id: number) => {
    if (confirm("Êtes-vous sûr de vouloir supprimer cet ebook ?")) {
      setEbooks(ebooks.filter(e => e.id !== id));
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="bg-gradient-to-r from-[#0087B2] to-[#004c85] text-white py-8 px-4">
        <div className="container mx-auto">
          <h1 className="text-3xl font-bold">Gestion des Ebooks</h1>
          <p className="text-blue-100 mt-2">Créer, modifier et supprimer les ebooks gratuits</p>
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-8">
        {/* Add New Button */}
        {!isAddingNew && !editingId && (
          <Button
            onClick={() => setIsAddingNew(true)}
            className="mb-8 bg-[#0087B2] hover:bg-[#006b8f]"
          >
            <Plus className="mr-2 h-4 w-4" />
            Ajouter un Ebook
          </Button>
        )}

        {/* Form */}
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
                    value={formData.title || ""}
                    onChange={e => setFormData({ ...formData, title: e.target.value })}
                    placeholder="Ex: Guide des Statuts Juridiques"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">Description</label>
                  <Textarea
                    value={formData.description || ""}
                    onChange={e => setFormData({ ...formData, description: e.target.value })}
                    placeholder="Description de l'ebook"
                    rows={3}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">URL du Fichier</label>
                  <Input
                    value={formData.fileUrl || ""}
                    onChange={e => setFormData({ ...formData, fileUrl: e.target.value })}
                    placeholder="/ebooks/mon-ebook.pdf"
                  />
                </div>

                <div className="flex gap-2 pt-4">
                  <Button
                    onClick={editingId ? handleSaveEdit : handleAdd}
                    className="bg-[#0087B2] hover:bg-[#006b8f]"
                  >
                    {editingId ? "Enregistrer" : "Ajouter"}
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => {
                      setIsAddingNew(false);
                      setEditingId(null);
                      setFormData({ title: "", description: "", fileUrl: "" });
                    }}
                  >
                    Annuler
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* List */}
        <div className="space-y-4">
          {ebooks.map(ebook => (
            <Card key={ebook.id}>
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle>{ebook.title}</CardTitle>
                    <CardDescription>{ebook.description}</CardDescription>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold">{ebook.downloadCount} téléchargements</p>
                    <p className="text-sm text-muted-foreground">Créé le {ebook.createdAt}</p>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex justify-between items-center">
                  <p className="text-sm text-muted-foreground">
                    {ebook.fileUrl || "Pas de fichier"}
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
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
