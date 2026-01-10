import { useState } from "react";
import { CalendarModal } from "@/components/CalendarModal";
import { EbookModal } from "@/components/EbookModal";
import { MasterclassModal } from "@/components/MasterclassModal";
import { ContactModal } from "@/components/ContactModal";

interface MasterclassState {
  id: number;
  title: string;
  date: string;
}

// SVG Icons
const CalendarIcon = () => (
  <svg className="w-8 h-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <rect x="3" y="4" width="18" height="18" rx="2" />
    <path d="M16 2v4M8 2v4M3 10h18" />
  </svg>
);

const WebsiteIcon = () => (
  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <circle cx="12" cy="12" r="10" />
    <path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
  </svg>
);

const InstagramIcon = () => (
  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
    <circle cx="17.5" cy="6.5" r="1.5" />
  </svg>
);

// Logo component using image
const LogoLong = () => {
  const [imageLoaded, setImageLoaded] = useState(false);
  
  return (
    <div className="h-20 flex items-center justify-center">
      <img
        src="/logo-long-optimized.png"
        alt="HighLevel Business"
        className="h-full object-contain"
        onLoad={() => setImageLoaded(true)}
        onError={() => {
          // Fallback text if image fails to load
          console.log('Logo image failed to load');
        }}
      />
    </div>
  );
};

