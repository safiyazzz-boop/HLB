import { useState } from "react";
import { CalendarModal } from "@/components/CalendarModal";
import { EbookModal } from "@/components/EbookModal";
import { MasterclassModal } from "@/components/MasterclassModal";
import { ContactModal } from "@/components/ContactModal";
import { trpc } from "@/lib/trpc";

interface MasterclassState {
  id: number;
  title: string;
  date: string;
}

// SVG Icons
const CalendarIcon = () => (
  <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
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
    <div className="h-24 flex items-center justify-center">
      <img
        src="/logo-long-optimized.png"
        alt="HighLevel Business"
        className="h-full object-contain"
        onLoad={() => setImageLoaded(true)}
        onError={() => {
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
  
  // Charger les masterclass au montage
  trpc.masterclass.listVisible.useQuery();

  const whatsappLink = "https://wa.me/33749028341";

  return (
    <div className="min-h-screen bg-[#f5f5f5] flex justify-center px-0 sm:px-4 py-0 sm:py-8">
      <div className="w-full max-w-[600px] bg-white rounded-none sm:rounded-3xl shadow-lg overflow-hidden border border-gray-200/80">
        {/* Header / Bandeau */}
        <div className="relative px-4 sm:px-6 pt-6 sm:pt-8 pb-6 sm:pb-8 text-center bg-gradient-to-br from-[#7ad05f] via-[#f6d27a] to-[#ffd6b0]">
          <a href="https://highlevel.business" target="_blank" rel="noopener noreferrer" className="inline-block hover:opacity-80 transition">
            <LogoLong />
          </a>
        </div>

        {/* Contenu */}
        <div className="px-4 sm:px-8 pt-6 sm:pt-8 pb-8 sm:pb-10">
          {/* Titre */}
          <div className="text-center font-bold text-2xl sm:text-3xl text-black mb-4 sm:mb-6">
            Entrepreneuriat &amp; Structuration
          </div>

          {/* Citation */}
          <div className="mt-4 sm:mt-6 mb-6 sm:mb-8 flex gap-3 sm:gap-4 items-start justify-center">
            <img src="/quotes-orange.png" alt="" className="w-12 sm:w-16 h-12 sm:h-16 flex-shrink-0 mt-1" />
            <p className="m-0 text-center italic text-black leading-relaxed text-base sm:text-lg font-medium">
              Ce que nous acceptons par habitude<br />
              façonne nos limites.<br />
              Ce que nous comprenons élargit nos choix.
            </p>
          </div>

          {/* Boutons */}
          <div className="mt-6 sm:mt-8 flex flex-col gap-4 sm:gap-5">
            {/* 1. Masterclass EI / SARL / EURL -> SASU / SAS */}
            <div className="w-full rounded-2xl text-white shadow-md bg-[#f39a00] overflow-hidden border-b border-[#f39a00]/20">
              <div className="px-4 sm:px-6 pt-4 sm:pt-5 pb-3 sm:pb-4">
                <div className="flex items-center gap-4">
                  <img src="/graduate-hat.png" alt="" className="w-16 h-16 object-contain" />
                  <div>
                    <div className="font-bold text-2xl sm:text-3xl leading-tight">Masterclass</div>
                    <div className="mt-1 text-lg font-medium opacity-95">
                      EI / SARL / EURL {"->"} SASU / SAS
                    </div>
                  </div>
                </div>
              </div>
              
              {/* Sous-section avec le bouton - marge pour laisser voir la bordure colorée */}
              <div className="bg-white px-3 sm:px-6 py-3 sm:py-4 flex justify-end rounded-xl mx-1 mb-1">
                <button
                  onClick={() =>
                    setMasterclassOpen({
                      id: 60001,
                      title: "Entrepreneur individuel, EURL ou SARL -> passez a la SASU / SAS",
                      date: "Dimanche 25 janvier 2026 - 10h00 (UTC-4, heure de Martinique)",
                    })
                  }
                  className="px-6 py-2 rounded-lg bg-[#f39a00] text-white font-bold text-sm hover:brightness-110 active:translate-y-0.5 transition whitespace-nowrap"
                >
                  25 janvier &gt;
                </button>
              </div>
            </div>

            {/* 2. Ebook Passer en SASU */}
            <div className="w-full rounded-2xl text-white shadow-md bg-[#59c300] overflow-hidden border-b border-[#59c300]/20">
              <div className="px-4 sm:px-6 pt-4 sm:pt-5 pb-3 sm:pb-4">
                <div className="flex items-center gap-4">
                  <img src="/book.png" alt="" className="w-12 h-12 object-contain" />
                  <div>
                    <div className="font-bold text-2xl sm:text-3xl leading-tight">Ebook</div>
                    <div className="mt-1 text-lg font-medium opacity-95">
                      Passer en SASU
                    </div>
                  </div>
                </div>
              </div>
              
              {/* Sous-section avec bouton - marge pour laisser voir la bordure colorée */}
              <div className="bg-white px-3 sm:px-6 py-3 sm:py-4 flex items-center justify-end gap-4 rounded-xl mx-1 mb-1">
                <button
                  onClick={() => setEbookOpen(true)}
                  className="px-6 py-2 rounded-lg bg-[#59c300] text-white font-bold text-sm hover:brightness-110 active:translate-y-0.5 transition whitespace-nowrap"
                >
                  Télécharger &gt;
                </button>
              </div>
            </div>

            {/* 3. Masterclass Holding */}
            <div className="w-full rounded-2xl text-white shadow-md bg-[#f39a00] overflow-hidden border-b border-[#f39a00]/20">
              <div className="px-4 sm:px-6 pt-4 sm:pt-5 pb-3 sm:pb-4">
                <div className="flex items-center gap-4">
                  <img src="/graduate-hat.png" alt="" className="w-16 h-16 object-contain" />
                  <div>
                    <div className="font-bold text-2xl sm:text-3xl leading-tight">Masterclass</div>
                    <div className="mt-1 text-lg font-medium opacity-95">Holding : rémunération & succession optimisées</div>
                  </div>
                </div>
              </div>
              
              {/* Sous-section avec le bouton - marge pour laisser voir la bordure colorée */}
              <div className="bg-white px-3 sm:px-6 py-3 sm:py-4 flex justify-end rounded-xl mx-1 mb-1">
                <button
                  onClick={() =>
                    setMasterclassOpen({
                      id: 60002,
                      title: "Optimiser sa rémunération et préparer l'avenir avec une holding",
                      date: "Dimanche 25 janvier 2026 · 14h00 (UTC-4, heure de Martinique)",
                    })
                  }
                  className="px-6 py-2 rounded-lg bg-[#f39a00] text-white font-bold text-sm hover:brightness-110 active:translate-y-0.5 transition whitespace-nowrap"
                >
                  25/01/2026 &gt;
                </button>
              </div>
            </div>

            {/* 4. Prendre un rendez-vous */}
            <div className="w-full rounded-2xl text-white shadow-md bg-[#3a88c6] overflow-hidden border-b border-[#3a88c6]/20">
              <div className="px-4 sm:px-6 pt-4 sm:pt-5 pb-3 sm:pb-4">
                <div className="flex items-center gap-4">
                  <img src="/phone.png" alt="" className="w-12 h-12 object-contain" />
                  <div>
                    <div className="font-bold text-xl sm:text-3xl leading-tight">Prendre un rendez-vous</div>
                    <div className="mt-1 text-lg font-medium opacity-95">
                      Rdv personnalisé de 45 mn
                    </div>
                  </div>
                </div>
              </div>
              
              {/* Sous-section avec le bouton - marge pour laisser voir la bordure colorée */}
              <div className="bg-white px-3 sm:px-6 py-3 sm:py-4 flex justify-end rounded-xl mx-1 mb-1">
                <button
                  onClick={() => setRdvOpen(true)}
                  className="px-6 py-2 rounded-lg bg-[#3a88c6] text-white font-bold text-sm hover:brightness-110 active:translate-y-0.5 transition whitespace-nowrap"
                >
                  Prendre rdv &gt;
                </button>
              </div>
            </div>
          </div>

          {/* Téléphone */}
          <div className="mt-6 sm:mt-8 text-center font-bold text-[#3a88c6] text-2xl sm:text-4xl">
            <a href={whatsappLink} target="_blank" rel="noopener noreferrer" className="hover:underline">
              +33 7 49 02 83 41
            </a>
          </div>

          {/* Me contacter link */}
          <div className="mt-4 sm:mt-6 text-center">
            <button
              onClick={() => setContactOpen(true)}
              className="text-[#3a88c6] hover:text-[#2a6fa6] font-semibold text-base transition"
            >
              Me contacter
            </button>
          </div>

          {/* Footer - Réseaux sociaux */}
          <div className="mt-6 sm:mt-8 pt-4 sm:pt-6 border-t border-gray-300 flex justify-center items-center gap-4 sm:gap-6 flex-wrap">
            <a href="https://highlevel.business" target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-[#3a88c6] hover:text-[#2a6fa6] transition">
              <WebsiteIcon />
              <span className="text-base font-medium">highlevel.business</span>
            </a>
            <span className="text-gray-400">•</span>
            <a href="https://instagram.com/businesshighlevel" target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-[#3a88c6] hover:text-[#2a6fa6] transition">
              <InstagramIcon />
              <span className="text-base font-medium">businesshighlevel</span>
            </a>
          </div>
        </div>

        {/* Modals */}
        <CalendarModal isOpen={rdvOpen} onClose={() => setRdvOpen(false)} />
        <EbookModal isOpen={ebookOpen} onClose={() => setEbookOpen(false)} />
        <ContactModal isOpen={contactOpen} onClose={() => setContactOpen(false)} />
        {masterclassOpen && (
          <MasterclassModal
            isOpen={!!masterclassOpen}
            onClose={() => setMasterclassOpen(null)}
            masterclassId={masterclassOpen.id}
          />
        )}
      </div>
    </div>
  );
}
