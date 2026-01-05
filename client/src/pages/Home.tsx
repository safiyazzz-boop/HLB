import { useState } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { CalendlyModal } from "@/components/CalendlyModal";
import { Calendar } from "lucide-react";
import { getLoginUrl } from "@/const";

export default function Home() {
  const { user, loading, isAuthenticated } = useAuth();
  const [calendlyOpen, setCalendlyOpen] = useState(false);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Chargement...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-muted">
      <div className="container mx-auto px-4 py-12">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold mb-4">High Level Business</h1>
          <p className="text-xl text-muted-foreground">
            Formations et Masterclass pour entrepreneurs
          </p>
        </div>

        {/* Main Content */}
        <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
          {/* Masterclass Card */}
          <Card className="p-8 flex flex-col justify-between hover:shadow-lg transition-shadow">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <Calendar className="w-6 h-6 text-primary" />
                <h2 className="text-2xl font-bold">Masterclass</h2>
              </div>
              <p className="text-muted-foreground mb-6">
                Rejoignez nos sessions de formation exclusives avec les meilleurs experts du secteur.
              </p>
              <ul className="space-y-2 text-sm mb-6">
                <li className="flex items-center gap-2">
                  <span className="text-primary">✓</span>
                  <span>Formations en direct</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="text-primary">✓</span>
                  <span>Accès aux ressources exclusives</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="text-primary">✓</span>
                  <span>Support personnalisé</span>
                </li>
              </ul>
            </div>

            {isAuthenticated ? (
              <Button
                onClick={() => setCalendlyOpen(true)}
                className="w-full gap-2"
                size="lg"
              >
                <Calendar className="w-4 h-4" />
                Réserver une place
              </Button>
            ) : (
              <Button asChild className="w-full gap-2" size="lg">
                <a href={getLoginUrl()}>
                  <Calendar className="w-4 h-4" />
                  Se connecter pour réserver
                </a>
              </Button>
            )}
          </Card>

          {/* Info Card */}
          <Card className="p-8 bg-primary/5 border-primary/20">
            <h3 className="text-xl font-bold mb-4">À propos</h3>
            <p className="text-muted-foreground mb-4">
              Bienvenue sur la plateforme High Level Business. Nous proposons des formations de qualité
              pour développer vos compétences entrepreneuriales.
            </p>
            {isAuthenticated && (
              <div className="pt-4 border-t border-primary/20">
                <p className="text-sm text-muted-foreground mb-2">
                  Connecté en tant que :
                </p>
                <p className="font-semibold">{user?.email}</p>
              </div>
            )}
          </Card>
        </div>

        {/* Features Section */}
        <div className="mt-16 max-w-4xl mx-auto">
          <h2 className="text-2xl font-bold mb-8 text-center">Nos Services</h2>
          <div className="grid md:grid-cols-3 gap-6">
            {[
              {
                title: "Formations Complètes",
                description: "Programmes structurés pour tous les niveaux",
              },
              {
                title: "Mentoring Personnalisé",
                description: "Accompagnement individuel avec nos experts",
              },
              {
                title: "Communauté Active",
                description: "Réseau d'entrepreneurs pour s'entraider",
              },
            ].map((service, i) => (
              <Card key={i} className="p-6">
                <h3 className="font-bold mb-2">{service.title}</h3>
                <p className="text-sm text-muted-foreground">{service.description}</p>
              </Card>
            ))}
          </div>
        </div>
      </div>

      {/* Calendly Modal */}
      <CalendlyModal
        open={calendlyOpen}
        onOpenChange={setCalendlyOpen}
        calendlyUrl={import.meta.env.VITE_CALENDLY_URL || "https://calendly.com/samantha-hlb/masterclass"}
      />
    </div>
  );
}
