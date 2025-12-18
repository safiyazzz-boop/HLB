import { Button } from "@/components/ui/button";
import { ArrowRight, CheckCircle, Calendar, BookOpen, MessageSquare } from "lucide-react";
import { useLocation } from "wouter";
import { useEffect, useState } from "react";
import Footer from "@/components/Footer";
import Breadcrumb from "@/components/Breadcrumb";

export default function MasterclassThankYou() {
  const [, setLocation] = useLocation();
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [masterclassTitle, setMasterclassTitle] = useState<string>("Masterclass");

  useEffect(() => {
    // Get session ID and masterclass info from URL
    const params = new URLSearchParams(window.location.search);
    setSessionId(params.get("session_id"));
    const title = params.get("masterclass");
    if (title) setMasterclassTitle(decodeURIComponent(title));
  }, []);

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

      {/* Breadcrumb */}
      <Breadcrumb items={[
        { label: "Accueil", href: "/" },
        { label: "Masterclass", href: "/#masterclass" },
        { label: "Confirmation" }
      ]} />

      {/* Hero Section - Thank You */}
      <section className="bg-gradient-to-br from-[#fc8200] to-[#fdb800] text-white py-20">
        <div className="container max-w-3xl text-center">
          <div className="mb-6 flex justify-center">
            <CheckCircle className="w-20 h-20 text-white" />
          </div>
          <h1 className="text-5xl font-bold mb-6">Merci ! 🎉</h1>
          <p className="text-xl text-orange-50 mb-4">
            Votre inscription à la masterclass a bien été confirmée et payée.
          </p>
          <p className="text-lg text-orange-50">
            Vérifiez votre email pour recevoir le lien Zoom et les détails de connexion.
          </p>
        </div>
      </section>

      {/* Confirmation Details Section */}
      <section className="py-20 bg-gray-50">
        <div className="container max-w-3xl">
          <div className="bg-white rounded-lg shadow-lg p-8 mb-8">
            <h2 className="text-2xl font-bold text-[#004c85] mb-6">Détails de Votre Inscription</h2>
            
            <div className="space-y-4">
              <div className="flex justify-between items-center pb-4 border-b">
                <span className="text-gray-600">Masterclass</span>
                <span className="font-bold text-[#004c85]">{masterclassTitle}</span>
              </div>
              
              <div className="flex justify-between items-center pb-4 border-b">
                <span className="text-gray-600">Montant payé</span>
                <span className="font-bold text-[#004c85]">49,00€ HT + TVA 8,5%</span>
              </div>
              
              <div className="flex justify-between items-center pb-4 border-b">
                <span className="text-gray-600">Statut</span>
                <span className="font-bold text-green-600">✓ Confirmé</span>
              </div>
              
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Session Stripe</span>
                <span className="text-sm text-gray-500 font-mono">{sessionId?.substring(0, 20)}...</span>
              </div>
            </div>
          </div>

          <div className="bg-orange-50 border border-orange-200 rounded-lg p-6 mb-8">
            <h3 className="font-bold text-[#004c85] mb-3">📧 Vérifiez votre email</h3>
            <p className="text-gray-700">
              Vous allez recevoir un email de confirmation contenant :
            </p>
            <ul className="list-disc list-inside text-gray-700 mt-2 space-y-1">
              <li>Le lien Zoom pour la masterclass</li>
              <li>La date et l'heure exactes de la session</li>
              <li>Les supports et ressources pédagogiques</li>
              <li>Les instructions de connexion</li>
            </ul>
          </div>
        </div>
      </section>

      {/* Next Steps Section */}
      <section className="py-20">
        <div className="container max-w-4xl">
          <h2 className="text-4xl font-bold mb-12 text-center text-[#004c85]">
            Prochaines Étapes
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Step 1: Prepare */}
            <div className="bg-white rounded-lg shadow-lg p-8 hover:shadow-xl transition">
              <div className="w-12 h-12 bg-gradient-to-br from-[#fc8200] to-[#fdb800] rounded-lg flex items-center justify-center mb-6">
                <BookOpen className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-xl font-bold text-[#004c85] mb-4">1. Se Préparer</h3>
              <p className="text-gray-600 mb-6">
                Préparez vos questions et notez les points que vous aimeriez clarifier. Cela vous permettra de tirer le maximum de cette masterclass.
              </p>
              <p className="text-sm text-gray-500">
                Durée : 30 minutes avant la session
              </p>
            </div>

            {/* Step 2: Join Session */}
            <div className="bg-white rounded-lg shadow-lg p-8 hover:shadow-xl transition">
              <div className="w-12 h-12 bg-gradient-to-br from-[#00c4ea] to-[#0087b2] rounded-lg flex items-center justify-center mb-6">
                <Calendar className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-xl font-bold text-[#004c85] mb-4">2. Rejoindre la Masterclass</h3>
              <p className="text-gray-600 mb-6">
                Connectez-vous au lien Zoom quelques minutes avant le début de la session. Assurez-vous d'avoir une bonne connexion internet.
              </p>
              <p className="text-sm text-gray-500">
                Durée : environ 2 heures
              </p>
            </div>

            {/* Step 3: Take Action */}
            <div className="bg-white rounded-lg shadow-lg p-8 hover:shadow-xl transition">
              <div className="w-12 h-12 bg-gradient-to-br from-[#379a00] to-[#5ac900] rounded-lg flex items-center justify-center mb-6">
                <CheckCircle className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-xl font-bold text-[#004c85] mb-4">3. Passer à l'Action</h3>
              <p className="text-gray-600 mb-6">
                Après la masterclass, mettez en pratique ce que vous avez appris. Vous recevrez des ressources supplémentaires pour approfondir.
              </p>
              <p className="text-sm text-gray-500">
                Accès aux ressources : 30 jours
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gray-50">
        <div className="container max-w-3xl text-center">
          <h2 className="text-4xl font-bold mb-8 text-[#004c85]">
            Vous Avez des Questions ?
          </h2>
          <p className="text-lg text-gray-600 mb-12">
            N'hésitez pas à nous contacter avant la masterclass si vous avez besoin de précisions.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a
              href="mailto:direction@highlevel.business"
              className="inline-flex items-center justify-center bg-[#004c85] hover:bg-[#0087b2] text-white px-8 py-3 rounded-lg font-semibold transition"
            >
              Nous Contacter par Email
            </a>
            <a
              href="tel:+33749028341"
              className="inline-flex items-center justify-center bg-[#fc8200] hover:bg-[#fdb800] text-white px-8 py-3 rounded-lg font-semibold transition"
            >
              Nous Appeler
            </a>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-20">
        <div className="container max-w-3xl">
          <h2 className="text-4xl font-bold mb-12 text-center text-[#004c85]">
            Questions Fréquentes
          </h2>

          <div className="space-y-6">
            <div className="bg-white rounded-lg p-6 shadow">
              <h3 className="text-lg font-bold text-[#004c85] mb-3">
                Que se passe-t-il si je ne peux pas assister à la masterclass ?
              </h3>
              <p className="text-gray-600">
                Contactez-nous au moins 24 heures avant la masterclass pour l'annuler. Vous recevrez un accès à l'enregistrement de la session pour regarder ultérieurement.
              </p>
            </div>

            <div className="bg-white rounded-lg p-6 shadow">
              <h3 className="text-lg font-bold text-[#004c85] mb-3">
                Comment rejoindre la masterclass ?
              </h3>
              <p className="text-gray-600">
                Le lien Zoom sera fourni dans l'email de confirmation. Vous pouvez y accéder directement depuis votre navigateur ou l'application Zoom.
              </p>
            </div>

            <div className="bg-white rounded-lg p-6 shadow">
              <h3 className="text-lg font-bold text-[#004c85] mb-3">
                Puis-je enregistrer la masterclass ?
              </h3>
              <p className="text-gray-600">
                Oui, la masterclass sera enregistrée et vous aurez accès à la vidéo pendant 30 jours après la session. Vous pouvez la regarder autant de fois que vous le souhaitez.
              </p>
            </div>

            <div className="bg-white rounded-lg p-6 shadow">
              <h3 className="text-lg font-bold text-[#004c85] mb-3">
                Vais-je recevoir des supports pédagogiques ?
              </h3>
              <p className="text-gray-600">
                Oui, tous les supports, slides et ressources seront envoyés après la masterclass. Vous aurez également accès à un groupe privé pour poser des questions et échanger avec d'autres participants.
              </p>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
