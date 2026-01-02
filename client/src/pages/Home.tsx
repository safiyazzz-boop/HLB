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
                <p className="italic text-[#004c85] font-semibold">Les conseils que je partage sont ceux que j'aurais aimé avoir plus tôt — parce qu'ils peuvent faire gagner des mois, parfois des années, et éviter des erreurs coûteuses.</p>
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
          <p className="text-sm md:text-base text-gray-600 mb-8 md:mb-12 max-w-3xl">
            Pendant 45 minutes, nous explorons votre contexte, vos enjeux et les leviers prioritaires pour votre entreprise.
          </p>
          <div className="grid md:grid-cols-2 gap-8">
            <Card>
              <CardHeader>
                <CardTitle className="text-[#004c85]">Optimisation Fiscale & Successorale</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-700 text-sm md:text-base">Comprendre comment votre statut fiscal influence votre rémunération, vos charges et votre capacité à épargner. Identifier les leviers d'optimisation adaptés à votre situation.</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle className="text-[#004c85]">Éducation au Financement Privé</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-700 text-sm md:text-base">Découvrir les différentes sources de financement (levée de fonds, crowdfunding, prêts bancaires) et comprendre comment les utiliser stratégiquement pour votre croissance.</p>
              </CardContent>
            </Card>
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
      <section className="py-12 md:py-20 bg-white">
        <div className="container px-4 md:px-0">
          <h2 className="text-3xl md:text-4xl font-bold mb-2 md:mb-4 text-[#004c85]">Ressources pour élargir le champ des décisions</h2>
          <p className="text-sm md:text-base text-gray-600 mb-8 md:mb-12 max-w-3xl">
            Ces ressources sont là pour une raison simple : vous permettre de prendre de meilleures décisions, plus tôt.
          </p>
          <Card>
            <CardHeader className="bg-[#379a00] text-white">
              <CardTitle>D'entrepreneur individuel à EARL ou SASU ?</CardTitle>
            </CardHeader>
            <CardContent className="pt-6">
              <p className="text-gray-700 text-sm md:text-base mb-4">
                Un guide complet pour comprendre les différents statuts juridiques et leurs implications fiscales.
              </p>
              <a
                href="#"
                className="inline-flex items-center gap-2 bg-[#379a00] hover:bg-[#5ac900] text-white px-6 py-2 rounded-lg font-semibold transition-colors"
              >
                <BookOpen className="w-4 h-4" /> Télécharger l'ebook
              </a>
            </CardContent>
          </Card>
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
            className="inline-block bg-[#00c4ea] hover:bg-[#0087b2] text-[#004c85] font-bold px-8 py-6 rounded-lg text-lg transition-colors"
          >
            Prendre un rendez-vous
          </a>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[#004c85] text-white py-12 md:py-16">
        <div className="container px-4 md:px-0">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 md:gap-12 mb-8">
            <div className="flex flex-col items-center md:items-start">
              <img src="/logo-colored.png" alt="High Level Business" className="h-20 md:h-24 w-auto mb-3" />
              <p className="text-xs md:text-sm text-blue-100 text-center md:text-left">
                Prendre le temps d'optimiser son business<br />peut changer toute une trajectoire.
              </p>
            </div>
            <div className="text-center md:text-left">
              <h3 className="font-semibold mb-4 text-white">Contact</h3>
              <ul className="space-y-2 text-sm text-blue-100">
                <li><a href="mailto:contact@highlevelbuisness.com" className="hover:text-[#00c4ea] transition">Envoyer un message</a></li>
                <li><a href="tel:+33749028341" className="hover:text-[#00c4ea] transition">+33 7 49 02 83 41</a></li>
              </ul>
            </div>
            <div className="text-center md:text-left">
              <h3 className="font-semibold mb-4 text-white">Navigation</h3>
              <ul className="space-y-2 text-sm text-blue-100">
                <li><a href="#services" className="hover:text-[#00c4ea] transition">Approche</a></li>
                <li><a href="#masterclass" className="hover:text-[#00c4ea] transition">Masterclass</a></li>
                <li><a href="#faq" className="hover:text-[#00c4ea] transition">FAQ</a></li>
              </ul>
            </div>
            <div className="text-center md:text-left">
              <h3 className="font-semibold mb-4 text-white">Newsletter</h3>
              <p className="text-xs md:text-sm text-blue-100 mb-3">
                📧 Recevez nos conseils et<br />actualités directement dans votre<br />boîte mail
              </p>
            </div>
          </div>
          <div className="border-t border-blue-400 pt-8 text-center text-xs md:text-sm text-blue-100">
            <p>© 2025 High Level Business. Tous droits réservés.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
