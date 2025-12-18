import { useState } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { useLocation } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Trash2, Edit2, Plus } from "lucide-react";

interface Masterclass {
  id: number;
  title: string;
  description?: string;
  date: string;
  timeHour: string;
  timeMinute: string;
  price: number;
  maxParticipants?: number;
}

export default function AdminMasterclasses() {
  const { user } = useAuth();
  const [, navigate] = useLocation();
  const [masterclasses, setMasterclasses] = useState<Masterclass[]>([
    {
      id: 1,
      title: "Statuts Juridiques",
      description: "Comprendre les différents statuts juridiques pour votre entreprise",
      date: "2025-12-20",
      timeHour: "14",
      timeMinute: "00",
      price: 4900,
      maxParticipants: 20,
    },
  ]);
  const [isAddingNew, setIsAddingNew] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] = useState<Partial<Masterclass>>({
    title: "",
    description: "",
    date: "",
    timeHour: "14",
    timeMinute: "00",
    price: 4900,
    maxParticipants: 20,
  });

  // Redirect if not admin
  if (user && user.role !== "admin") {
    navigate("/");
    return null;
  }

  const handleAdd = () => {
    if (!formData.title || !formData.date) {
      alert("Veuillez remplir les champs obligatoires");
      return;
    }

    const newMasterclass: Masterclass = {
      id: Math.max(...masterclasses.map(m => m.id), 0) + 1,
      title: formData.title,
      description: formData.description,
      date: formData.date,
      timeHour: formData.timeHour || "14",
      timeMinute: formData.timeMinute || "00",
      price: formData.price || 4900,
      maxParticipants: formData.maxParticipants,
    };

    setMasterclasses([...masterclasses, newMasterclass]);
    setFormData({ title: "", description: "", date: "", timeHour: "14", timeMinute: "00", price: 4900, maxParticipants: 20 });
    setIsAddingNew(false);
  };

  const handleEdit = (id: number) => {
    const masterclass = masterclasses.find(m => m.id === id);
    if (masterclass) {
      setFormData(masterclass);
      setEditingId(id);
    }
  };

  const handleSaveEdit = () => {
    if (!formData.title || !formData.date) {
      alert("Veuillez remplir les champs obligatoires");
      return;
    }

    setMasterclasses(
      masterclasses.map(m =>
        m.id === editingId
          ? {
              ...m,
              title: formData.title || m.title,
              description: formData.description,
              date: formData.date || m.date,
              timeHour: formData.timeHour || m.timeHour,
              timeMinute: formData.timeMinute || m.timeMinute,
              price: formData.price || m.price,
              maxParticipants: formData.maxParticipants,
            }
          : m
      )
    );
    setEditingId(null);
    setFormData({ title: "", description: "", date: "", timeHour: "14", timeMinute: "00", price: 4900, maxParticipants: 20 });
  };

  const handleDelete = (id: number) => {
    if (confirm("Êtes-vous sûr de vouloir supprimer cette masterclass ?")) {
      setMasterclasses(masterclasses.filter(m => m.id !== id));
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="bg-gradient-to-r from-[#0087B2] to-[#004c85] text-white py-8 px-4">
        <div className="container mx-auto">
          <h1 className="text-3xl font-bold">Gestion des Masterclass</h1>
          <p className="text-blue-100 mt-2">Créer, modifier et supprimer les masterclass</p>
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
            Ajouter une Masterclass
          </Button>
        )}

        {/* Form */}
        {(isAddingNew || editingId) && (
          <Card className="mb-8">
            <CardHeader>
              <CardTitle>{editingId ? "Modifier la Masterclass" : "Ajouter une Masterclass"}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Titre *</label>
                  <Input
                    value={formData.title || ""}
                    onChange={e => setFormData({ ...formData, title: e.target.value })}
                    placeholder="Ex: Statuts Juridiques"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">Description</label>
                  <Textarea
                    value={formData.description || ""}
                    onChange={e => setFormData({ ...formData, description: e.target.value })}
                    placeholder="Description de la masterclass"
                    rows={3}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">Date *</label>
                    <Input
                      type="date"
                      value={formData.date || ""}
                      onChange={e => setFormData({ ...formData, date: e.target.value })}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-1">Heure</label>
                    <div className="flex gap-2">
                      <Input
                        type="number"
                        min="0"
                        max="23"
                        value={formData.timeHour || "14"}
                        onChange={e => setFormData({ ...formData, timeHour: e.target.value })}
                        placeholder="HH"
                      />
                      <span className="flex items-center">:</span>
                      <Input
                        type="number"
                        min="0"
                        max="59"
                        value={formData.timeMinute || "00"}
                        onChange={e => setFormData({ ...formData, timeMinute: e.target.value })}
                        placeholder="MM"
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">Prix (€)</label>
                    <Input
                      type="number"
                      value={(formData.price || 4900) / 100}
                      onChange={e => setFormData({ ...formData, price: parseInt(e.target.value) * 100 })}
                      placeholder="49"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-1">Max Participants</label>
                    <Input
                      type="number"
                      value={formData.maxParticipants || ""}
                      onChange={e => setFormData({ ...formData, maxParticipants: parseInt(e.target.value) })}
                      placeholder="20"
                    />
                  </div>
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
                      setFormData({ title: "", description: "", date: "", timeHour: "14", timeMinute: "00", price: 4900, maxParticipants: 20 });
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
          {masterclasses.map(masterclass => (
            <Card key={masterclass.id}>
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle>{masterclass.title}</CardTitle>
                    <CardDescription>{masterclass.description}</CardDescription>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold">{(masterclass.price / 100).toFixed(2)}€</p>
                    <p className="text-sm text-muted-foreground">
                      {masterclass.date} à {masterclass.timeHour}:{masterclass.timeMinute}
                    </p>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex justify-between items-center">
                  <p className="text-sm text-muted-foreground">
                    Max participants: {masterclass.maxParticipants || "Illimité"}
                  </p>
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleEdit(masterclass.id)}
                    >
                      <Edit2 className="h-4 w-4" />
                    </Button>
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => handleDelete(masterclass.id)}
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
