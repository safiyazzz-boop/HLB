import { useState, useEffect } from 'react';
import { MasterclassCard } from '@/components/MasterclassCard';
import { EbookCard } from '@/components/EbookCard';
import { HoldingMasterclassCard } from '@/components/HoldingMasterclassCard';
import { ContactCard } from '@/components/ContactCard';
import { MasterclassModal } from '@/components/MasterclassModal';
import { EbookModal } from '@/components/EbookModal';
import { ContactModal } from '@/components/ContactModal';
import { trpc } from '@/lib/trpc';

interface MasterclassState {
  id: number;
  title: string;
  date: string;
}

export default function BioLinksMockup() {
  const [masterclassOpen, setMasterclassOpen] = useState<MasterclassState | null>(null);
  const [ebookOpen, setEbookOpen] = useState(false);
  const [contactOpen, setContactOpen] = useState(false);
  const [config, setConfig] = useState({
    teamsLinkMasterclass1: '',
    teamsLinkMasterclass2: '',
    teamsLinkMasterclass3: '',
  });

  // Fetch config from server
  const { data: configData } = trpc.system.getConfig.useQuery();

  useEffect(() => {
    if (configData) {
      setConfig(configData);
    }
  }, [configData]);

  return (
    <div className="min-h-screen bg-white">
      {/* Header with gradient */}
      <div className="bg-gradient-to-r from-green-400 via-yellow-300 to-orange-300 py-8 px-4 rounded-3xl m-4 md:m-8">
        <div className="flex justify-center mb-4">
          <img src="/logo-long.png" alt="High Level Business" className="h-16 md:h-20 w-auto" />
        </div>
      </div>

      {/* Main content */}
      <div className="max-w-2xl mx-auto px-4 py-8 md:py-12 space-y-6">
        {/* Quote section */}
        <div className="text-center mb-8">
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
            Entrepreneuriat & Structuration
          </h1>
          <div className="flex justify-center mb-4">
            <span className="text-6xl text-orange-500">❝</span>
          </div>
          <p className="text-gray-700 italic text-lg md:text-xl mb-2">
            Ce que nous acceptons par habitude façonne nos limites.
          </p>
          <p className="text-gray-700 italic text-lg md:text-xl">
            Ce que nous comprenons élargit nos choix.
          </p>
        </div>

        {/* Cards section */}
        <div className="space-y-5">
          {/* Masterclass Card with dates */}
          <MasterclassCard
            title="Masterclass"
            subtitle="Changer de statut"
            date1="11 janvier"
            date2="18 janvier"
            link1={config.teamsLinkMasterclass1}
            link2={config.teamsLinkMasterclass2}
            onDate1Click={() => setMasterclassOpen({
              id: 1,
              title: 'Entrepreneur individuel, EURL ou SASU : comment choisir le statut qui sert vraiment votre rémunération et votre trésorerie ?',
              date: 'Dimanche 11 janvier 2026 · 10h00 (UTC-4, heure de Martinique)'
            })}
            onDate2Click={() => setMasterclassOpen({
              id: 1,
              title: 'Entrepreneur individuel, EURL ou SASU : comment choisir le statut qui sert vraiment votre rémunération et votre trésorerie ?',
              date: 'Dimanche 18 janvier 2026 · 10h00 (UTC-4, heure de Martinique)'
            })}
          />

          {/* Ebook Card */}
          <EbookCard
            title="Ebook"
            subtitle="Passer en SASU"
            buttonText="Télécharger"
            onClick={() => setEbookOpen(true)}
          />

          {/* Holding Masterclass Card */}
          <HoldingMasterclassCard
            title="Masterclass"
            subtitle="Holding"
            buttonText="Découvrir"
            onClick={() => {
              // Open link to holding masterclass
              if (config.teamsLinkMasterclass3) {
                window.open(config.teamsLinkMasterclass3, '_blank');
              }
            }}
          />

          {/* Contact Card */}
          <ContactCard
            title="Prendre un rendez-vous"
            subtitle="RDV – Email – WhatsApp"
            buttonText="Me contacter"
            onClick={() => setContactOpen(true)}
          />
        </div>

        {/* Phone number */}
        <div className="text-center py-8 border-t border-gray-200 mt-8">
          <p className="text-2xl md:text-3xl font-bold text-gray-900">
            +33 7 49 02 83 41
          </p>
        </div>

        {/* Footer */}
        <div className="text-center py-4 border-t border-gray-200 space-y-2">
          <p className="text-gray-600">
            <a href="https://highlevel.business" target="_blank" rel="noopener noreferrer" className="hover:text-orange-500 transition">
              🌐 highlevel.business
            </a>
          </p>
          <p className="text-gray-600">
            <a href="https://instagram.com/businesshighlevel" target="_blank" rel="noopener noreferrer" className="hover:text-orange-500 transition">
              📱 @businesshighlevel
            </a>
          </p>
        </div>
      </div>

      {/* Modals */}
      {masterclassOpen && (
        <MasterclassModal
          isOpen={!!masterclassOpen}
          onClose={() => setMasterclassOpen(null)}
          masterclassId={masterclassOpen.id}
          masterclassTitle={masterclassOpen.title}
          masterclassDate={masterclassOpen.date}
        />
      )}
      {ebookOpen && (
        <EbookModal
          isOpen={ebookOpen}
          onClose={() => setEbookOpen(false)}
        />
      )}
      {contactOpen && (
        <ContactModal
          isOpen={contactOpen}
          onClose={() => setContactOpen(false)}
        />
      )}
    </div>
  );
}
