import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowRight, BookOpen, ChevronDown } from "lucide-react";
import { useState } from "react";

export default function Home() {
  const [expandedFaq, setExpandedFaq] = useState<number | null>(null);
  const [showMobileMenu, setShowMobileMenu] = useState(false);

  const faqItems = [
    {
      question: "Qui suis-je et quelle est mon expérience ?",
      answer: "Je suis entrepreneure depuis 2008 et mon parcours s'est construit dans des contextes très variés, auprès d'entrepreneurs aux profils, secteurs et niveaux de maturité très différents.\n\nJ'ai traversé des phases de croissance comme de remise en question, qui m'ont appris une chose essentielle : les premières décisions font gagner — ou perdre — beaucoup de temps.\n\nAujourd'hui, je transmets des repères clairs sur la structure, la rémunération et le financement, avec une attention particulière portée au mindset, notamment pour les entrepreneurs afro-caribéens et les femmes.\n\nLes conseils que je partage sont ceux que j'aurais aimé avoir plus tôt — parce qu'ils peuvent faire gagner des mois, parfois des années, et éviter des erreurs coûteuses.",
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
            <a href="tel:+33749028341" className="px-3 py-2 bg-[#004c85] text-white font-semibold rounded-lg hover:bg-[#003a63] transition text-sm">+33 7 49 02 83 41</a>
            <button onClick={() => setShowMobileMenu(!showMobileMenu)} className="text-gray-700 text-2xl">☰</button>
          </div>
          {/* Desktop menu */}
          <div className="hidden md:flex gap-8 items-center">
            <a href="#services" className="text-gray-700 hover:text-[#00c4ea] transition text-base font-medium">Approche</a>
            <a href="#masterclass" className="text-gray-700 hover:text-[#00c4ea] transition text-base font-medium">Masterclass</a>
            <a href="#about" className="text-gray-700 hover:text-[#00c4ea] transition text-base font-medium">À propos</a>
            <a href="#faq" className="text-gray-700 hover:text-[#00c4ea] transition text-base font-medium">FAQ</a>
            <a href="mailto:contact@highlevelbuisness.com" className="text-gray-700 hover:text-[#00c4ea] transition text-base font-medium">Contact</a>
            <a href="tel:+33749028341" className="px-4 py-2 bg-[#004c85] text-white font-semibold rounded-lg hover:bg-[#003a63] transition text-base">+33 7 49 02 83 41</a>
          </div>
        </div>
        {showMobileMenu && (
          <div className="md:hidden bg-white border-t border-gray-200 py-4 px-4">
            <div className="flex flex-col gap-4">
              <a href="#services" className="text-gray-700 hover:text-[#00c4ea] transition font-medium" onClick={() => setShowMobileMenu(false)}>Approche</a>
              <a href="#masterclass" className="text-gray-700 hover:text-[#00c4ea] transition font-medium" onClick={() => setShowMobileMenu(false)}>Masterclass</a>
              <a href="#about" className="text-gray-700 hover:text-[#00c4ea] transition font-medium" onClick={() => setShowMobileMenu(false)}>À propos</a>
              <a href="#faq" className="text-gray-700 hover:text-[#00c4ea] transition font-medium" onClick={() => setShowMobileMenu(false)}>FAQ</a>
              <a href="mailto:contact@highlevelbuisness.com" className="text-gray-700 hover:text-[#00c4ea] transition font-medium">Contact</a>
            </div>
          </div>
        )}
      </nav>

      {/* Hero Section */}
      <section className="bg-gradient-to-br from-[#004c85] to-[#0087b2] text-white">
        <div className="flex flex-col md:flex-row" style={{ minHeight: "auto" }}>
          <div className="w-full md:w-2/3 py-8 md:py-12 flex items-center">
            <div className="container px-4 md:px-8 lg:px-12">
              <h1 className="text-3xl md:text-5xl font-bold mb-4 md:mb-6 leading-tight">
                Travailler dur est essentiel...<br />
                et parfois insuffisant.<br />
                Comprendre les règles change tout.
              </h1>
              <p className="text-sm md:text-base mb-6 md:mb-8 text-blue-100">
                Je rends accessibles les mécanismes que les entrepreneurs découvrent souvent trop tard : statut, rémunération, trésorerie, financement.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 sm:gap-6 pt-2">
                <a
                  href="#masterclass"
                  className="bg-[#379a00] hover:bg-[#5ac900] text-white px-8 py-3 rounded-lg font-semibold text-base md:text-lg text-center transition-colors duration-200 flex items-center justify-center"
                >
                  Découvrir les masterclass <ArrowRight className="ml-2 w-5 h-5" />
                </a>
                <a
                  href="tel:+33749028341"
                  className="bg-white hover:text-[#00c4ea] text-[#004c85] px-8 py-3 rounded-lg font-semibold text-base md:text-lg text-center transition-colors duration-200 flex items-center justify-center"
                >
                  Prendre un rendez-vous
                </a>
              </div>
            </div>
          </div>
          <div className="w-full md:w-1/3 hidden md:block" style={{ minHeight: "88vh" }}>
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
              className="bg-[#00c4ea] hover:bg-[#0087b2] text-white px-8 py-3 rounded-lg font-semibold whitespace-nowrap"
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
                <p>Aujourd'hui, je transmets des repères clairs sur la structure, la rémunération et le financement, avec une attention particulière portée au mindset, notamment pour les entrepreneurs afro-caribéens et les femmes.</p>
                
                {/* Encart avec bordure orange */}
                <div className="bg-blue-50 border-l-4 border-[#fc8200] p-6 rounded-r-lg mt-6">
                  <p className="text-gray-700 text-sm md:text-base italic">
                    Les conseils que je partage sont ceux que j'aurais aimé avoir plus tôt — parce qu'ils peuvent faire gagner des mois, parfois des années, et éviter des erreurs coûteuses.
                  </p>
                </div>
                
                {/* Bouton Prendre un rendez-vous */}
                <div className="mt-6">
                  <button className="bg-[#004c85] hover:bg-[#003a63] text-white px-6 py-3 rounded-lg font-semibold transition">
                    Prendre un rendez-vous
                  </button>
                </div>
              </div>
            </div>
            <div className="bg-[#00c4ea] text-white p-6 rounded-lg">
              <div className="space-y-4">
                <div>
                  <div className="text-3xl font-bold">2008</div>
                  <div className="text-sm opacity-90">Depuis le début</div>
                </div>
                <div>
                  <div className="text-3xl font-bold">30+</div>
                  <div className="text-sm opacity-90">Entrepreneurs conseillés</div>
                </div>
                <div>
                  <div className="text-3xl font-bold">3</div>
                  <div className="text-sm opacity-90">Masterclass par mois</div>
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
          <div className="max-w-3xl space-y-3 md:space-y-4 text-gray-700 text-sm md:text-base mb-8 md:mb-12">
            <p>Je propose un rendez-vous personnalisé de 45 minutes, destiné aux dirigeants qui souhaitent travailler une problématique précise, en lien direct avec leur situation actuelle.</p>
            
            <p>Ce temps permet d'aborder, de manière structurée et factuelle, des sujets tels que :</p>
            
            <ul className="list-disc list-inside space-y-2 ml-2">
              <li>le choix ou l'évolution de statut (EI, EURL, SAS, SASU),</li>
              <li>la structuration de la rémunération du dirigeant,</li>
              <li>les options de développement et de financement,</li>
              <li>certaines démarches administratives ou juridiques (Infogreffe, organisation de l'actionnariat),</li>
              <li>ou la lecture de décisions déjà envisagées, à la lumière des règles applicables.</li>
            </ul>
            
            <p>L'objectif est de transmettre des informations claires et exploitables, afin de faire apparaître des leviers souvent peu explicités et d'améliorer durablement la santé financière de l'entreprise et du dirigeant.</p>
          </div>
          
          <div className="mt-8 p-6 bg-blue-50 border-l-4 border-[#fc8200] rounded-r-lg">
            <p className="text-gray-700 text-sm md:text-base">
              <strong>À noter :</strong> Ce rendez-vous est un temps de clarté et d'orientation. Il éclaire votre situation, structure votre réflexion et met en lumière les prochaines étapes pertinentes.
            </p>
          </div>
        </div>
      </section>

      {/* Masterclass Section */}
      <section id="masterclass" className="py-12 md:py-20 bg-white">
        <div className="container px-4 md:px-0">
          <h2 className="text-3xl md:text-4xl font-bold mb-2 md:mb-4 text-[#004c85]">Masterclass à venir</h2>
          <p className="text-sm md:text-base text-gray-600 mb-8 md:mb-12 max-w-3xl">
            Des masterclass en visio, accessibles et concrètes, pour comprendre avant de décider. Chaque masterclass est indépendante et coûte 49 € HT.
          </p>
          
          {/* Masterclass 1 */}
          <div className="mb-8 bg-white rounded-lg overflow-hidden border border-gray-200">
            <div className="bg-gradient-to-r from-[#004c85] to-[#0087b2] text-white p-6 flex flex-col md:flex-row md:items-center md:justify-between">
              <div className="flex-1 mb-4 md:mb-0">
                <h3 className="text-xl md:text-2xl font-bold mb-2">Entrepreneur individuel, EURL ou SASU : comment choisir le statut qui sert vraiment votre rémunération et votre trésorerie ?</h3>
                <div className="flex items-center gap-2 text-blue-100 text-sm md:text-base">
                  <span>📅</span>
                  <span>vendredi 9 janvier 2026 · 10h00 (Heure de Martinique)</span>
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
              <button className="bg-[#00c4ea] hover:bg-[#0087b2] text-white px-6 py-3 rounded-lg font-semibold transition mt-4">
                S'inscrire et payer
              </button>
            </div>
          </div>

          {/* Masterclass 2 */}
          <div className="mb-8 bg-white rounded-lg overflow-hidden border border-gray-200">
            <div className="bg-gradient-to-r from-[#004c85] to-[#0087b2] text-white p-6 flex flex-col md:flex-row md:items-center md:justify-between">
              <div className="flex-1 mb-4 md:mb-0">
                <h3 className="text-xl md:text-2xl font-bold mb-2">Optimiser sa rémunération et préparer l'avenir avec une holding</h3>
                <div className="flex items-center gap-2 text-blue-100 text-sm md:text-base">
                  <span>📅</span>
                  <span>vendredi 23 janvier 2026 · 10h00 (Heure de Martinique)</span>
                </div>
              </div>
              <div className="text-right">
                <div className="text-4xl md:text-5xl font-bold">49.00€</div>
                <div className="text-sm text-blue-100">HT</div>
              </div>
            </div>
            <div className="p-6 space-y-4 text-gray-700 text-sm md:text-base">
              <p>Beaucoup d'entrepreneurs pensent d'abord « chiffre d'affaires ».</p>
              <p>Peu pensent architecture.</p>
              <p>Cette masterclass montre comment une holding peut devenir un levier puissant pour structurer sa rémunération, protéger ce que vous construisez et préparer la suite — avant même de vous sentir « assez grand ».</p>
              <p className="font-semibold">Au programme :</p>
              <ul className="list-disc list-inside space-y-2 ml-2">
                <li>À quoi sert vraiment une holding (et à quoi elle ne sert pas)</li>
                <li>Comment organiser la circulation de l'argent entre vos structures</li>
                <li>Arbitrer entre rémunération immédiate et stratégie long terme</li>
                <li>Anticiper la transmission et la succession sans improvisation</li>
                <li>Cas pratiques pour comprendre les logiques, pas juste les schémas</li>
              </ul>
              <p className="font-semibold">Une masterclass pour comprendre les statuts, leurs impacts réels sur votre rémunération et votre trésorerie, et éviter les choix par défaut.</p>
              <button className="bg-[#00c4ea] hover:bg-[#0087b2] text-white px-6 py-3 rounded-lg font-semibold transition mt-4">
                S'inscrire et payer
              </button>
            </div>
          </div>
        </div>
      </section>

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

      {/* Resources Section */}
      <section className="py-12 md:py-20 bg-[#379a00]">
        <div className="container px-4 md:px-0">
          <div className="grid md:grid-cols-2 gap-8 md:gap-12 items-center">
            {/* Left Column - Text Content */}
            <div className="text-white">
              <h2 className="text-3xl md:text-4xl font-bold mb-4 md:mb-6">Ressources pour élargir le champ des décisions</h2>
              <div className="space-y-4 text-sm md:text-base">
                <p>
                  Ces ressources ont un objectif simple : vous aider à prendre de meilleures décisions, plus tôt.
                </p>
                <p>
                  Statuts juridiques, subventions, financement privé, fonds d'investissement... Derrière chacun de ces sujets, il existe des règles du jeu rarement expliquées clairement, et pourtant déterminantes.
                </p>
                <p>
                  Ces ebooks ont été conçus pour rendre ces mécanismes lisibles, poser les bases, comparer les options possibles et questionner les choix dits « évidents ».
                </p>
                <p>
                  Ils permettent de mieux comprendre avant d'agir, d'élargir le champ des possibles, et d'éviter d'avancer à l'aveugle ou par simple habitude.
                </p>
                <p>
                  D'autres ressources viendront enrichir cette bibliothèque, avec la même intention :
                </p>
                <p className="font-semibold">
                  apporter de la clarté pour décider avec plus de discernement.
                </p>
              </div>
            </div>
            
            {/* Right Column - Card */}
            <div className="bg-white rounded-lg p-6 md:p-8 shadow-lg">
              <h3 className="text-xl md:text-2xl font-bold text-[#004c85] mb-4">D'entrepreneur individuel à EARL ou SASU ?</h3>
              <p className="text-gray-700 text-sm md:text-base mb-4">
                Le statut que vous choisissez détermine bien plus que vos impôts. Il conditionne votre rémunération, votre trésorerie... et votre marge de manœuvre.
              </p>
              <p className="text-gray-700 text-sm md:text-base mb-6">
                Ce guide a été conçu pour les entrepreneur-e-s en entreprise individuelle, EURL ou SARL qui veulent comprendre avant de décider, et arrêter de subir un statut choisi par défaut.
              </p>
              <button className="text-[#004c85] font-semibold text-sm md:text-base mb-6 hover:text-[#379a00] transition flex items-center gap-2">
                Lire la suite
                <span>▼</span>
              </button>
              <a
                href="#"
                className="inline-flex items-center justify-center gap-2 bg-[#004c85] hover:bg-[#003a62] text-white px-6 py-3 rounded-lg font-semibold transition-colors w-full"
              >
                <BookOpen className="w-4 h-4" /> Télécharger l'ebook
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-12 md:py-20 bg-gradient-to-r from-[#004c85] to-[#0087b2] text-white">
        <div className="container max-w-3xl px-4 md:px-0 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-4 md:mb-6">Comprendre les règles change la qualité des décisions</h2>
          <p className="text-sm md:text-base mb-8 md:mb-12 opacity-90">
            La structure de votre entreprise influence directement votre rémunération, votre trésorerie et vos marges de décision. Je vous propose un échange structuré et sans jargon pour poser les bases, clarifier vos options et identifier les prochaines étapes pertinentes.
          </p>
          <a
            href="tel:+33749028341"
            className="inline-block bg-[#004c85] hover:bg-[#003a62] text-white font-bold px-8 py-4 md:py-5 rounded-full text-base md:text-lg transition-colors"
          >
            Prendre un rendez-vous
          </a>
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
      <footer className="bg-[#004c85] text-white py-16 md:py-20">
        <div className="container px-4 md:px-0">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-16 md:gap-32 mb-12">
            {/* Logo and Tagline - Centered */}
            <div className="flex flex-col items-center md:col-span-1">
              <img src="/logo-colored.png" alt="High Level Business" className="h-28 md:h-32 w-auto mb-4" />
              <p className="text-xs md:text-sm italic text-blue-100 text-center leading-relaxed">
                Prendre le temps d'optimiser son<br />business peut changer une trajectoire
              </p>
            </div>

            {/* Contact Column */}
            <div className="text-center md:text-left md:col-span-1">
              <h3 className="font-semibold mb-6 text-white text-base">Contact</h3>
              <ul className="space-y-3 text-sm text-blue-100">
                <li><a href="mailto:contact@highlevelbuisness.com" className="hover:text-[#00c4ea] transition">Envoyer un message</a></li>
                <li><a href="#" className="hover:text-[#00c4ea] transition">Prendre rendez-vous</a></li>
                <li><a href="tel:+33749028341" className="hover:text-[#00c4ea] transition">Tel. : +33 7 49 02 83 41</a></li>
              </ul>
              <div className="flex gap-5 mt-6 text-lg justify-center md:justify-start">
                <a href="#" className="hover:text-[#00c4ea] transition">in</a>
                <a href="#" className="hover:text-[#00c4ea] transition">ig</a>
              </div>
            </div>

            {/* Navigation Column */}
            <div className="text-center md:text-left md:col-span-1">
              <h3 className="font-semibold mb-6 text-white text-base">Navigation</h3>
              <ul className="space-y-3 text-sm text-blue-100">
                <li><a href="#services" className="hover:text-[#00c4ea] transition">Services</a></li>
                <li><a href="#masterclass" className="hover:text-[#00c4ea] transition">Masterclass</a></li>
                <li><a href="#faq" className="hover:text-[#00c4ea] transition">FAQ</a></li>
              </ul>
            </div>

            {/* Newsletter Column */}
            <div className="text-center md:text-left md:col-span-1">
              <div className="flex items-center gap-2 mb-6 justify-center md:justify-start">
                <span className="text-lg">✉️</span>
                <h3 className="font-semibold text-white text-base">Newsletter</h3>
              </div>
              <p className="text-xs md:text-sm italic text-blue-100 mb-5 leading-relaxed">
                Recevez nos conseils et actualites<br />directement dans votre boite mail
              </p>
              <div className="flex gap-2 justify-center md:justify-start">
                <input
                  type="email"
                  placeholder="Votre email"
                  className="px-4 py-2 rounded bg-white text-[#004c85] text-sm flex-1 md:flex-none placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#00c4ea]"
                />
                <button className="bg-[#00c4ea] hover:bg-[#0087b2] text-[#004c85] px-5 py-2 rounded font-semibold text-sm transition-colors whitespace-nowrap">
                  S'inscrire
                </button>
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

    </div>
  );
}
