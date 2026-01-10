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

export default function BioLinks() {
  const [rdvOpen, setRdvOpen] = useState(false);
  const [ebookOpen, setEbookOpen] = useState(false);
  const [contactOpen, setContactOpen] = useState(false);
  const [masterclassOpen, setMasterclassOpen] = useState<MasterclassState | null>(null);

  const whatsappLink = "https://wa.me/33749028341";

  return (
    <div className="min-h-screen bg-[#f6f7f9] flex justify-center px-4 py-6">
      <div className="w-full max-w-[560px] bg-white rounded-[26px] shadow-[0_12px_30px_rgba(0,0,0,.10)] overflow-hidden">
        {/* Header / Bandeau */}
        <div className="relative px-6 pt-7 pb-5 text-center bg-gradient-to-br from-[#7ad05f] via-[#f6d27a] to-[#ffd6b0]">
          <a href="https://highlevel.business" target="_blank" rel="noopener noreferrer" className="inline-block hover:opacity-80 transition">
            <img
              src="/logo.png"
              alt="HighLevel Business"
              className="w-[130px] mx-auto drop-shadow-[0_8px_18px_rgba(0,0,0,.18)]"
            />
          </a>

          <h1 className="mt-3 text-[34px] font-bold leading-none">
            <span className="text-[#0a4f7a]">High</span>
            <span className="text-[#15b6e6]">Level</span>
          </h1>

          <div className="mt-1 text-[18px] tracking-[0.5em] font-light text-black/55">
            BUSINESS
          </div>

          <div className="mt-2 text-[18px] text-black/75">
            @businesshighlevel<br />
            <span className="text-[16px] text-black/60">site: <a href="https://highlevel.business" target="_blank" rel="noopener noreferrer" className="hover:underline">highlevel.business</a></span>
          </div>
        </div>

        {/* Contenu */}
        <div className="px-6 pt-5 pb-7">
          <div className="text-center font-bold text-[22px] text-black">
            Entrepreneuriat &amp; Structuration
          </div>

          {/* Citation */}
          <div className="mt-4 flex gap-3 items-start justify-center">
            <img src="/quotes-orange.png" alt="" className="w-[58px] mt-1" />
            <p className="m-0 text-center italic text-black leading-snug text-[18px] sm:text-[20px]">
              Ce que nous acceptons par habitude
              <br />
              façonne nos limites.
              <br />
              Ce que nous comprenons élargit nos choix.
            </p>
          </div>

          {/* Boutons */}
          <div className="mt-6 flex flex-col gap-4">
            {/* 1. Ebook -> même modal que "Télécharger l'ebook" */}
            <button
              onClick={() => setEbookOpen(true)}
              className="w-full min-h-[72px] rounded-[18px] text-white shadow-[0_10px_18px_rgba(0,0,0,.10)] bg-[#59c300] hover:brightness-[1.03] active:translate-y-[1px] transition flex items-center gap-4 px-5"
            >
              <img src="/book.png" alt="" className="w-[44px] h-[44px] object-contain" />
              <div className="flex-1 text-center -ml-[44px]">
                <div className="font-bold text-[26px] sm:text-[28px] leading-none">Ebook</div>
                <div className="mt-1 text-[18px] sm:text-[20px] font-medium opacity-95">
                  E.I / SARL/EURL → SAS.U
                </div>
              </div>
            </button>

            {/* 2. Masterclass statut -> même modal que "S'inscrire et payer" Masterclass 1 */}
            <button
              onClick={() =>
                setMasterclassOpen({
                  id: 1,
                  title:
                    "Entrepreneur individuel, EURL ou SASU : comment choisir le statut qui sert vraiment votre rémunération et votre trésorerie ?",
                  date: "Dimanche 11, ou Dimanche 18 janvier 2026 · 10h00 (UTC-4, heure de Martinique)",
                })
              }
              className="w-full min-h-[72px] rounded-[18px] text-white shadow-[0_10px_18px_rgba(0,0,0,.10)] bg-[#f39a00] hover:brightness-[1.03] active:translate-y-[1px] transition flex items-center gap-4 px-5"
            >
              <img src="/conference.png" alt="" className="w-[44px] h-[44px] object-contain" />
              <div className="flex-1 text-center -ml-[44px]">
                <div className="font-bold text-[26px] sm:text-[28px] leading-none">Masterclass</div>
                <div className="mt-1 text-[18px] sm:text-[20px] font-medium opacity-95">
                  E.I / SARL/EURL → SASU
                </div>
              </div>
            </button>

            {/* 3. Masterclass holding -> même modal que "S'inscrire et payer" Masterclass 2 */}
            <button
              onClick={() =>
                setMasterclassOpen({
                  id: 2,
                  title: "Optimiser sa rémunération et préparer l'avenir avec une holding",
                  date: "Dimanche 25 janvier 2026 · 10h00 (UTC-4, heure de Martinique)",
                })
              }
              className="w-full min-h-[72px] rounded-[18px] text-white shadow-[0_10px_18px_rgba(0,0,0,.10)] bg-[#f39a00] hover:brightness-[1.03] active:translate-y-[1px] transition flex items-center gap-4 px-5"
            >
              <img src="/conference.png" alt="" className="w-[44px] h-[44px] object-contain" />
              <div className="flex-1 text-center -ml-[44px]">
                <div className="font-bold text-[26px] sm:text-[28px] leading-none">Masterclass</div>
                <div className="mt-1 text-[18px] sm:text-[20px] font-medium opacity-95">Holding</div>
              </div>
            </button>

            {/* 4. RDV -> même modal que "Prendre un rendez-vous" */}
            <button
              onClick={() => setRdvOpen(true)}
              className="w-full min-h-[72px] rounded-[18px] text-white shadow-[0_10px_18px_rgba(0,0,0,.10)] bg-[#3a88c6] hover:brightness-[1.03] active:translate-y-[1px] transition flex items-center gap-4 px-5"
            >
              <img src="/phone.png" alt="" className="w-[44px] h-[44px] object-contain" />
              <div className="flex-1 text-center -ml-[44px]">
                <div className="font-bold text-[22px] sm:text-[26px] leading-none">Prendre un rendez-vous</div>
              </div>
            </button>

            {/* 5. Contact -> même formulaire que menu "Contact" */}
            <button
              onClick={() => setContactOpen(true)}
              className="w-full min-h-[72px] rounded-[18px] text-white shadow-[0_10px_18px_rgba(0,0,0,.10)] bg-[#12b3e2] hover:brightness-[1.03] active:translate-y-[1px] transition flex items-center gap-4 px-5"
            >
              <img src="/email.png" alt="" className="w-[44px] h-[44px] object-contain" />
              <div className="flex-1 text-center -ml-[44px]">
                <div className="font-bold text-[26px] sm:text-[28px] leading-none">Me contacter</div>
              </div>
            </button>
          </div>

          {/* Téléphone -> ouvre WhatsApp */}
          <div className="mt-6 text-center font-bold text-[#0a4f7a] text-[36px] sm:text-[44px]">
            <a href={whatsappLink} target="_blank" rel="noopener noreferrer" className="hover:underline">
              +33 7 49 02 83 41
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
