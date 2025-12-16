import { Button } from "@/components/ui/button";
import { ArrowRight, CheckCircle, Calendar, BookOpen, MessageSquare } from "lucide-react";
import { useLocation } from "wouter";
import { useEffect, useState } from "react";

export default function AppointmentThankYou() {
  const [, setLocation] = useLocation();
  const [sessionId, setSessionId] = useState<string | null>(null);

  useEffect(() => {
    // Get session ID from URL
    const params = new URLSearchParams(window.location.search);
    setSessionId(params.get("session_id"));
  }, []);

  return (
    <div className="min-height-screen bg-white">
      {/* Navigation */}
      <nav className="sticky top-0 z-50 bg-white border-b border-gray-200 shadow-sm">
        <div className="container flex items-center justify-between py-4">
          <div className="flex items-center gap-3">
            <img src="/logoHighLeveleBusiness-long.png" alt="High Level Business" className="h-20 w-auto" />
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
            Votre rendez-vous exploratoire a bien été réservé et payé.
          </p>
          <p className="text-lg text-blue-100">
            Vérifiez votre email pour recevoir le lien Teams et le fichier calendrier (.ics).
          </p>
        </div>
      </section>

      {/* Confirmation Details Section */}
      <section className="py-20 bg-gray-50">
        <div className="container max-w-3xl">
          <div className="bg-white rounded-lg shadow-lg p-8 mb-8">
            <h2 className="text-2xl font-bold text-[#004c85] mb-6">Détails de Votre Réservation</h2>
            
            <div className="space-y-4">
              <div className="flex justify-between items-center pb-4 border-b">
                <span className="text-gray-600">Type de rendez-vous</span>
                <span className="font-bold text-[#004c85]">Rendez-vous exploratoire (20 min)</span>
              </div>
              
              <div className="flex justify-between items-center pb-4 border-b">
                <span className="text-gray-600">Montant payé</span>
                <span className="font-bold text-[#004c85]">39,00€ HT + TVA 8,5%</span>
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

          <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 mb-8">
            <h3 className="font-bold text-[#004c85] mb-3">📧 Vérifiez votre email</h3>
            <p className="text-gray-700">
              Vous allez recevoir un email de confirmation contenant :
            </p>
            <ul className="list-disc list-inside text-gray-700 mt-2 space-y-1">
              <li>Le lien Teams pour la visioconférence</li>
              <li>Un fichier calendrier (.ics) à importer dans votre agenda</li>
              <li>Les détails de votre rendez-vous</li>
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
            {/* Step 1: Add to Calendar */}
            <div className="bg-white rounded-lg shadow-lg p-8 hover:shadow-xl transition">
              <div className="w-12 h-12 bg-gradient-to-br from-[#00c4ea] to-[#0087b2] rounded-lg flex items-center justify-center mb-6">
                <Calendar className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-xl font-bold text-[#004c85] mb-4">1. Ajouter au Calendrier</h3>
              <p className="text-gray-600 mb-6">
                Importez le fichier .ics dans votre calendrier (Outlook, Google Calendar, Apple Calendar, etc.) pour ne pas oublier votre rendez-vous.
              </p>
              <p className="text-sm text-gray-500">
                Cliquez sur le fichier .ics joint à l'email
              </p>
            </div>

            {/* Step 2: Prepare Questions */}
            <div className="bg-white rounded-lg shadow-lg p-8 hover:shadow-xl transition">
              <div className="w-12 h-12 bg-gradient-to-br from-[#fc8200] to-[#fdb800] rounded-lg flex items-center justify-center mb-6">
                <MessageSquare className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-xl font-bold text-[#004c85] mb-4">2. Préparer Vos Questions</h3>
              <p className="text-gray-600 mb-6">
                Pensez aux points spécifiques que vous aimeriez aborder : statut juridique, rémunération, trésorerie, financement, etc.
              </p>
              <p className="text-sm text-gray-500">
                Cela nous permettra de maximiser votre rendez-vous
              </p>
            </div>

            {/* Step 3: Attend Meeting */}
            <div className="bg-white rounded-lg shadow-lg p-8 hover:shadow-xl transition">
              <div className="w-12 h-12 bg-gradient-to-br from-[#379a00] to-[#5ac900] rounded-lg flex items-center justify-center mb-6">
                <CheckCircle className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-xl font-bold text-[#004c85] mb-4">3. Participer au Rendez-vous</h3>
              <p className="text-gray-600 mb-6">
                Rejoignez la réunion Teams à l'heure prévue. Nous discuterons de votre situation et des prochaines étapes possibles.
              </p>
              <p className="text-sm text-gray-500">
                Durée : environ 20 minutes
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
            N'hésitez pas à nous contacter avant votre rendez-vous si vous avez besoin de précisions.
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
                Que se passe-t-il si je ne peux pas assister au rendez-vous ?
              </h3>
              <p className="text-gray-600">
                Contactez-nous au moins 24 heures avant le rendez-vous pour le reporter ou l'annuler. Nous ferons de notre mieux pour vous proposer un autre créneau.
              </p>
            </div>

            <div className="bg-white rounded-lg p-6 shadow">
              <h3 className="text-lg font-bold text-[#004c85] mb-3">
                Comment rejoindre la réunion Teams ?
              </h3>
              <p className="text-gray-600">
                Le lien Teams sera fourni dans l'email de confirmation. Vous pouvez y accéder directement depuis votre navigateur ou l'application Teams.
              </p>
            </div>

            <div className="bg-white rounded-lg p-6 shadow">
              <h3 className="text-lg font-bold text-[#004c85] mb-3">
                Puis-je enregistrer la réunion ?
              </h3>
              <p className="text-gray-600">
                Oui, vous pouvez enregistrer la réunion pour votre usage personnel. Cela vous permettra de revoir les points importants discutés.
              </p>
            </div>

            <div className="bg-white rounded-lg p-6 shadow">
              <h3 className="text-lg font-bold text-[#004c85] mb-3">
                Que faire après le rendez-vous ?
              </h3>
              <p className="text-gray-600">
                Après le rendez-vous, vous recevrez un email récapitulatif avec les points discutés et les prochaines étapes recommandées. Vous pourrez alors décider de poursuivre avec une masterclass ou une consultation plus approfondie.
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
            <img src="/logoHighLeveleBusiness-long.png" alt="High Level Business" className="h-16 w-auto mb-4" />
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
