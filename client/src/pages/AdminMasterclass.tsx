import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Trash2, Edit2, Plus } from "lucide-react";
import { trpc } from "@/lib/trpc";

export default function AdminMasterclass() {
  const [isAddingNew, setIsAddingNew] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    date: "",
    timeHour: "",
    timeMinute: "",
    timezone: "America/Martinique",
    price: 4900,
    maxParticipants: 0,
    teamsLink: "",
  });

  const masterclassesQuery = trpc.masterclass.list.useQuery();
  const createMasterclassMutation = trpc.masterclass.create.useMutation();
  const updateMasterclassMutation = trpc.masterclass.update.useMutation();
  const deleteMasterclassMutation = trpc.masterclass.delete.useMutation();

  const handleAdd = async () => {
    if (!formData.title || !formData.date) {
      alert("Veuillez remplir le titre et la date");
      return;
    }

    try {
      await createMasterclassMutation.mutateAsync(formData);
      setFormData({
        title: "",
        description: "",
        date: "",
        timeHour: "",
        timeMinute: "",
        timezone: "America/Martinique",
        price: 4900,
        maxParticipants: 0,
        teamsLink: "",
      });
      setIsAddingNew(false);
      masterclassesQuery.refetch();
    } catch (error) {
      console.error("Error creating masterclass:", error);
      alert("Erreur lors de la création de la masterclass");
    }
  };

  const handleEdit = (id: number) => {
    const masterclass = masterclassesQuery.data?.find((m: any) => m.id === id);
    if (masterclass) {
      setFormData(masterclass);
      setEditingId(id);
    }
  };

  const handleSaveEdit = async () => {
    if (!formData.title || !formData.date) {
      alert("Veuillez remplir le titre et la date");
      return;
    }

    try {
      await updateMasterclassMutation.mutateAsync({
        id: editingId!,
        ...formData,
      });
      setEditingId(null);
      setFormData({
        title: "",
        description: "",
        date: "",
        timeHour: "",
        timeMinute: "",
        timezone: "America/Martinique",
        price: 4900,
        maxParticipants: 0,
        teamsLink: "",
      });
      masterclassesQuery.refetch();
    } catch (error) {
      console.error("Error updating masterclass:", error);
      alert("Erreur lors de la modification de la masterclass");
    }
  };

  const handleDelete = async (id: number) => {
    if (confirm("Êtes-vous sûr de vouloir supprimer cette masterclass ?")) {
      try {
        await deleteMasterclassMutation.mutateAsync({ id });
        masterclassesQuery.refetch();
      } catch (error) {
        console.error("Error deleting masterclass:", error);
        alert("Erreur lors de la suppression de la masterclass");
      }
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="bg-gradient-to-r from-[#0087B2] to-[#004c85] text-white py-8 px-4">
        <div className="container mx-auto">
          <h1 className="text-3xl font-bold">Gestion des Masterclass</h1>
          <p className="text-blue-100 mt-2">Créer, modifier et supprimer les masterclass</p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        {!isAddingNew && !editingId && (
          <Button
            onClick={() => setIsAddingNew(true)}
            className="mb-8 bg-[#0087B2] hover:bg-[#006b8f]"
          >
            <Plus className="mr-2 h-4 w-4" />
            Ajouter une Masterclass
          </Button>
        )}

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
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    placeholder="Ex: Optimisation Fiscale pour Entrepreneurs"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">Description</label>
                  <Textarea
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    placeholder="Description de la masterclass"
                    rows={3}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">Date *</label>
                    <Input
                      type="date"
                      value={formData.date}
                      onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Fuseau horaire</label>
                    <select
                      value={formData.timezone}
                      onChange={(e) => setFormData({ ...formData, timezone: e.target.value })}
                      className="w-full px-3 py-2 border rounded-md"
                    >
                      <option value="America/Martinique">Martinique (UTC-4)</option>
                      <option value="Europe/Paris">Paris (UTC+1)</option>
                      <option value="Europe/London">Londres (UTC+0)</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">Heure</label>
                    <Input
                      type="time"
                      value={`${formData.timeHour}:${formData.timeMinute}`}
                      onChange={(e) => {
                        const [hour, minute] = e.target.value.split(":");
                        setFormData({ ...formData, timeHour: hour, timeMinute: minute });
                      }}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Prix (en cents)</label>
                    <Input
                      type="number"
                      value={formData.price}
                      onChange={(e) => setFormData({ ...formData, price: parseInt(e.target.value) || 0 })}
                      placeholder="4900"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">Participants max</label>
                    <Input
                      type="number"
                      value={formData.maxParticipants}
                      onChange={(e) => setFormData({ ...formData, maxParticipants: parseInt(e.target.value) || 0 })}
                      placeholder="0 (illimité)"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Lien Teams</label>
                    <Input
                      type="url"
                      value={formData.teamsLink}
                      onChange={(e) => setFormData({ ...formData, teamsLink: e.target.value })}
                      placeholder="https://teams.microsoft.com/..."
                    />
                  </div>
                </div>

                <div className="flex gap-2 pt-4">
                  <Button
                    onClick={editingId ? handleSaveEdit : handleAdd}
                    disabled={createMasterclassMutation.isPending || updateMasterclassMutation.isPending}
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
                        date: "",
                        timeHour: "",
                        timeMinute: "",
                        timezone: "America/Martinique",
                        price: 4900,
                        maxParticipants: 0,
                        teamsLink: "",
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
          {masterclassesQuery.isLoading ? (
            <p className="text-gray-500">Chargement...</p>
          ) : masterclassesQuery.data && masterclassesQuery.data.length > 0 ? (
            masterclassesQuery.data.map((masterclass: any) => (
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
                        {new Date(masterclass.date).toLocaleDateString("fr-FR")} à {masterclass.timeHour}:{masterclass.timeMinute}
                      </p>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="flex justify-between items-center">
                    <p className="text-sm text-muted-foreground">
                      {masterclass.registrationCount} inscrits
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
                        disabled={deleteMasterclassMutation.isPending}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          ) : (
            <p className="text-gray-500">Aucune masterclass trouvée</p>
          )}
        </div>
      </div>
    </div>
  );
}
