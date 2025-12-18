import { Button } from "@/components/ui/button";
import { ArrowRight, CheckCircle, BookOpen, Calendar, MessageSquare } from "lucide-react";
import { useLocation } from "wouter";

export default function EbookThankYou() {
  const [, setLocation] = useLocation();

  return (
    <div className="min-height-screen bg-white">
      {/* Navigation */}
      <nav className="sticky top-0 z-50 bg-white border-b border-gray-200 shadow-sm">
        <div className="container flex items-center justify-between py-4">
          <div className="flex items-center gap-3">
            <img src="/logo-full.png" alt="High Level Business" className="h-20 w-auto" />
          </div>
          <button
            onClick={() => setLocation("/")}
            className="text-gray-700 hover:text-[#00c4ea] transition text-sm font-medium"
          >
            ← Retour à l'accueil
          </button>
        </div>
      </nav>

      {/* Hero Section - Thank You */}
      <section className="bg-gradient-to-br from-[#004c85] to-[#0087b2] text-white py-20">
        <div className="container max-w-3xl text-center">
          <div className="mb-6 flex justify-center">
            <CheckCircle className="w-20 h-20 text-[#00c4ea]" />
          </div>
          <h1 className="text-5xl font-bold mb-6">Merci ! 🎉</h1>
          <p className="text-xl text-blue-100 mb-4">
            Votre ebook "D'entrepreneur individuel à EARL ou SASU" a bien été téléchargé.
          </p>
          <p className="text-lg text-blue-100">
            Vérifiez votre email pour recevoir le lien de téléchargement direct.
          </p>
        </div>
      </section>

      {/* Next Steps Section */}
      <section className="py-20 bg-gray-50">
        <div className="container max-w-4xl">
          <h2 className="text-4xl font-bold mb-12 text-center text-[#004c85]">
            Prochaines Étapes Recommandées
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Step 1: Read Ebook */}
            <div className="bg-white rounded-lg shadow-lg p-8 hover:shadow-xl transition">
              <div className="w-12 h-12 bg-gradient-to-br from-[#00c4ea] to-[#0087b2] rounded-lg flex items-center justify-center mb-6">
                <BookOpen className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-xl font-bold text-[#004c85] mb-4">1. Lire l'ebook</h3>
              <p className="text-gray-600 mb-6">
                Prenez le temps de lire l'ebook pour comprendre les différences entre les statuts et identifier celui qui vous convient.
              </p>
              <p className="text-sm text-gray-500">
                Temps estimé : 30-45 minutes
              </p>
            </div>

            {/* Step 2: Attend Masterclass */}
            <div className="bg-white rounded-lg shadow-lg p-8 hover:shadow-xl transition">
              <div className="w-12 h-12 bg-gradient-to-br from-[#fc8200] to-[#fdb800] rounded-lg flex items-center justify-center mb-6">
                <Calendar className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-xl font-bold text-[#004c85] mb-4">2. Assister à une Masterclass</h3>
              <p className="text-gray-600 mb-6">
                Approfondissez vos connaissances avec une masterclass en direct. Chacune coûte 49€ HT et dure environ 2 heures.
              </p>
              <p className="text-sm text-gray-500">
                Prochaines dates disponibles
              </p>
            </div>

            {/* Step 3: Book Consultation */}
            <div className="bg-white rounded-lg shadow-lg p-8 hover:shadow-xl transition">
              <div className="w-12 h-12 bg-gradient-to-br from-[#379a00] to-[#5ac900] rounded-lg flex items-center justify-center mb-6">
                <MessageSquare className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-xl font-bold text-[#004c85] mb-4">3. Consultation Personnalisée</h3>
              <p className="text-gray-600 mb-6">
                Discutez de votre situation spécifique lors d'une consultation privée pour un plan d'action sur mesure.
              </p>
              <p className="text-sm text-gray-500">
                30 minutes en visio
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20">
        <div className="container max-w-3xl text-center">
          <h2 className="text-4xl font-bold mb-8 text-[#004c85]">
            Prêt à Passer à l'Étape Suivante ?
          </h2>
          <p className="text-lg text-gray-600 mb-12">
            Choisissez l'option qui vous convient le mieux pour continuer votre apprentissage et transformer votre entreprise.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Button
              onClick={() => setLocation("/#masterclass")}
              className="bg-[#fc8200] hover:bg-[#fdb800] text-white px-8 py-4 rounded-lg font-semibold text-lg h-auto"
            >
              Découvrir les Masterclass <ArrowRight className="ml-2 w-5 h-5" />
            </Button>
            <Button
              onClick={() => setLocation("/#about")}
              className="bg-[#004c85] hover:bg-[#0087b2] text-white px-8 py-4 rounded-lg font-semibold text-lg h-auto"
            >
              Prendre un Rendez-vous <ArrowRight className="ml-2 w-5 h-5" />
            </Button>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-20 bg-gray-50">
        <div className="container max-w-3xl">
          <h2 className="text-4xl font-bold mb-12 text-center text-[#004c85]">
            Questions Fréquentes
          </h2>

          <div className="space-y-6">
            <div className="bg-white rounded-lg p-6 shadow">
              <h3 className="text-lg font-bold text-[#004c85] mb-3">
                Quand vais-je recevoir l'ebook ?
              </h3>
              <p className="text-gray-600">
                L'ebook est envoyé immédiatement à l'adresse email que vous avez fournie. Vérifiez votre dossier spam si vous ne le trouvez pas dans votre boîte de réception.
              </p>
            </div>

            <div className="bg-white rounded-lg p-6 shadow">
              <h3 className="text-lg font-bold text-[#004c85] mb-3">
                Puis-je partager l'ebook avec d'autres ?
              </h3>
              <p className="text-gray-600">
                L'ebook est destiné à votre usage personnel. Si vous connaissez d'autres entrepreneurs intéressés, invitez-les à télécharger leur propre copie sur notre site.
              </p>
            </div>

            <div className="bg-white rounded-lg p-6 shadow">
              <h3 className="text-lg font-bold text-[#004c85] mb-3">
                Quel est le format de l'ebook ?
              </h3>
              <p className="text-gray-600">
                L'ebook est au format PDF, compatible avec tous les appareils (ordinateur, tablette, téléphone).
              </p>
            </div>

            <div className="bg-white rounded-lg p-6 shadow">
              <h3 className="text-lg font-bold text-[#004c85] mb-3">
                Puis-je imprimer l'ebook ?
              </h3>
              <p className="text-gray-600">
                Oui, vous pouvez imprimer l'ebook pour votre usage personnel. Toutefois, pour préserver la planète, nous vous encourageons à privilégier la lecture numérique lorsque cela est possible.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[#004c85] text-white py-16">
        <div className="container grid grid-cols-1 md:grid-cols-3 gap-12">
          {/* Logo & Subtitle */}
          <div className="flex flex-col items-start">
            <img src="/logo-full.png" alt="High Level Business" className="h-16 w-auto mb-4" />
            <p className="text-blue-100 text-sm">
              Conseil en optimisation fiscale et financement d'entreprise pour entrepreneur.e.s
            </p>
          </div>

          {/* Contact */}
          <div>
            <h4 className="font-bold mb-4 text-white">Contact</h4>
            <a href="mailto:direction@highlevel.business" className="text-blue-100 hover:text-[#00c4ea] transition text-sm block mb-2">
              direction@highlevel.business
            </a>
            <a href="tel:+33749028341" className="text-blue-100 hover:text-[#00c4ea] transition text-sm block">
              +33 7 49 02 83 41
            </a>
          </div>

          {/* Navigation */}
          <div>
            <h4 className="font-bold mb-4 text-white">Navigation</h4>
            <button onClick={() => setLocation("/#services")} className="text-blue-100 hover:text-[#00c4ea] transition text-sm block mb-2">
              Services
            </button>
            <button onClick={() => setLocation("/#masterclass")} className="text-blue-100 hover:text-[#00c4ea] transition text-sm block mb-2">
              Masterclass
            </button>
            <button onClick={() => setLocation("/#faq")} className="text-blue-100 hover:text-[#00c4ea] transition text-sm block">
              FAQ
            </button>
          </div>
        </div>

        <div className="container border-t border-blue-400 mt-12 pt-8 text-center text-blue-100 text-sm">
          <p>© 2025 High Level Business. Tous droits réservés.</p>
        </div>
      </footer>
    </div>
  );
}
