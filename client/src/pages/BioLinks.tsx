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
    <div className="min-h-screen bg-[#f6f7f9] flex justify-center px-4 py-3">
      <div className="w-full max-w-[560px] bg-white rounded-[26px] shadow-[0_12px_30px_rgba(0,0,0,.10)] overflow-hidden">
        {/* Header / Bandeau */}
        <div className="relative px-4 pt-3 pb-3 text-center bg-gradient-to-br from-[#7ad05f] via-[#f6d27a] to-[#ffd6b0]">
          <a href="https://highlevel.business" target="_blank" rel="noopener noreferrer" className="inline-block hover:opacity-80 transition">
            <img
              src="/logo-long.png"
              alt="HighLevel Business"
              className="h-[50px] mx-auto drop-shadow-[0_8px_18px_rgba(0,0,0,.18)]"
            />
          </a>
        </div>

        {/* Contenu */}
        <div className="px-4 pt-4 pb-5">
          <div className="text-center font-bold text-[18px] text-black">
            Entrepreneuriat &amp; Structuration
          </div>

          {/* Citation */}
          <div className="mt-3 flex gap-2 items-start justify-center">
            <img src="/quotes-orange.png" alt="" className="w-[48px] mt-0.5 flex-shrink-0" />
            <p className="m-0 text-center italic text-black leading-snug text-[15px] sm:text-[16px]">
              Ce que nous acceptons par habitude
              <br />
              façonne nos limites.
              <br />
              Ce que nous comprenons élargit nos choix.
            </p>
          </div>

          {/* Boutons */}
          <div className="mt-4 flex flex-col gap-3">
            {/* 1. Ebook -> même modal que "Télécharger l'ebook" */}
            <button
              onClick={() => setEbookOpen(true)}
              className="w-full min-h-[60px] rounded-[16px] text-white shadow-[0_8px_16px_rgba(0,0,0,.10)] bg-[#59c300] hover:brightness-[1.03] active:translate-y-[1px] transition flex items-center gap-3 px-4"
            >
              <img src="/book.png" alt="" className="w-[38px] h-[38px] object-contain flex-shrink-0" />
              <div className="flex-1 text-center">
                <div className="font-bold text-[22px] sm:text-[24px] leading-none">Ebook</div>
                <div className="mt-0.5 text-[14px] sm:text-[16px] font-medium opacity-95">
                  E.I / SARL/EURL → SAS.U
                </div>
              </div>
            </button>

            {/* 2. Masterclass statut -> même modal que "S'inscrire et payer" Masterclass 1 */}
            <div>
              <button
                onClick={() =>
                  setMasterclassOpen({
                    id: 1,
                    title:
                      "Masterclass Autoentrepreneur / EURL / SARL --> SASU / SAS",
                    date: "Dimanche 11, ou Dimanche 18 janvier 2026 · 10h00 (UTC-4, heure de Martinique)",
                  })
                }
                className="w-full min-h-[60px] rounded-[16px] text-white shadow-[0_8px_16px_rgba(0,0,0,.10)] bg-[#f39a00] hover:brightness-[1.03] active:translate-y-[1px] transition flex items-center gap-3 px-4"
              >
                <img src="/conference.png" alt="" className="w-[38px] h-[38px] object-contain flex-shrink-0" />
                <div className="flex-1 text-center">
                  <div className="font-bold text-[22px] sm:text-[24px] leading-none">Masterclass</div>
                  <div className="mt-0.5 text-[14px] sm:text-[16px] font-medium opacity-95">
                    Autoentrepreneur / EURL / SARL → SASU / SAS
                  </div>
                </div>
              </button>
              
              {/* Boutons de dates intégrés */}
              <div className="mt-2 flex gap-2 justify-center">
                <button
                  onClick={() =>
                    setMasterclassOpen({
                      id: 1,
                      title:
                        "Masterclass Autoentrepreneur / EURL / SARL --> SASU / SAS",
                      date: "Dimanche 11 janvier 2026 · 10h00 (UTC-4, heure de Martinique)",
                    })
                  }
                  className="px-3 py-1.5 rounded-[10px] text-white bg-[#ffa500] hover:brightness-[1.08] active:translate-y-[0.5px] transition text-[12px] font-semibold shadow-[0_5px_10px_rgba(0,0,0,.08)]"
                >
                  11/01
                </button>
                <button
                  onClick={() =>
                    setMasterclassOpen({
                      id: 1,
                      title:
                        "Masterclass Autoentrepreneur / EURL / SARL --> SASU / SAS",
                      date: "Dimanche 18 janvier 2026 · 10h00 (UTC-4, heure de Martinique)",
                    })
                  }
                  className="px-3 py-1.5 rounded-[10px] text-white bg-[#ffa500] hover:brightness-[1.08] active:translate-y-[0.5px] transition text-[12px] font-semibold shadow-[0_5px_10px_rgba(0,0,0,.08)]"
                >
                  18/01
                </button>
              </div>
            </div>

            {/* 3. Masterclass holding -> même modal que "S'inscrire et payer" Masterclass 2 */}
            <button
              onClick={() =>
                setMasterclassOpen({
                  id: 2,
                  title: "Optimiser sa rémunération et préparer l'avenir avec une holding",
                  date: "Dimanche 25 janvier 2026 · 10h00 (UTC-4, heure de Martinique)",
                })
              }
              className="w-full min-h-[60px] rounded-[16px] text-white shadow-[0_8px_16px_rgba(0,0,0,.10)] bg-[#f39a00] hover:brightness-[1.03] active:translate-y-[1px] transition flex items-center gap-3 px-4"
            >
              <img src="/conference.png" alt="" className="w-[38px] h-[38px] object-contain flex-shrink-0" />
              <div className="flex-1 text-center">
                <div className="font-bold text-[22px] sm:text-[24px] leading-none">Masterclass</div>
                <div className="mt-0.5 text-[14px] sm:text-[16px] font-medium opacity-95">Holding</div>
              </div>
            </button>

            {/* 4. RDV -> même modal que "Prendre un rendez-vous" */}
            <button
              onClick={() => setRdvOpen(true)}
              className="w-full min-h-[60px] rounded-[16px] text-white shadow-[0_8px_16px_rgba(0,0,0,.10)] bg-[#3a88c6] hover:brightness-[1.03] active:translate-y-[1px] transition flex items-center gap-3 px-4"
            >
              <img src="/phone.png" alt="" className="w-[38px] h-[38px] object-contain flex-shrink-0" />
              <div className="flex-1 text-center">
                <div className="font-bold text-[18px] sm:text-[22px] leading-none">Prendre un rendez-vous</div>
              </div>
            </button>

            {/* 5. Contact -> même formulaire que menu "Contact" */}
            <button
              onClick={() => setContactOpen(true)}
              className="w-full min-h-[60px] rounded-[16px] text-white shadow-[0_8px_16px_rgba(0,0,0,.10)] bg-[#12b3e2] hover:brightness-[1.03] active:translate-y-[1px] transition flex items-center gap-3 px-4"
            >
              <img src="/email.png" alt="" className="w-[38px] h-[38px] object-contain flex-shrink-0" />
              <div className="flex-1 text-center">
                <div className="font-bold text-[22px] sm:text-[24px] leading-none">Me contacter</div>
              </div>
            </button>
          </div>

          {/* Téléphone -> ouvre WhatsApp */}
          <div className="mt-4 text-center font-bold text-[#0a4f7a] text-[28px] sm:text-[32px]">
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
