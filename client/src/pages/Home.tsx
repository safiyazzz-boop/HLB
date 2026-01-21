import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowRight, BookOpen, ChevronDown } from "lucide-react";
import { useState, useEffect } from "react";
import { CalendarModal } from "@/components/CalendarModal";
import { EbookModal } from "@/components/EbookModal";
import { MasterclassModal } from "@/components/MasterclassModal";
import { ContactModal } from "@/components/ContactModal";
import { trpc } from "@/lib/trpc";
import { getZonedParts } from "@shared/timezone";

interface MasterclassState {
  id: number;
  title: string;
  date: string;
}

export default function Home() {
  const [expandedFaq, setExpandedFaq] = useState<number | null>(null);
  const [showMobileMenu, setShowMobileMenu] = useState(false);
  const [rdvOpen, setRdvOpen] = useState(false);
  const [ebookOpen, setEbookOpen] = useState(false);
  const [contactOpen, setContactOpen] = useState(false);
  const [masterclassOpen, setMasterclassOpen] = useState<MasterclassState | null>(null);

  // Charger les masterclass depuis l'API
  const { data: masterclassesData } = trpc.masterclass.getMasterclasses.useQuery();
  
  // Filtrer les masterclass visibles
  const visibleMasterclasses = masterclassesData?.filter(m => m.visible) || [];

  // Check if coming from Instagram link and open ebook modal
  useEffect(() => {
    const source = sessionStorage.getItem('ebookSource');
    if (source === 'instagram') {
      setEbookOpen(true);
      sessionStorage.removeItem('ebookSource');
    }
  }, []);

  const faqItems = [
    {
      question: "Qui suis-je et quelle est mon expérience ?",
      answer: "Je suis entrepreneure depuis 2008 et mon parcours s'est construit dans des contextes très variés, auprès d'entrepreneurs aux profils, secteurs et niveaux de maturité très différents.\n\nJ'ai traversé des phases de croissance comme de remise en question, qui m'ont appris une chose essentielle : les premières décisions font gagner — ou perdre — beaucoup de temps.\n\nAujourd'hui, vous prenez déjà de bonnes décisions. Pas toujours avec toutes les clés.\n\nLes entrepreneurs réfléchissent, arbitrent et décident chaque jour. Pourtant, certains mécanismes restent peu visibles : impacts réels des statuts juridiques, structuration stratégique du business, leviers de croissance sous-exploités.\n\nMon rôle est de vous apporter autre éclairage, capable de transformer de bonnes décisions en véritables accélérateurs de croissance.\n\nCe sont les repères que j'aurais aimé avoir plus tôt, construits sur 20 ans d'expérience et l'accompagnement de plus de 30 entreprises, pour vous aider à décider avec une vision plus large et plus stratégique.",
    },
    {
      question: "Pourquoi changer de statut fiscal ?",
      answer: "Parce qu'un statut mal adapté peut vous coûter des dizaines de milliers d'euros sur quelques années, sans que vous en ayez conscience. Changer de statut permet de réduire la pression fiscale, de mieux protéger votre patrimoine, d'améliorer votre crédibilité bancaire et de préparer sereinement l'avenir. Chaque situation étant différente, une analyse personnalisée est indispensable.",
    },
    {
      question: "Qu'est-ce qu'une levée de fonds ?",
      answer: "Une levée de fonds consiste à faire entrer des investisseurs au capital de votre entreprise pour financer sa croissance. Ce n'est ni automatique, ni adapté à tous les projets. L'enjeu est de comprendre les règles du jeu avant de jouer, pour éviter les erreurs irréversibles.",
    },
    {
      question: "Comment fonctionne le paiement des masterclass ?",
      answer: "Les masterclass coûtent 49€ HT chacune (53.17€ TTC avec TVA). Vous pouvez vous inscrire directement en ligne avec paiement par carte bancaire via Stripe. Après le paiement, vous recevrez automatiquement par email le lien de connexion à la masterclass en visio (Teams).",
    },
    {
      question: "Puis-je assister à plusieurs masterclass ?",
      answer: "Absolument ! Vous pouvez vous inscrire à autant de masterclass que vous le souhaitez. Chacune aborde un sujet spécifique et peut être suivie indépendamment des autres.",
    },
  ];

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
            <a href="#services" className="text-gray-700 hover:text-[#00c4ea] transition text-base font-medium">Approche</a>
            <a href="#masterclass" className="text-gray-700 hover:text-[#00c4ea] transition text-base font-medium">Masterclass</a>
            <a href="#about" className="text-gray-700 hover:text-[#00c4ea] transition text-base font-medium">À propos</a>
            <a href="#faq" className="text-gray-700 hover:text-[#00c4ea] transition text-base font-medium">FAQ</a>
            <button onClick={() => setContactOpen(true)} className="text-gray-700 hover:text-[#00c4ea] transition text-base font-medium cursor-pointer">Contact</button>
            <a href="https://wa.me/33749028341" target="_blank" rel="noopener noreferrer" className="px-4 py-2 bg-[#004c85] text-white font-semibold rounded-lg hover:bg-[#003a63] transition text-base">+33 7 49 02 83 41</a>
          </div>
        </div>
        {showMobileMenu && (
          <div className="md:hidden bg-white border-t border-gray-200 py-4 px-4">
            <div className="flex flex-col gap-4">
              <a href="#services" className="text-gray-700 hover:text-[#00c4ea] transition font-medium" onClick={() => setShowMobileMenu(false)}>Approche</a>
              <a href="#masterclass" className="text-gray-700 hover:text-[#00c4ea] transition font-medium" onClick={() => setShowMobileMenu(false)}>Masterclass</a>
              <a href="#about" className="text-gray-700 hover:text-[#00c4ea] transition font-medium" onClick={() => setShowMobileMenu(false)}>À propos</a>
              <a href="#faq" className="text-gray-700 hover:text-[#00c4ea] transition font-medium" onClick={() => setShowMobileMenu(false)}>FAQ</a>
              <button onClick={() => { setContactOpen(true); setShowMobileMenu(false); }} className="text-gray-700 hover:text-[#00c4ea] transition font-medium cursor-pointer">Contact</button>
            </div>
          </div>
        )}
      </nav>

      {/* Hero Section */}
      <section className="bg-gradient-to-br from-[#004c85] to-[#0087b2] text-white">
        <div className="grid grid-cols-1 md:grid-cols-2 min-h-screen md:min-h-[88vh]">
          {/* Text Content */}
          <div className="flex items-center justify-center p-4 sm:p-6 md:p-8 lg:p-12">
            <div className="w-full max-w-xl">
              <h1 className="text-3xl sm:text-4xl md:text-4xl lg:text-5xl xl:text-6xl font-bold mb-4 sm:mb-6 md:mb-8 leading-tight">
                Avec les bonnes stratégies, tout devient possible.
              </h1>
              <p className="text-sm sm:text-base md:text-base lg:text-lg mb-6 sm:mb-8 md:mb-10 text-blue-100 leading-relaxed">
                Choisir le bon statut, optimiser sa rémunération, construire une holding, sécuriser sa succession.... Les entrepreneurs qui comprennent ces règles gagnent des années et des milliers d'euros.
              </p>
              <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
                <a
                  href="#masterclass"
                  className="bg-[#379a00] hover:bg-[#5ac900] text-white px-6 sm:px-8 py-2.5 sm:py-3 rounded-lg font-semibold text-sm sm:text-base md:text-base lg:text-lg text-center transition-colors duration-200 flex items-center justify-center gap-2 whitespace-nowrap"
                >
                  Découvrir les masterclass <ArrowRight className="w-4 h-4 sm:w-5 sm:h-5" />
                </a>
                <button
                  onClick={() => setRdvOpen(true)}
                  className="bg-[#004c85] hover:bg-[#003a63] text-white px-6 sm:px-8 py-2.5 sm:py-3 rounded-lg font-semibold text-sm sm:text-base md:text-base lg:text-lg text-center transition-colors duration-200 flex items-center justify-center whitespace-nowrap"
                >
                  Prendre un rendez-vous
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

      {/* Newsletter Section */}
      <section className="bg-gradient-to-r from-[#004c85] to-[#0087b2] text-white py-12 md:py-16">
        <div className="container max-w-2xl px-4 md:px-0">
          <h2 className="text-2xl md:text-3xl font-bold mb-2 md:mb-4 text-center">Restez informé.e</h2>
          <p className="text-xs md:text-sm text-blue-100 text-center mb-6 md:mb-8">
            Inscrivez-vous à notre newsletter pour recevoir nos conseils exclusifs sur l'optimisation fiscale et le financement d'entreprise.
          </p>
          <form className="flex flex-col md:flex-row gap-3">
            <div className="flex-1 bg-white rounded-lg">
              <input
                type="email"
                placeholder="Votre adresse email"
                className="w-full px-4 py-3 rounded-lg text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#00c4ea] bg-white text-sm md:text-base"
              />
            </div>
            <Button
              className="bg-[#00c4ea] hover:bg-[#0087b2] text-white px-8 py-3 rounded-lg font-semibold whitespace-nowrap h-12 flex items-center justify-center"
            >
              S'inscrire
            </Button>
          </form>
        </div>
      </section>

      {/* À propos Section */}
      <section id="about" className="py-12 md:py-20 bg-white">
        <div className="container px-4 md:px-0">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-12 items-start">
            <div className="md:col-span-2">
              <h2 className="text-3xl md:text-4xl font-bold mb-2 md:mb-4 text-[#004c85]">Qui suis-je ?</h2>
              <div className="space-y-3 md:space-y-4 text-gray-700 text-sm md:text-base">
                <p>Je suis entrepreneure depuis 2008 et mon parcours s'est construit dans des contextes très variés, auprès d'entrepreneurs aux profils, secteurs et niveaux de maturité très différents.</p>
                <p>J'ai traversé des phases de croissance comme de remise en question, qui m'ont appris une chose essentielle : les premières décisions font gagner — ou perdre — beaucoup de temps.</p>
                <p>Aujourd'hui, vous prenez déjà de bonnes décisions. Pas toujours avec toutes les clés.</p>
                <p>Les entrepreneurs réfléchissent, arbitrent et décident chaque jour. Pourtant, certains mécanismes restent peu visibles : impacts réels des statuts juridiques, structuration stratégique du business, leviers de croissance sous-exploités.</p>
                <p>Mon rôle est de vous apporter autre éclairage, capable de transformer de bonnes décisions en véritables accélérateurs de croissance.</p>
                
                {/* Encart avec bordure orange */}
                <div className="bg-blue-50 border-l-4 border-[#fc8200] p-6 rounded-r-lg mt-6">
                  <p className="text-gray-700 text-sm md:text-base italic">
                    <strong>Ce sont les repères que j'aurais aimé avoir plus tôt, construits sur 20 ans d'expérience et l'accompagnement de plus de 30 entreprises, pour vous aider à décider avec une vision plus large et plus stratégique.</strong>
                  </p>
                </div>
                
                {/* Bouton Prendre un rendez-vous */}
                <div className="mt-6">
                  <button onClick={() => setRdvOpen(true)} className="bg-[#004c85] hover:bg-[#003a63] text-white px-8 py-3 rounded-lg font-semibold transition text-base md:text-lg flex items-center justify-center h-12">
                    Prendre un rendez-vous
                  </button>
                </div>
              </div>
            </div>
            <div className="bg-gradient-to-br from-[#00c4ea] to-[#0099b8] text-white p-8 rounded-lg mt-8">
              <div className="space-y-6">
                <div>
                  <div className="text-4xl font-bold">2008</div>
                  <div className="text-base opacity-95">Début de mon aventure entrepreneuriale</div>
                </div>
                <div>
                  <div className="text-4xl font-bold">30+</div>
                  <div className="text-base opacity-95">Entreprises accompagnées</div>
                </div>
                <div>
                  <div className="text-4xl font-bold">3</div>
                  <div className="text-base opacity-95">Certifications majeures<br />(Founder Institute, VC Lab, Executive MBA)</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section id="services" className="py-12 md:py-20 bg-gray-50">
        <div className="container px-4 md:px-0">
          <h2 className="text-3xl md:text-4xl font-bold mb-2 md:mb-4 text-[#004c85]">Un rendez-vous centré sur votre situation</h2>
          <div className="w-full space-y-3 md:space-y-4 text-gray-700 text-sm md:text-base mb-8 md:mb-12">
            <p>Je propose un rendez-vous personnalisé de <strong>45 minutes</strong>, destiné aux dirigeants qui souhaitent travailler une problématique précise, en lien direct avec leur situation actuelle.</p>
            
            <p>Ce temps permet d'aborder, de manière structurée et factuelle, des sujets tels que :</p>
            
            <ul className="list-disc list-inside space-y-2 ml-2">
              <li>le choix ou l'évolution de statut (EI, EURL, SAS, SASU),</li>
              <li>la structuration de la rémunération du dirigeant,</li>
              <li>les options de développement et de financement,</li>
              <li>certaines démarches administratives ou juridiques (Infogreffe, organisation de l'actionnariat),</li>
              <li>ou la lecture de décisions déjà envisagées, à la lumière des règles applicables.</li>
            </ul>
            
            <p>L'objectif est de transmettre des informations claires et exploitables, afin de faire apparaître des leviers souvent peu explicités et d'améliorer durablement la santé financière de l'entreprise et du dirigeant.</p>
            
            <div className="pt-4 flex items-center gap-4">
              <span className="text-2xl md:text-3xl font-bold text-[#004c85]">99€ HT</span>
            </div>
          </div>
          
          <div className="mt-8 p-6 bg-blue-50 border-l-4 border-[#fc8200] rounded-r-lg mb-8">
            <p className="text-gray-700 text-sm md:text-base">
              <strong>À noter :</strong> Ce rendez-vous est un temps de clarté et d'orientation. Il éclaire votre situation, structure votre réflexion et met en lumière les prochaines étapes pertinentes.
            </p>
          </div>
          
          <div className="text-left">
            <button onClick={() => setRdvOpen(true)} className="bg-[#004c85] hover:bg-[#003a63] text-white px-8 py-3 rounded-lg font-semibold transition text-base md:text-lg flex items-center justify-center h-12">
              Prendre un rendez-vous
            </button>
          </div>
        </div>
      </section>

      {/* Masterclass Section */}
      <section id="masterclass" className="py-12 md:py-20 bg-white">
        <div className="container px-4 md:px-0">
          <h2 className="text-3xl md:text-4xl font-bold mb-2 md:mb-4 text-[#004c85]">Masterclass à venir</h2>
          <p className="text-sm md:text-base text-gray-600 mb-8 md:mb-12 max-w-3xl">
            Des masterclass en visio, accessibles et concrètes, pour comprendre avant de décider.<br />
            Chaque masterclass est indépendante et coûte 49 € HT.
          </p>
          
          {/* Masterclass 1 */}
          <div className="mb-8 rounded-2xl overflow-hidden border-2 border-[#00c4ea]">
            <div className="bg-[#00c4ea] text-white p-6 flex flex-col md:flex-row md:items-center md:justify-between">
              <div className="flex-1 mb-4 md:mb-0">
                <h3 className="text-xl md:text-2xl font-bold mb-2">Entrepreneur individuel, EURL ou SASU : comment choisir le statut qui sert vraiment votre rémunération et votre trésorerie ?</h3>
                <div className="flex items-center gap-2 text-white text-sm md:text-base opacity-90">
                  <span>📅</span>
                  <span>Dimanche 25 janvier 2026 · 10h00 (UTC-4, heure de Martinique)</span>
                </div>
              </div>
              <div className="text-right">
                <div className="text-4xl md:text-5xl font-bold">49.00€</div>
                <div className="text-sm opacity-90">HT</div>
              </div>
            </div>
            <div className="p-6 space-y-4 text-gray-700 text-sm md:text-base bg-white">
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
                  onClick={() => {
                    // Chercher la masterclass avec le titre correspondant dans la DB
                    const mc = visibleMasterclasses.find(m => m.title?.includes('EURL ou SASU') || m.title?.includes('Entrepreneur individuel'));
                    if (mc) {
                      const userTimezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
                      const parts = mc.date ? getZonedParts(new Date(mc.date), userTimezone) : null;
                      const formattedDate = parts ? new Date(parts.year, parts.month - 1, parts.day, parts.hour, parts.minute).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '';
                      setMasterclassOpen({
                        id: mc.id,
                        title: mc.title || 'Masterclass',
                        date: formattedDate
                      });
                    } else {
                      // Fallback si la masterclass n'est pas trouvée dans la DB
                      alert('Cette masterclass n\'est pas disponible pour le moment. Veuillez réessayer plus tard.');
                    }
                  }}
                  className="bg-[#00c4ea] hover:bg-[#0087b2] text-white px-8 py-3 rounded-lg font-semibold transition text-base md:text-lg flex items-center justify-center h-12 w-fit"
                >
                  S'inscrire et payer : 25/01/2026
                </button>
              </div>
            </div>
          </div>

          {/* Masterclass 2 */}
          <div className="mb-8 rounded-2xl overflow-hidden border-2 border-[#00c4ea]">
            <div className="bg-[#00c4ea] text-white p-6 flex flex-col md:flex-row md:items-center md:justify-between">
              <div className="flex-1 mb-4 md:mb-0">
                <h3 className="text-xl md:text-2xl font-bold mb-2">Optimiser sa rémunération et préparer l'avenir avec une holding</h3>
                <div className="flex items-center gap-2 text-white text-sm md:text-base opacity-90">
                  <span>📅</span>
                  <span>Dimanche 25 janvier 2026 · 14h00 (UTC-4, heure de Martinique)</span>
                </div>
              </div>
              <div className="text-right">
                <div className="text-4xl md:text-5xl font-bold">49.00€</div>
                <div className="text-sm opacity-90">HT</div>
              </div>
            </div>
            <div className="p-6 space-y-4 text-gray-700 text-sm md:text-base bg-white">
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
                onClick={() => {
                  // Chercher la masterclass holding dans la DB
                  const mc = visibleMasterclasses.find(m => m.title?.includes('holding') || m.title?.includes('Optimiser sa rémunération'));
                  if (mc) {
                    const userTimezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
                      const parts = mc.date ? getZonedParts(new Date(mc.date), userTimezone) : null;
                      const formattedDate = parts ? new Date(parts.year, parts.month - 1, parts.day, parts.hour, parts.minute).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '';
                      setMasterclassOpen({
                      id: mc.id,
                      title: mc.title || 'Masterclass',
                      date: formattedDate
                    });
                  } else {
                    // Fallback si la masterclass n'est pas trouvée dans la DB
                    alert('Cette masterclass n\'est pas disponible pour le moment. Veuillez réessayer plus tard.');
                  }
                }}
                className="bg-[#00c4ea] hover:bg-[#0087b2] text-white px-8 py-3 rounded-lg font-semibold transition mt-4 text-base md:text-lg flex items-center justify-center h-12 w-fit"
              >
                S'inscrire et payer : 25/01/2026
              </button>
            </div>
          </div>
        </div>
      </section>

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

      {/* FAQ Section */}
      <section id="faq" className="py-12 md:py-20 bg-gray-50">
        <div className="container max-w-3xl px-4 md:px-0">
          <h2 className="text-3xl md:text-4xl font-bold mb-8 md:mb-12 text-[#004c85]">Questions Fréquentes</h2>
          <div className="space-y-4">
            {faqItems.map((item, index) => (
              <div key={index} className="border border-gray-300 rounded-lg overflow-hidden">
                <button
                  onClick={() => setExpandedFaq(expandedFaq === index ? null : index)}
                  className="w-full flex items-center justify-between p-4 bg-gray-50 hover:bg-gray-100 transition text-left"
                >
                  <span className="font-semibold text-[#004c85] text-sm md:text-base">{item.question}</span>
                  <ChevronDown
                    className={`w-5 h-5 text-[#004c85] transition-transform ${
                      expandedFaq === index ? "rotate-180" : ""
                    }`}
                  />
                </button>
                {expandedFaq === index && (
                  <div className="p-4 bg-white border-t border-gray-300">
                    <p className="text-gray-700 text-sm md:text-base whitespace-pre-line">{item.answer}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Resources Section - Ebook */}
      <section className="py-12 md:py-20 bg-white">
        <div className="container px-4 md:px-0">
          <div className="rounded-2xl overflow-hidden bg-[#379a00]">
            {/* Two-column layout */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-0">
              {/* Left Column - Introduction */}
              <div className="p-6 md:p-8 lg:p-10 text-white">
                <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold mb-4 md:mb-6">
                  Ressources pour élargir le champ des décisions
                </h2>
                <div className="space-y-4 text-sm md:text-base opacity-95">
                  <p>
                    Ces ressources rassemblent des règles et des repères rarement formalisés, mais déterminants dans la structuration et le développement d'une entreprise.
                  </p>
                  <p>
                    Statuts juridiques, subventions, financement privé, fonds d'investissement : sur ces sujets, les règles existent, mais elles sont dispersées, implicites ou peu expliquées.
                  </p>
                  <p>
                    Ces ebooks posent un cadre clair :
                  </p>
                  <ul className="list-disc list-inside space-y-1 ml-2">
                    <li>rendre ces mécanismes lisibles, comparer les options,</li>
                    <li>et intégrer des éléments souvent absents des décisions courantes.</li>
                  </ul>
                  <p>
                    L'objectif est simple : donner accès à un champ de décision plus large et mieux informé.
                  </p>
                </div>
              </div>
              
              {/* Right Column - Ebook Card */}
              <div className="p-4 md:p-6 lg:p-8 flex items-center">
                <div className="bg-white rounded-xl p-5 md:p-6 w-full shadow-lg">
                  <h3 className="text-lg md:text-xl lg:text-2xl font-bold text-[#004c85] mb-3 md:mb-4">
                    D'entrepreneur individuel à EARL ou SASU ?
                  </h3>
                  <div className="space-y-3 text-gray-700 text-sm md:text-base">
                    <p>
                      Ce guide propose une lecture structurée des différences réelles entre l'entreprise individuelle, l'EURL et la SASU.
                    </p>
                    <p>
                      Il aborde les impacts concrets du statut sur la rémunération du dirigeant, les charges, la trésorerie et les marges de manœuvre à moyen terme.
                    </p>
                  </div>
                  <details className="mt-3">
                    <summary className="text-[#379a00] font-medium cursor-pointer hover:underline text-sm md:text-base">
                      Lire la suite
                    </summary>
                    <div className="space-y-3 text-gray-700 text-sm md:text-base mt-3">
                      <p>
                        L'objectif n'est pas de recommander un statut universel, mais de rendre visibles des règles souvent implicites, afin de comprendre ce que chaque structure permet — et ce qu'elle limite — selon une situation donnée.
                      </p>
                      <p>
                        Un support pour poser un cadre, comparer les options et disposer d'éléments factuels avant de décider.
                      </p>
                    </div>
                  </details>
                  <div className="mt-5 md:mt-6">
                    <button
                      onClick={() => setEbookOpen(true)}
                      className="inline-flex items-center justify-center gap-2 bg-[#1e3a5f] hover:bg-[#152a45] text-white px-6 py-2.5 md:px-8 md:py-3 rounded-lg font-semibold transition-colors text-sm md:text-base w-full"
                    >
                      <BookOpen className="w-4 h-4" />
                      Télécharger l'ebook
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>





      {/* Quote Section */}
      <section className="py-12 md:py-16 bg-white">
        <div className="container px-4 md:px-0">
          <div className="flex items-center justify-center gap-4 md:gap-6 max-w-5xl mx-auto">
            {/* Orange Quotes */}
            <img src="/quotes-orange.png" alt="Quote" className="h-12 md:h-16 w-auto flex-shrink-0" />
            
            {/* Quote Text */}
            <p className="text-2xl md:text-3xl font-serif italic text-[#004c85] leading-tight text-center">
              Ce que nous acceptons par habitude façonne nos limites.<br />
              Ce que nous comprenons élargit nos choix.
            </p>
          </div>
        </div>
      </section>

      {/* Footer */}
      {/* Footer */}
      <footer className="bg-[#004c85] text-white py-16 md:py-20">
        <div className="container px-4 md:px-0">
          {/* Main Footer Content */}
          <div className="flex flex-col md:flex-row gap-12 md:gap-20 mb-12 items-start">
            {/* Logo and Tagline - Left Side */}
            <div className="flex flex-col items-center flex-shrink-0">
              <img src="/logo-colored.png" alt="High Level Business" className="h-28 md:h-32 w-auto mb-4" />
              <p className="text-xs md:text-sm italic text-blue-100 text-center leading-relaxed max-w-xs">
                Prendre le temps d'optimiser son<br />business peut changer une trajectoire
              </p>
            </div>

            {/* Contact, Navigation, Newsletter Block - Right Side */}
            <div className="flex-1 grid grid-cols-1 md:grid-cols-3 gap-12 md:gap-16 w-full">
              {/* Contact Column */}
              <div className="text-center md:text-center">
                <h3 className="font-semibold mb-6 text-white text-base">Contact</h3>
                <ul className="space-y-3 text-sm text-blue-100">
                  <li><button onClick={() => setContactOpen(true)} className="hover:text-[#00c4ea] transition cursor-pointer">Envoyer un message</button></li>
                  <li><a href="#" className="hover:text-[#00c4ea] transition">Prendre rendez-vous</a></li>
                  <li><a href="https://wa.me/33749028341" target="_blank" rel="noopener noreferrer" className="hover:text-[#00c4ea] transition">Tel. : +33 7 49 02 83 41</a></li>
                </ul>
                <div className="flex gap-6 mt-6 justify-center">
                  <a href="https://linkedin.com" target="_blank" rel="noopener noreferrer" className="hover:opacity-80 transition">
                    <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.475-2.236-1.986-2.236-1.081 0-1.722.722-2.004 1.418-.103.249-.129.597-.129.946v5.441h-3.554s.05-8.836 0-9.754h3.554v1.391c.43-.665 1.199-1.61 2.920-1.61 2.135 0 3.733 1.39 3.733 4.377v5.596zM5.337 8.855c-1.144 0-1.915-.762-1.915-1.715 0-.955.77-1.715 1.916-1.715.99 0 1.914.76 1.914 1.715 0 .953-.925 1.715-1.915 1.715zm1.575 11.597H3.762V9.558h3.15v10.894zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.225 0z"/>
                    </svg>
                  </a>
                  <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" className="hover:opacity-80 transition">
                    <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zM5.838 12a6.162 6.162 0 1 1 12.324 0 6.162 6.162 0 0 1-12.324 0zM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm4.965-10.322a1.44 1.44 0 1 1 2.881.001 1.44 1.44 0 0 1-2.881-.001z"/>
                    </svg>
                  </a>
                </div>
              </div>

              {/* Navigation Column */}
              <div className="text-center md:text-center">
                <h3 className="font-semibold mb-6 text-white text-base">Navigation</h3>
                <ul className="space-y-3 text-sm text-blue-100">
                  <li><a href="#services" className="hover:text-[#00c4ea] transition">Approche</a></li>
                  <li><a href="#masterclass" className="hover:text-[#00c4ea] transition">Masterclass</a></li>
                  <li><a href="#faq" className="hover:text-[#00c4ea] transition">FAQ</a></li>
                </ul>
              </div>

              {/* Newsletter Column */}
              <div className="text-center md:text-center">
                <div className="flex items-center gap-2 mb-6 justify-center">
                  <span className="text-lg">✉️</span>
                  <h3 className="font-semibold text-white text-base">Newsletter</h3>
                </div>
                <p className="text-xs md:text-sm italic text-blue-100 mb-5 leading-relaxed">
                  Recevez nos conseils et actualites<br />directement dans votre boite mail
                </p>
                <div className="flex gap-2 justify-center">
                  <input
                    type="email"
                    placeholder="Votre email"
                    className="px-4 py-2 rounded bg-white text-[#004c85] text-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#00c4ea]"
                  />
                  <button className="bg-[#00c4ea] hover:bg-[#0087b2] text-[#004c85] px-5 py-2 rounded font-semibold text-sm transition-colors whitespace-nowrap">
                    S'inscrire
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Divider and Footer Bottom */}
          <div className="border-t border-blue-400 pt-8 md:pt-10">
            <p className="text-center text-xs md:text-sm text-blue-100 mb-3">© 2025 High Level Business. Tous droits réservés.</p>
            <p className="text-center text-xs md:text-sm text-blue-100"><a href="#" className="hover:text-[#00c4ea] transition">Politique de Confidentialité</a></p>
          </div>
        </div>
       </footer>

      {/* Calendar Modal */}
      <CalendarModal isOpen={rdvOpen} onClose={() => setRdvOpen(false)} />
      
      {/* Ebook Modal */}
      <EbookModal isOpen={ebookOpen} onClose={() => setEbookOpen(false)} />
      
      {/* Contact Modal */}
      <ContactModal isOpen={contactOpen} onClose={() => setContactOpen(false)} />
    </div>
  );
}
