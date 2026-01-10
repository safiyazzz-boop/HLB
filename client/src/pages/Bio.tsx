import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowRight, ChevronDown } from "lucide-react";
import { useState, useEffect } from "react";
import { MasterclassModal } from "@/components/MasterclassModal";
import { ContactModal } from "@/components/ContactModal";

interface MasterclassState {
  id: number;
  title: string;
  date: string;
}

export default function Bio() {
  const [showMobileMenu, setShowMobileMenu] = useState(false);
  const [contactOpen, setContactOpen] = useState(false);
  const [masterclassOpen, setMasterclassOpen] = useState<MasterclassState | null>(null);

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
            <a href="/" className="text-gray-700 hover:text-[#00c4ea] transition text-base font-medium">Accueil</a>
            <a href="/#masterclass" className="text-gray-700 hover:text-[#00c4ea] transition text-base font-medium">Masterclass</a>
            <a href="/bio" className="text-gray-700 hover:text-[#00c4ea] transition text-base font-medium">À propos</a>
            <button onClick={() => setContactOpen(true)} className="text-gray-700 hover:text-[#00c4ea] transition text-base font-medium cursor-pointer">Contact</button>
            <a href="https://wa.me/33749028341" target="_blank" rel="noopener noreferrer" className="px-4 py-2 bg-[#004c85] text-white font-semibold rounded-lg hover:bg-[#003a63] transition text-base">+33 7 49 02 83 41</a>
          </div>
        </div>
        {showMobileMenu && (
          <div className="md:hidden bg-white border-t border-gray-200 py-4 px-4">
            <div className="flex flex-col gap-4">
              <a href="/" className="text-gray-700 hover:text-[#00c4ea] transition font-medium" onClick={() => setShowMobileMenu(false)}>Accueil</a>
              <a href="/#masterclass" className="text-gray-700 hover:text-[#00c4ea] transition font-medium" onClick={() => setShowMobileMenu(false)}>Masterclass</a>
              <a href="/bio" className="text-gray-700 hover:text-[#00c4ea] transition font-medium" onClick={() => setShowMobileMenu(false)}>À propos</a>
              <button onClick={() => { setContactOpen(true); setShowMobileMenu(false); }} className="text-gray-700 hover:text-[#00c4ea] transition font-medium cursor-pointer">Contact</button>
            </div>
          </div>
        )}
      </nav>

      {/* Hero Section - Bio */}
      <section className="bg-gradient-to-br from-[#004c85] to-[#0087b2] text-white">
        <div className="grid grid-cols-1 md:grid-cols-2 min-h-screen md:min-h-[88vh]">
          {/* Text Content */}
          <div className="flex items-center justify-center p-4 sm:p-6 md:p-8 lg:p-12">
            <div className="w-full max-w-xl">
              <h1 className="text-3xl sm:text-4xl md:text-4xl lg:text-5xl xl:text-6xl font-bold mb-4 sm:mb-6 md:mb-8 leading-tight">
                Entrepreneuriat & Structuration
              </h1>
              <p className="text-sm sm:text-base md:text-base lg:text-lg mb-6 sm:mb-8 md:mb-10 text-blue-100 leading-relaxed italic">
                Ce que nous acceptons par habitude façonne nos limites.<br />
                Ce que nous comprenons élargit nos choix.
              </p>
              <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
                <a
                  href="#masterclass-bio"
                  className="bg-[#379a00] hover:bg-[#5ac900] text-white px-6 sm:px-8 py-2.5 sm:py-3 rounded-lg font-semibold text-sm sm:text-base md:text-base lg:text-lg text-center transition-colors duration-200 flex items-center justify-center gap-2 whitespace-nowrap"
                >
                  Découvrir les masterclass <ArrowRight className="w-4 h-4 sm:w-5 sm:h-5" />
                </a>
                <button
                  onClick={() => setContactOpen(true)}
                  className="bg-[#004c85] hover:bg-[#003a63] text-white px-6 sm:px-8 py-2.5 sm:py-3 rounded-lg font-semibold text-sm sm:text-base md:text-base lg:text-lg text-center transition-colors duration-200 flex items-center justify-center whitespace-nowrap"
                >
                  Me contacter
                </button>
              </div>
            </div>
          </div>
          {/* Image */}
          <div className="hidden md:flex items-center justify-center">
            <img src="/hero-entrepreneur-woman.png" alt="Femme entrepreneur stressée au bureau" className="w-full h-full object-cover" />
          </div>
        </div>
      </section>

      {/* About Section */}
      <section id="about" className="py-12 md:py-20 bg-white">
        <div className="container px-4 md:px-0">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-12 items-start">
            <div className="md:col-span-2">
              <h2 className="text-3xl md:text-4xl font-bold mb-2 md:mb-4 text-[#004c85]">Qui suis-je et quelle est mon expérience ?</h2>
              <div className="space-y-3 md:space-y-4 text-gray-700 text-sm md:text-base">
                <p>Je suis entrepreneure depuis 2008 et mon parcours s'est construit dans des contextes très variés, auprès d'entrepreneurs aux profils, secteurs et niveaux de maturité très différents.</p>
                <p>J'ai traversé des phases de croissance comme de remise en question, qui m'ont appris une chose essentielle : les premières décisions font gagner — ou perdre — beaucoup de temps.</p>
                <p>Aujourd'hui, je transmets des repères clairs sur la structure, la rémunération et le financement, avec une attention particulière portée au mindset, notamment pour les entrepreneurs afro-caribéens et les femmes.</p>
                <p>Les conseils que je partage sont ceux que j'aurais aimé avoir plus tôt — parce qu'ils peuvent faire gagner des mois, parfois des années, et éviter des erreurs coûteuses.</p>
              </div>
            </div>
            <div>
              <Card className="bg-blue-50 border-blue-200">
                <CardHeader>
                  <CardTitle className="text-[#004c85]">Mon approche</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 text-sm text-gray-700">
                  <p>✓ Clarté avant complexité</p>
                  <p>✓ Faits plutôt que dogmes</p>
                  <p>✓ Cas pratiques et concrets</p>
                  <p>✓ Pas de solution unique</p>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* Masterclass Section */}
      <section id="masterclass-bio" className="py-12 md:py-20 bg-white">
        <div className="container px-4 md:px-0">
          <h2 className="text-3xl md:text-4xl font-bold mb-2 md:mb-4 text-[#004c85]">Masterclass à venir</h2>
          <p className="text-sm md:text-base text-gray-600 mb-8 md:mb-12 max-w-3xl">
            Des masterclass en visio, accessibles et concrètes, pour comprendre avant de décider.<br />
            Chaque masterclass est indépendante et coûte 49 € HT.
          </p>
          
          {/* Masterclass 1 */}
          <div className="mb-8 bg-white rounded-lg overflow-hidden border border-gray-200">
            <div className="bg-gradient-to-r from-[#004c85] to-[#0087b2] text-white p-6 flex flex-col md:flex-row md:items-center md:justify-between">
              <div className="flex-1 mb-4 md:mb-0">
                <h3 className="text-xl md:text-2xl font-bold mb-2">Entrepreneur individuel, EURL ou SASU : comment choisir le statut qui sert vraiment votre rémunération et votre trésorerie ?</h3>
                <div className="flex items-center gap-2 text-blue-100 text-sm md:text-base">
                  <span>📅</span>
                  <span>Dimanche 11, ou Dimanche 18 janvier 2026 · 10h00 (UTC-4, heure de Martinique)</span>
                </div>
              </div>
              <div className="text-right">
                <div className="text-4xl md:text-5xl font-bold">49.00€</div>
                <div className="text-sm text-blue-100">HT</div>
              </div>
            </div>
            <div className="p-6 space-y-4 text-gray-700 text-sm md:text-base">
              <p>Beaucoup d'entrepreneurs démarrent avec un statut « par défaut ».</p>
              <p>Puis passent des années à subir leur rémunération, leur trésorerie et leurs charges.</p>
              <p>Cette masterclass vous aide à comprendre ce que chaque statut permet réellement — et surtout ce qu'il limite — afin de reprendre le contrôle dès maintenant, sans attendre « plus tard ».</p>
              <p>Elle met notamment en lumière pourquoi la SASU (et la SAS) offrent, dans de nombreux cas, une liberté de décision et d'optimisation largement supérieure aux statuts les plus courants.</p>
              <p className="font-semibold">Au programme :</p>
              <ul className="list-disc list-inside space-y-2 ml-2">
                <li>Panorama clair des statuts les plus utilisés : entreprise individuelle, EURL, SASU</li>
                <li>Ce que « responsabilité limitée » signifie concrètement... et ce que ça ne change pas dans la vraie vie</li>
                <li>Se rémunérer intelligemment : salaire, dividendes, indemnités, arbitrages possibles</li>
                <li>Comment les charges et la fiscalité s'articulent selon vos choix, pas seulement selon votre chiffre d'affaires</li>
                <li>Impact réel du statut sur la trésorerie, la crédibilité et les options futures</li>
              </ul>
              <p className="font-semibold">Une masterclass pour comprendre les statuts, leurs impacts réels sur votre rémunération et votre trésorerie, et éviter les choix par défaut.</p>
              <p className="text-gray-600">Parce qu'un bon départ peut faire gagner des mois — parfois des années.</p>
              <div className="flex flex-col md:flex-row gap-3 mt-4">
                <button
                  onClick={() => setMasterclassOpen({
                    id: 1,
                    title: 'Entrepreneur individuel, EURL ou SASU : comment choisir le statut qui sert vraiment votre rémunération et votre trésorerie ?',
                    date: 'Dimanche 11 janvier 2026 · 10h00 (UTC-4, heure de Martinique)'
                  })}
                  className="bg-[#00c4ea] hover:bg-[#0087b2] text-white px-8 py-3 rounded-lg font-semibold transition text-base md:text-lg flex items-center justify-center h-12 flex-1"
                >
                  S'inscrire et payer : 11/01/2026
                </button>
                <button
                  onClick={() => setMasterclassOpen({
                    id: 1,
                    title: 'Entrepreneur individuel, EURL ou SASU : comment choisir le statut qui sert vraiment votre rémunération et votre trésorerie ?',
                    date: 'Dimanche 18 janvier 2026 · 10h00 (UTC-4, heure de Martinique)'
                  })}
                  className="bg-[#00c4ea] hover:bg-[#0087b2] text-white px-8 py-3 rounded-lg font-semibold transition text-base md:text-lg flex items-center justify-center h-12 flex-1"
                >
                  S'inscrire et payer : 18/01/2026
                </button>
              </div>
            </div>
          </div>

          {/* Masterclass 2 */}
          <div className="mb-8 bg-white rounded-lg overflow-hidden border border-gray-200">
            <div className="bg-gradient-to-r from-[#004c85] to-[#0087b2] text-white p-6 flex flex-col md:flex-row md:items-center md:justify-between">
              <div className="flex-1 mb-4 md:mb-0">
                <h3 className="text-xl md:text-2xl font-bold mb-2">Optimiser sa rémunération et préparer l'avenir avec une holding</h3>
                <div className="flex items-center gap-2 text-blue-100 text-sm md:text-base">
                  <span>📅</span>
                  <span>Dimanche 25 janvier 2026 · 10h00 (UTC-4, heure de Martinique)</span>
                </div>
              </div>
              <div className="text-right">
                <div className="text-4xl md:text-5xl font-bold">49.00€</div>
                <div className="text-sm text-blue-100">HT</div>
              </div>
            </div>
            <div className="p-6 space-y-4 text-gray-700 text-sm md:text-base">
              <p>Beaucoup d'entrepreneurs raisonnent d'abord en chiffre d'affaires.</p>
              <p>La rémunération est alors souvent pensée sous la forme d'un salaire.<br />Parfois viennent les dividendes.</p>
              <p>Plus rarement, la réflexion s'élargit à ce qui existe au-delà :<br />ce que l'on se verse, ce que l'on paie en impôts, et les marges de manœuvre qui existent pour faire autrement.</p>
              <p>Cette masterclass propose une lecture claire du rôle d'une holding, non comme un montage réservé aux grandes entreprises, mais comme un outil de structuration pertinent dès lors que l'on cherche à élargir ses options de rémunération et de décision.</p>
              <p>Elle montre comment une holding peut permettre de sortir d'une logique limitée au salaire ou au dividende, de réduire certains frottements fiscaux, de préserver la trésorerie du groupe et d'anticiper certaines décisions importantes — sans attendre d'être « assez grand ».</p>
              <p className="font-semibold">Au programme :</p>
              <ul className="list-disc list-inside space-y-2 ml-2">
                <li>À quoi sert réellement une holding, et dans quels cas elle n'apporte pas de valeur</li>
                <li>Sortir d'une logique salaire / dividende pour penser la rémunération autrement</li>
                <li>Réduire les frottements fiscaux à l'échelle du groupe</li>
                <li>Anticiper la transmission et la succession sans improvisation</li>
                <li>Cas pratiques pour comprendre les mécanismes, pas seulement les schémas</li>
              </ul>
              <p className="font-semibold">Une masterclass pour comprendre comment une holding élargit les options de rémunération et change la manière de raisonner la fiscalité et les décisions de long terme.</p>
              <button
                onClick={() => setMasterclassOpen({
                  id: 2,
                  title: 'Optimiser sa rémunération et préparer l\'avenir avec une holding',
                  date: 'Dimanche 25 janvier 2026 · 10h00 (UTC-4, heure de Martinique)'
                })}
                className="bg-[#00c4ea] hover:bg-[#0087b2] text-white px-8 py-3 rounded-lg font-semibold transition mt-4 text-base md:text-lg flex items-center justify-center h-12"
              >
                S'inscrire et payer
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section className="py-12 md:py-20 bg-gradient-to-r from-[#004c85] to-[#0087b2] text-white">
        <div className="container px-4 md:px-0 max-w-3xl">
          <h2 className="text-3xl md:text-4xl font-bold mb-6 md:mb-8 text-center">Prendre un rendez-vous</h2>
          <p className="text-center text-blue-100 text-sm md:text-base mb-8">
            RDV – Email – WhatsApp
          </p>
          <div className="flex flex-col md:flex-row gap-4 justify-center items-center">
            <button
              onClick={() => setContactOpen(true)}
              className="bg-[#00c4ea] hover:bg-[#0087b2] text-white px-8 py-3 rounded-lg font-semibold transition text-base md:text-lg flex items-center justify-center h-12"
            >
              Me contacter
            </button>
            <a
              href="https://wa.me/33749028341"
              target="_blank"
              rel="noopener noreferrer"
              className="text-white text-xl md:text-2xl font-bold"
            >
              +33 7 49 02 83 41
            </a>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-50 border-t border-gray-200 py-8 md:py-12">
        <div className="container px-4 md:px-0">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="text-gray-600 text-sm">
              <p>© 2025 High Level Business. Tous droits réservés.</p>
            </div>
            <div className="flex gap-6 text-sm text-gray-600">
              <a href="https://highlevel.business" target="_blank" rel="noopener noreferrer" className="hover:text-[#00c4ea] transition">
                🌐 highlevel.business
              </a>
              <a href="https://instagram.com/businesshighlevel" target="_blank" rel="noopener noreferrer" className="hover:text-[#00c4ea] transition">
                📱 @businesshighlevel
              </a>
            </div>
          </div>
        </div>
      </footer>

      {/* Masterclass Modal */}
      {masterclassOpen && (
        <MasterclassModal
          isOpen={!!masterclassOpen}
          onClose={() => setMasterclassOpen(null)}
          masterclassId={masterclassOpen.id}
          masterclassTitle={masterclassOpen.title}
          masterclassDate={masterclassOpen.date}
        />
      )}

      {/* Contact Modal */}
      {contactOpen && (
        <ContactModal
          isOpen={contactOpen}
          onClose={() => setContactOpen(false)}
        />
      )}
    </div>
  );
}
