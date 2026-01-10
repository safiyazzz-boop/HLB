import { useState } from "react";
import { ArrowRight, ChevronDown } from "lucide-react";
import { ContactModal } from "@/components/ContactModal";

export default function Home() {
  const [showMobileMenu, setShowMobileMenu] = useState(false);
  const [contactOpen, setContactOpen] = useState(false);

  return (
    <div className="min-h-screen bg-white">
      {/* Navigation */}
      <nav className="sticky top-0 z-50 bg-white border-b border-gray-200 shadow-sm">
        <div className="container flex items-center justify-between py-3 px-4 md:px-0">
          <div className="flex items-center gap-3">
            <img src="/logo-long.png" alt="High Level Business" className="h-12 md:h-16 w-auto" />
          </div>
          {/* Mobile menu button */}
          <div className="md:hidden flex items-center gap-3">
            <a href="https://wa.me/33749028341" target="_blank" rel="noopener noreferrer" className="px-3 py-2 bg-[#004c85] text-white font-semibold rounded-lg hover:bg-[#003a63] transition text-sm">+33 7 49 02 83 41</a>
            <button onClick={() => setShowMobileMenu(!showMobileMenu)} className="text-gray-700 text-2xl">☰</button>
          </div>
          {/* Desktop menu */}
          <div className="hidden md:flex gap-8 items-center">
            <a href="#about" className="text-gray-700 hover:text-[#00c4ea] transition text-base font-medium">À propos</a>
            <a href="#services" className="text-gray-700 hover:text-[#00c4ea] transition text-base font-medium">Services</a>
            <a href="/bio" className="text-gray-700 hover:text-[#00c4ea] transition text-base font-medium">Linktree</a>
            <button onClick={() => setContactOpen(true)} className="text-gray-700 hover:text-[#00c4ea] transition text-base font-medium cursor-pointer">Contact</button>
            <a href="https://wa.me/33749028341" target="_blank" rel="noopener noreferrer" className="px-4 py-2 bg-[#004c85] text-white font-semibold rounded-lg hover:bg-[#003a63] transition text-base">+33 7 49 02 83 41</a>
          </div>
        </div>
        {showMobileMenu && (
          <div className="md:hidden bg-white border-t border-gray-200 py-4 px-4">
            <div className="flex flex-col gap-4">
              <a href="#about" className="text-gray-700 hover:text-[#00c4ea] transition font-medium" onClick={() => setShowMobileMenu(false)}>À propos</a>
              <a href="#services" className="text-gray-700 hover:text-[#00c4ea] transition font-medium" onClick={() => setShowMobileMenu(false)}>Services</a>
              <a href="/bio" className="text-gray-700 hover:text-[#00c4ea] transition font-medium" onClick={() => setShowMobileMenu(false)}>Linktree</a>
              <button onClick={() => { setContactOpen(true); setShowMobileMenu(false); }} className="text-gray-700 hover:text-[#00c4ea] transition font-medium cursor-pointer">Contact</button>
            </div>
          </div>
        )}
      </nav>

      {/* Hero Section */}
      <section className="py-16 md:py-24 bg-gradient-to-r from-[#1e40af] to-[#0369a1] text-white">
        <div className="container px-4 md:px-0">
          <div className="max-w-3xl">
            <h1 className="text-4xl md:text-5xl font-bold mb-4">Entrepreneuriat & Structuration</h1>
            <p className="text-lg md:text-xl mb-8 opacity-90">
              Transformez votre vision en réalité avec une stratégie claire et adaptée à votre situation.
            </p>
            <div className="flex gap-4">
              <button 
                onClick={() => setContactOpen(true)}
                className="px-6 py-3 bg-white text-[#004c85] font-semibold rounded-lg hover:bg-gray-100 transition"
              >
                Prendre rendez-vous
              </button>
              <a 
                href="/bio"
                className="px-6 py-3 border-2 border-white text-white font-semibold rounded-lg hover:bg-white hover:text-[#004c85] transition"
              >
                Découvrir plus
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* About Section */}
      <section id="about" className="py-16 md:py-24 bg-white">
        <div className="container px-4 md:px-0">
          <h2 className="text-3xl md:text-4xl font-bold mb-12 text-center">À propos</h2>
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <p className="text-lg mb-6 text-gray-700">
                Je suis entrepreneure depuis 2008 et mon parcours s'est construit dans des contextes très variés, auprès d'entrepreneurs aux profils, secteurs et niveaux de maturité très différents.
              </p>
              <p className="text-lg mb-6 text-gray-700">
                J'ai traversé des phases de croissance comme de remise en question, qui m'ont appris une chose essentielle : les premières décisions font gagner — ou perdre — beaucoup de temps.
              </p>
              <p className="text-lg text-gray-700">
                Aujourd'hui, je transmets des repères clairs sur la structure, la rémunération et le financement, avec une attention particulière portée au mindset.
              </p>
            </div>
            <div className="bg-gradient-to-br from-[#fbbf24] to-[#f97316] rounded-lg p-8 text-white">
              <h3 className="text-2xl font-bold mb-4">Mon expertise</h3>
              <ul className="space-y-3">
                <li className="flex items-center gap-2">
                  <span className="text-2xl">✓</span>
                  <span>Structuration fiscale</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="text-2xl">✓</span>
                  <span>Financement privé</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="text-2xl">✓</span>
                  <span>Levée de fonds</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="text-2xl">✓</span>
                  <span>Stratégie d'entreprise</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section id="services" className="py-16 md:py-24 bg-gray-50">
        <div className="container px-4 md:px-0">
          <h2 className="text-3xl md:text-4xl font-bold mb-12 text-center">Services</h2>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="bg-white p-8 rounded-lg shadow-sm hover:shadow-md transition">
              <h3 className="text-xl font-bold mb-4 text-[#004c85]">Masterclass</h3>
              <p className="text-gray-700 mb-4">
                Formations en ligne sur la structuration, la fiscalité et le financement. Apprenez les stratégies qui font la différence.
              </p>
              <a href="/bio" className="text-[#004c85] font-semibold hover:text-[#003a63] transition flex items-center gap-2">
                Découvrir <ArrowRight size={16} />
              </a>
            </div>
            <div className="bg-white p-8 rounded-lg shadow-sm hover:shadow-md transition">
              <h3 className="text-xl font-bold mb-4 text-[#00b894]">Ebook</h3>
              <p className="text-gray-700 mb-4">
                Guide complet pour passer en SASU. Téléchargez gratuitement et découvrez les avantages de ce statut.
              </p>
              <a href="/bio" className="text-[#00b894] font-semibold hover:text-[#009970] transition flex items-center gap-2">
                Télécharger <ArrowRight size={16} />
              </a>
            </div>
            <div className="bg-white p-8 rounded-lg shadow-sm hover:shadow-md transition">
              <h3 className="text-xl font-bold mb-4 text-[#f97316]">Rendez-vous privé</h3>
              <p className="text-gray-700 mb-4">
                Consultation personnalisée pour analyser votre situation et définir votre stratégie optimale.
              </p>
              <button 
                onClick={() => setContactOpen(true)}
                className="text-[#f97316] font-semibold hover:text-[#ea580c] transition flex items-center gap-2 cursor-pointer"
              >
                Réserver <ArrowRight size={16} />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 md:py-24 bg-gradient-to-r from-[#f97316] to-[#fbbf24] text-white">
        <div className="container px-4 md:px-0 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-6">Prêt à transformer votre entreprise ?</h2>
          <p className="text-lg mb-8 opacity-90 max-w-2xl mx-auto">
            Découvrez comment une bonne structuration peut vous faire économiser des milliers d'euros et accélérer votre croissance.
          </p>
          <div className="flex gap-4 justify-center flex-wrap">
            <button 
              onClick={() => setContactOpen(true)}
              className="px-8 py-3 bg-white text-[#f97316] font-semibold rounded-lg hover:bg-gray-100 transition"
            >
              Prendre rendez-vous
            </button>
            <a 
              href="/bio"
              className="px-8 py-3 border-2 border-white text-white font-semibold rounded-lg hover:bg-white hover:text-[#f97316] transition"
            >
              Voir le Linktree
            </a>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="container px-4 md:px-0">
          <div className="grid md:grid-cols-3 gap-8 mb-8">
            <div>
              <h3 className="font-bold mb-4">High Level Business</h3>
              <p className="text-gray-400">Entrepreneuriat & Structuration</p>
            </div>
            <div>
              <h3 className="font-bold mb-4">Navigation</h3>
              <ul className="space-y-2 text-gray-400">
                <li><a href="#about" className="hover:text-white transition">À propos</a></li>
                <li><a href="#services" className="hover:text-white transition">Services</a></li>
                <li><a href="/bio" className="hover:text-white transition">Linktree</a></li>
              </ul>
            </div>
            <div>
              <h3 className="font-bold mb-4">Contact</h3>
              <p className="text-gray-400 mb-2">+33 7 49 02 83 41</p>
              <a href="https://instagram.com/businesshighlevel" target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-white transition">Instagram</a>
            </div>
          </div>
          <div className="border-t border-gray-800 pt-8 text-center text-gray-400">
            <p>&copy; 2025 High Level Business. Tous droits réservés.</p>
          </div>
        </div>
      </footer>

      {/* Contact Modal */}
      <ContactModal isOpen={contactOpen} onClose={() => setContactOpen(false)} />
    </div>
  );
}
