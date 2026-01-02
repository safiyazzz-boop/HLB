import Footer from "@/components/Footer";
import { useState } from "react";
import { AppointmentPaymentModal } from "@/components/AppointmentPaymentModal";
import { Menu, X } from "lucide-react";
import Breadcrumb from "@/components/Breadcrumb";

export default function Privacy() {
  const [showAppointmentPaymentModal, setShowAppointmentPaymentModal] = useState(false);
  const [showContactModal, setShowContactModal] = useState(false);
  const [showMobileMenu, setShowMobileMenu] = useState(false);

  return (
    <div className="min-h-screen bg-white">
      {/* Navigation */}
      <nav className="sticky top-0 z-50 bg-white border-b border-gray-200 shadow-sm">
        <div className="container flex items-center justify-between py-3 px-4 md:px-0">
          <div className="flex items-center gap-3">
            <a href="/">
              <img src="/logo-long.png" alt="High Level Business" className="h-12 md:h-16 w-auto" />
            </a>
          </div>
          <div className="hidden md:flex gap-8 items-center">
            <a href="/#services" className="text-gray-700 hover:text-[#00c4ea] transition text-base font-medium">Approche</a>
            <a href="/#masterclass" className="text-gray-700 hover:text-[#00c4ea] transition text-base font-medium">Masterclass</a>
            <a href="/#about" className="text-gray-700 hover:text-[#00c4ea] transition text-base font-medium">À propos</a>
            <a href="/#faq" className="text-gray-700 hover:text-[#00c4ea] transition text-base font-medium">FAQ</a>
            <button onClick={() => setShowContactModal(true)} className="text-gray-700 hover:text-[#00c4ea] transition text-base font-medium cursor-pointer">Contact</button>
            <button onClick={() => setShowContactModal(true)} className="px-4 py-2 bg-[#004c85] text-white font-semibold rounded-lg hover:bg-[#003a63] transition text-base cursor-pointer">+33 7 49 02 83 41</button>
          </div>
          
          {/* Mobile Menu Button */}
          <button
            onClick={() => setShowMobileMenu(!showMobileMenu)}
            className="md:hidden p-2 text-gray-700 hover:text-[#00c4ea] transition"
          >
            {showMobileMenu ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
        
        {/* Mobile Menu */}
        {showMobileMenu && (
          <div className="md:hidden bg-white border-t border-gray-200 py-4 px-4 space-y-3">
            <a href="/#services" onClick={() => setShowMobileMenu(false)} className="block text-gray-700 hover:text-[#00c4ea] transition font-medium">Approche</a>
            <a href="/#masterclass" onClick={() => setShowMobileMenu(false)} className="block text-gray-700 hover:text-[#00c4ea] transition font-medium">Masterclass</a>
            <a href="/#about" onClick={() => setShowMobileMenu(false)} className="block text-gray-700 hover:text-[#00c4ea] transition font-medium">À propos</a>
            <a href="/#faq" onClick={() => setShowMobileMenu(false)} className="block text-gray-700 hover:text-[#00c4ea] transition font-medium">FAQ</a>
            <button onClick={() => { setShowContactModal(true); setShowMobileMenu(false); }} className="block w-full text-left text-gray-700 hover:text-[#00c4ea] transition font-medium cursor-pointer">Contact</button>
            <button onClick={() => { setShowContactModal(true); setShowMobileMenu(false); }} className="block w-full text-left text-gray-700 hover:text-[#00c4ea] transition font-medium cursor-pointer">+33 7 49 02 83 41</button>
          </div>
        )}
      </nav>

      {/* Breadcrumb */}
      <Breadcrumb items={[{ label: "Politique de Confidentialité" }]} />

      {/* Main Content */}
      <div className="bg-white py-12 md:py-16">
        <div className="container px-4 md:px-8 max-w-4xl">
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-8">Politique de Confidentialité</h1>
          
          <div className="prose prose-lg max-w-none text-gray-700 space-y-6">
            <section>
              <h2 className="text-2xl font-bold text-gray-900 mt-8 mb-4">1. Introduction</h2>
              <p>
                High Level Business (« nous », « notre » ou « nos ») s'engage à protéger votre vie privée. Cette Politique de Confidentialité explique comment nous collectons, utilisons, divulguons et protégeons vos informations lorsque vous visitez notre site web et utilisez nos services.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-gray-900 mt-8 mb-4">2. Informations que nous collectons</h2>
              <p>Nous collectons les informations que vous nous fournissez directement, notamment :</p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>Nom et prénom</li>
                <li>Adresse email</li>
                <li>Numéro de téléphone</li>
                <li>Nom de l'entreprise et type d'entreprise</li>
                <li>Informations de paiement (traitées de manière sécurisée par Stripe)</li>
                <li>Tout autre information que vous choisissez de nous fournir</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-gray-900 mt-8 mb-4">3. Comment nous utilisons vos informations</h2>
              <p>Nous utilisons les informations collectées pour :</p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>Traiter vos inscriptions aux masterclass et rendez-vous</li>
                <li>Vous envoyer les accès aux masterclass en visio (Teams)</li>
                <li>Vous envoyer des newsletters et communications marketing (si vous avez consenti)</li>
                <li>Répondre à vos demandes et questions</li>
                <li>Améliorer nos services et votre expérience utilisateur</li>
                <li>Respecter nos obligations légales</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-gray-900 mt-8 mb-4">4. Partage de vos informations</h2>
              <p>
                Nous ne partageons pas vos informations personnelles avec des tiers, sauf dans les cas suivants :
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>Avec nos prestataires de services (Stripe pour les paiements, SendGrid pour les emails)</li>
                <li>Si la loi nous y oblige</li>
                <li>Pour protéger nos droits, votre sécurité ou celle d'autrui</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-gray-900 mt-8 mb-4">5. Sécurité de vos données</h2>
              <p>
                Nous mettons en place des mesures de sécurité appropriées pour protéger vos informations personnelles contre l'accès, l'altération, la divulgation ou la destruction non autorisée. Cependant, aucune méthode de transmission sur Internet n'est 100% sécurisée.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-gray-900 mt-8 mb-4">6. Vos droits</h2>
              <p>
                Vous avez le droit d'accéder, de corriger ou de supprimer vos informations personnelles. Pour exercer ces droits, veuillez nous contacter à l'adresse email ou au numéro de téléphone fournis ci-dessous.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-gray-900 mt-8 mb-4">7. Cookies</h2>
              <p>
                Notre site utilise des cookies pour améliorer votre expérience. Vous pouvez contrôler l'utilisation des cookies via les paramètres de votre navigateur.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-gray-900 mt-8 mb-4">8. Modifications de cette Politique</h2>
              <p>
                Nous pouvons mettre à jour cette Politique de Confidentialité de temps à autre. Les modifications seront publiées sur cette page avec une date de mise à jour.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-gray-900 mt-8 mb-4">9. Nous contacter</h2>
              <p>
                Si vous avez des questions concernant cette Politique de Confidentialité, veuillez nous contacter :
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>Par téléphone : +33 7 49 02 83 41</li>
                <li>Par email : via notre formulaire de contact</li>
              </ul>
            </section>

            <section>
              <p className="text-sm text-gray-500 mt-12">
                Dernière mise à jour : Décembre 2025
              </p>
            </section>
          </div>
        </div>
      </div>

      <Footer onContactClick={() => setShowContactModal(true)} onAppointmentClick={() => setShowAppointmentPaymentModal(true)} />

      {/* Modals */}
      <AppointmentPaymentModal
        open={showAppointmentPaymentModal}
        onOpenChange={setShowAppointmentPaymentModal}
      />
    </div>
  );
}
