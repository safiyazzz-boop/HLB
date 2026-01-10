import { useState } from "react";
import { ContactModal } from "@/components/ContactModal";

export default function Bio() {
  const [contactOpen, setContactOpen] = useState(false);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header with Gradient */}
      <div className="bg-gradient-to-r from-[#5ec576] via-[#fbbf24] to-[#f97316] py-8 px-4 rounded-b-3xl">
        <div className="max-w-md mx-auto text-center">
          <img src="/logo.png" alt="High Level Business" className="h-16 mx-auto mb-2" />
          <h1 className="text-2xl font-bold text-white">HighLevel</h1>
          <p className="text-white text-sm">BUSINESS</p>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-md mx-auto px-4 py-8">
        {/* Quote Section */}
        <div className="mb-8 text-center">
          <div className="text-5xl text-[#f97316] mb-4">"</div>
          <p className="text-gray-800 font-italic text-center leading-relaxed">
            <span className="italic">Ce que nous acceptons par habitude</span>
            <br />
            <span className="italic">façonne nos limites.</span>
            <br />
            <span className="italic">Ce que nous comprenons élargit nos choix.</span>
          </p>
        </div>

        {/* Masterclass 1 - Changer de statut */}
        <div className="mb-6 bg-[#f97316] rounded-2xl overflow-hidden shadow-lg">
          <div className="p-6 text-white">
            <div className="flex items-center gap-3 mb-4">
              <div className="text-3xl">🎓</div>
              <div>
                <h2 className="text-xl font-bold">Masterclass</h2>
                <p className="text-sm opacity-90">Changer de statut</p>
              </div>
            </div>
          </div>
          <div className="bg-white p-4">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2 text-gray-700">
                <span className="text-xl">📅</span>
                <span className="font-semibold">11 janvier</span>
              </div>
              <a 
                href="https://calendly.com/your-link" 
                target="_blank" 
                rel="noopener noreferrer"
                className="px-4 py-2 bg-[#f97316] text-white font-semibold rounded-full text-sm hover:bg-[#ea580c] transition"
              >
                S'inscrire →
              </a>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-gray-700">
                <span className="text-xl">📅</span>
                <span className="font-semibold">18 janvier</span>
              </div>
              <a 
                href="https://calendly.com/your-link" 
                target="_blank" 
                rel="noopener noreferrer"
                className="px-4 py-2 bg-[#f97316] text-white font-semibold rounded-full text-sm hover:bg-[#ea580c] transition"
              >
                S'inscrire →
              </a>
            </div>
          </div>
        </div>

        {/* Ebook - Passer en SASU */}
        <div className="mb-6 bg-[#5ec576] rounded-2xl overflow-hidden shadow-lg">
          <div className="p-6 text-white">
            <div className="flex items-center gap-3 mb-4">
              <div className="text-3xl">📖</div>
              <div>
                <h2 className="text-xl font-bold">Ebook</h2>
                <p className="text-sm opacity-90">Passer en SASU</p>
              </div>
            </div>
          </div>
          <div className="bg-white p-4 flex items-center justify-between">
            <div className="text-gray-700 font-semibold">Guide complet</div>
            <a 
              href="/bio"
              className="px-4 py-2 bg-[#5ec576] text-white font-semibold rounded-full text-sm hover:bg-[#4db85f] transition"
            >
              Télécharger →
            </a>
          </div>
        </div>

        {/* Masterclass 2 - Holding */}
        <div className="mb-6 bg-[#f97316] rounded-2xl overflow-hidden shadow-lg">
          <div className="p-6 text-white">
            <div className="flex items-center gap-3 mb-4">
              <div className="text-3xl">🎓</div>
              <div>
                <h2 className="text-xl font-bold">Masterclass</h2>
                <p className="text-sm opacity-90">Holding</p>
              </div>
            </div>
          </div>
          <div className="bg-white p-4 flex items-center justify-between">
            <div className="text-gray-700 font-semibold">Stratégie avancée</div>
            <a 
              href="https://calendly.com/your-link" 
              target="_blank" 
              rel="noopener noreferrer"
              className="px-4 py-2 bg-[#f97316] text-white font-semibold rounded-full text-sm hover:bg-[#ea580c] transition"
            >
              Découvrir →
            </a>
          </div>
        </div>

        {/* Contact - Rendez-vous */}
        <div className="mb-6 bg-[#004c85] rounded-2xl overflow-hidden shadow-lg">
          <div className="p-6 text-white">
            <div className="flex items-center gap-3 mb-4">
              <div className="text-3xl">☎️</div>
              <div>
                <h2 className="text-xl font-bold">Prendre un rendez-vous</h2>
                <p className="text-sm opacity-90">RDV – Email – WhatsApp</p>
              </div>
            </div>
          </div>
          <div className="bg-white p-4 flex items-center justify-between">
            <div className="text-gray-700 font-semibold">Consultation personnalisée</div>
            <button 
              onClick={() => setContactOpen(true)}
              className="px-4 py-2 bg-[#004c85] text-white font-semibold rounded-full text-sm hover:bg-[#003a63] transition"
            >
              Me contacter →
            </button>
          </div>
        </div>

        {/* Phone Number */}
        <div className="text-center mb-8">
          <a 
            href="tel:+33749028341"
            className="text-2xl font-bold text-[#004c85] hover:text-[#003a63] transition"
          >
            +33 7 49 02 83 41
          </a>
        </div>

        {/* Social Links */}
        <div className="text-center pb-8">
          <p className="text-gray-600 text-sm">
            <a href="https://highlevel.business" target="_blank" rel="noopener noreferrer" className="hover:text-[#004c85] transition">
              🌐 highlevel.business
            </a>
            <span className="mx-2">•</span>
            <a href="https://instagram.com/businesshighlevel" target="_blank" rel="noopener noreferrer" className="hover:text-[#004c85] transition">
              📷 @businesshighlevel
            </a>
          </p>
        </div>
      </div>

      {/* Contact Modal */}
      <ContactModal isOpen={contactOpen} onClose={() => setContactOpen(false)} />
    </div>
  );
}