export default function BioLinks() {
  const [rdvOpen, setRdvOpen] = useState(false);
  const [ebookOpen, setEbookOpen] = useState(false);
  const [contactOpen, setContactOpen] = useState(false);
  const [masterclassOpen, setMasterclassOpen] = useState<MasterclassState | null>(null);

  const whatsappLink = "https://wa.me/33749028341";

  return (
    <div className="min-h-screen bg-[#f6f7f9] flex justify-center px-4 py-6">
      <div className="w-full max-w-[560px] bg-white rounded-[26px] shadow-[0_12px_30px_rgba(0,0,0,.10)] overflow-hidden">
        {/* Header / Bandeau - Optimisé pour mobile */}
        <div className="relative px-4 pt-6 pb-6 text-center bg-gradient-to-br from-[#7ad05f] via-[#f6d27a] to-[#ffd6b0]">
          <a href="https://highlevel.business" target="_blank" rel="noopener noreferrer" className="inline-block hover:opacity-80 transition drop-shadow-[0_4px_10px_rgba(0,0,0,.15)]">
            <LogoLong />
          </a>
        </div>

        {/* Contenu */}
        <div className="px-6 pt-5 pb-7">
          <div className="text-center font-bold text-[20px] text-black">
            Entrepreneuriat &amp; Structuration
          </div>

          {/* Citation */}
          <div className="mt-4 flex gap-2 items-start justify-center">
            <img src="/quotes-orange.png" alt="" className="w-[36px] mt-0.5 flex-shrink-0" />
            <p className="m-0 text-center italic text-black leading-tight text-[13px] sm:text-[14px]">
              Ce que nous acceptons par habitude façonne nos limites.<br />
              Ce que nous comprenons élargit nos choix.
            </p>
          </div>

          {/* Boutons */}
          <div className="mt-6 flex flex-col gap-4">
            {/* 1. Ebook Passer en SASU - PREMIER */}
            <div className="w-full rounded-[18px] text-white shadow-[0_10px_18px_rgba(0,0,0,.10)] bg-[#59c300] overflow-hidden">
              <div className="px-5 pt-4 pb-3">
                <div className="flex items-center gap-3">
                  <img src="/book.png" alt="" className="w-[40px] h-[40px] object-contain" />
                  <div>
                    <div className="font-bold text-[20px] leading-none">Ebook</div>
                    <div className="mt-1 text-[14px] font-medium opacity-95">
                      Passer en SASU
                    </div>
                  </div>
                </div>
              </div>
              
              {/* Sous-section avec texte à gauche et bouton à droite */}
              <div className="bg-white/95 px-5 py-4 flex items-center justify-between gap-4">
                <span className="text-black font-medium text-[14px]"></span>
                <button
                  onClick={() => setEbookOpen(true)}
                  className="px-6 py-2 rounded-full bg-[#59c300] text-white font-bold text-[14px] hover:brightness-[1.1] active:translate-y-[1px] transition whitespace-nowrap"
                >
                  Télécharger
                </button>
              </div>
            </div>

            {/* 2. Masterclass Changer de statut */}
            <div className="w-full rounded-[18px] text-white shadow-[0_10px_18px_rgba(0,0,0,.10)] bg-[#f39a00] overflow-hidden">
              <div className="px-5 pt-4 pb-3">
                <div className="flex items-center gap-3">
                  <img src="/conference.png" alt="" className="w-[40px] h-[40px] object-contain" />
                  <div>
                    <div className="font-bold text-[20px] leading-none">Masterclass</div>
                    <div className="mt-1 text-[14px] font-medium opacity-95">
                      Changer de statut
                    </div>
                  </div>
                </div>
              </div>
              
              {/* Sous-section avec les dates et boutons */}
              <div className="bg-white/95 px-5 py-4 flex items-center justify-between gap-3 flex-wrap">
                <div className="flex items-center gap-3">
                  <div className="text-[#f39a00]">
                    <CalendarIcon />
                  </div>
                  <span className="text-black font-medium text-[14px]">11 janvier</span>
                </div>
                <div className="flex gap-3">
                  <button
                    onClick={() =>
                      setMasterclassOpen({
                        id: 1,
                        title:
                          "Entrepreneur individuel, EURL ou SASU : comment choisir le statut qui sert vraiment votre rémunération et votre trésorerie ?",
                        date: "Dimanche 11 janvier 2026 · 10h00 (UTC-4, heure de Martinique)",
                      })
                    }
                    className="px-6 py-2 rounded-full bg-[#f39a00] text-white font-bold text-[14px] hover:brightness-[1.1] active:translate-y-[1px] transition"
                  >
                    S'inscrire
                  </button>
                  <button
                    onClick={() =>
                      setMasterclassOpen({
                        id: 1,
                        title:
                          "Entrepreneur individuel, EURL ou SASU : comment choisir le statut qui sert vraiment votre rémunération et votre trésorerie ?",
                        date: "Dimanche 18 janvier 2026 · 10h00 (UTC-4, heure de Martinique)",
                      })
                    }
                    className="px-6 py-2 rounded-full bg-white text-[#f39a00] font-bold text-[14px] border-2 border-[#f39a00] hover:brightness-[0.95] active:translate-y-[1px] transition"
                  >
                    18 janvier
                  </button>
                </div>
              </div>
            </div>

            {/* 3. Masterclass Holding */}
            <div className="w-full rounded-[18px] text-white shadow-[0_10px_18px_rgba(0,0,0,.10)] bg-[#f39a00] overflow-hidden">
              <div className="px-5 pt-4 pb-3">
                <div className="flex items-center gap-3">
                  <img src="/conference.png" alt="" className="w-[40px] h-[40px] object-contain" />
                  <div>
                    <div className="font-bold text-[20px] leading-none">Masterclass</div>
                    <div className="mt-1 text-[14px] font-medium opacity-95">Holding</div>
                  </div>
                </div>
              </div>
              
              {/* Sous-section avec le bouton */}
              <div className="bg-white/95 px-5 py-4 flex justify-end">
                <button
                  onClick={() =>
                    setMasterclassOpen({
                      id: 2,
                      title: "Optimiser sa rémunération et préparer l'avenir avec une holding",
                      date: "Dimanche 25 janvier 2026 · 10h00 (UTC-4, heure de Martinique)",
                    })
                  }
                  className="px-6 py-2 rounded-full bg-[#f39a00] text-white font-bold text-[14px] hover:brightness-[1.1] active:translate-y-[1px] transition"
                >
                  Découvrir
                </button>
              </div>
            </div>

            {/* 4. Prendre un rendez-vous */}
            <div className="w-full rounded-[18px] text-white shadow-[0_10px_18px_rgba(0,0,0,.10)] bg-[#3a88c6] overflow-hidden">
              <div className="px-5 pt-4 pb-3">
                <div className="flex items-center gap-3">
                  <img src="/phone.png" alt="" className="w-[44px] h-[44px] object-contain" />
                  <div>
                    <div className="font-bold text-[22px] sm:text-[26px] leading-none">Prendre un rendez-vous</div>
                    <div className="mt-1 text-[16px] sm:text-[18px] font-medium opacity-95">
                      RDV – Email – WhatsApp
                    </div>
                  </div>
                </div>
              </div>
              
              {/* Sous-section avec le bouton */}
              <div className="bg-white/95 px-5 py-4 flex justify-end">
                <button
                  onClick={() => setContactOpen(true)}
                  className="px-6 py-2 rounded-full bg-[#3a88c6] text-white font-bold text-[16px] hover:brightness-[1.1] active:translate-y-[1px] transition"
                >
                  Me contacter
                </button>
              </div>
            </div>
          </div>

          {/* Téléphone -> ouvre WhatsApp */}
          <div className="mt-6 text-center font-bold text-[#0a4f7a] text-[32px] sm:text-[36px]">
            <a href={whatsappLink} target="_blank" rel="noopener noreferrer" className="hover:underline">
              +33 7 49 02 83 41
            </a>
          </div>

          {/* Footer - Réseaux sociaux avec icônes et textes */}
          <div className="mt-6 pt-5 border-t border-black/10 flex justify-center items-center gap-4 flex-wrap">
            <a href="https://highlevel.business" target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-[#3a88c6] hover:text-[#2a6fa6] transition">
              <WebsiteIcon />
              <span className="text-[13px] font-medium">highlevel.business</span>
            </a>
            <a href="https://instagram.com/businesshighlevel" target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-[#e1306c] hover:text-[#c41e3a] transition">
              <InstagramIcon />
              <span className="text-[13px] font-medium">businesshighlevel</span>
            </a>
          </div>
        </div>

        {/* Modals (les mêmes que sur ton site) */}
        <CalendarModal isOpen={rdvOpen} onClose={() => setRdvOpen(false)} />
        <EbookModal isOpen={ebookOpen} onClose={() => setEbookOpen(false)} />
        <ContactModal isOpen={contactOpen} onClose={() => setContactOpen(false)} />

        {masterclassOpen && (
          <MasterclassModal
            isOpen={!!masterclassOpen}
            onClose={() => setMasterclassOpen(null)}
            masterclassId={masterclassOpen.id}
            masterclassTitle={masterclassOpen.title}
            masterclassDate={masterclassOpen.date}
          />
        )}
      </div>
    </div>
  );
}
