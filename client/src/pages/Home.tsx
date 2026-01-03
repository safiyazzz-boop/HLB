import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BookOpen, ChevronDown } from "lucide-react";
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
            <div className="text-2xl font-bold text-[#004c85]">High Level Business</div>
          </div>
          {/* Mobile menu button */}
          <div className="md:hidden flex items-center gap-3">
            <button onClick={() => setShowMobileMenu(!showMobileMenu)} className="text-gray-700 text-2xl">☰</button>
          </div>
          {/* Desktop menu */}
          <div className="hidden md:flex gap-8 items-center">
            <span className="text-gray-700 text-base font-medium">Approche</span>
            <span className="text-gray-700 text-base font-medium">Masterclass</span>
            <span className="text-gray-700 text-base font-medium">À propos</span>
            <span className="text-gray-700 text-base font-medium">FAQ</span>
            <span className="text-gray-700 text-base font-medium">Contact</span>
          </div>
        </div>
        {showMobileMenu && (
          <div className="md:hidden bg-white border-t border-gray-200 py-4 px-4">
            <div className="flex flex-col gap-4">
              <span className="text-gray-700 font-medium">Approche</span>
              <span className="text-gray-700 font-medium">Masterclass</span>
              <span className="text-gray-700 font-medium">À propos</span>
              <span className="text-gray-700 font-medium">FAQ</span>
              <span className="text-gray-700 font-medium">Contact</span>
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
                <button className="bg-[#379a00] hover:bg-[#5ac900] text-white px-8 py-3 rounded-lg font-semibold text-base md:text-lg text-center transition-colors duration-200">
                  Découvrir les masterclass
                </button>
                <button className="bg-[#004c85] hover:bg-[#003a63] text-white px-8 py-2 rounded-md font-semibold text-base md:text-lg text-center transition-colors duration-200">
                  Prendre un rendez-vous
                </button>
              </div>
            </div>
          </div>
          <div className="w-full md:w-1/3 hidden md:block bg-gray-200" style={{ minHeight: "88vh" }}>
            <div className="w-full h-full flex items-center justify-center text-gray-400">
              [Image Hero]
            </div>
          </div>
        </div>
      </section>

      {/* Section Approche */}
      <section id="services" className="py-12 md:py-20">
        <div className="container px-4 md:px-0">
          <h2 className="text-3xl md:text-4xl font-bold text-[#004c85] mb-8">Un rendez-vous centré sur votre situation</h2>
          
          <div className="space-y-6 max-w-3xl">
            <p className="text-base md:text-lg text-gray-700">
              Vous avez créé une entreprise. Vous générez du chiffre d'affaires. Mais vous vous posez des questions : Quel statut ? Comment optimiser ma rémunération ? Comment structurer ma trésorerie ? Comment financer ma croissance ?
            </p>
            
            <p className="text-base md:text-lg text-gray-700">
              Ces questions méritent des réponses claires, adaptées à votre contexte, sans jargon inutile.
            </p>

            <div className="bg-blue-50 border-l-4 border-[#fc8200] p-6 rounded-r-lg my-8">
              <p className="text-gray-800">
                <strong>À noter :</strong> Ce rendez-vous est un temps de clarté et d'orientation. Il éclaire votre situation, structure votre réflexion et met en lumière les prochaines étapes pertinentes.
              </p>
            </div>

            <p className="text-base md:text-lg text-gray-700">
              L'objectif est de mettre en perspective votre situation actuelle, d'identifier les leviers d'optimisation réels, et de vous proposer un plan d'action cohérent.
            </p>
          </div>
        </div>
      </section>

      {/* Section Qui suis-je */}
      <section id="about" className="py-12 md:py-20 bg-gray-50">
        <div className="container px-4 md:px-0">
          <h2 className="text-3xl md:text-4xl font-bold text-[#004c85] mb-12">Qui suis-je ?</h2>
          
          <div className="grid md:grid-cols-3 gap-8">
            <div className="md:col-span-2 space-y-4">
              <p className="text-base md:text-lg text-gray-700">
                Je crois qu'une entreprise bien structurée peut devenir un levier de liberté, et non une source de pression.
              </p>

              <p className="text-base md:text-lg text-gray-700">
                Après 15 ans en finance d'entreprise, j'ai accompagné des centaines d'entrepreneurs. J'ai vu les mêmes erreurs se répéter, les mêmes opportunités se perdre, les mêmes frustrations surgir.
              </p>

              <p className="text-base md:text-lg text-gray-700">
                Aujourd'hui, je transmets l'essentiel de ces apprentissages pour aider les entrepreneur·e·s — notamment aux Antilles-Guyane — à structurer leur entreprise, leur rémunération et leurs options de développement, avec une meilleure compréhension des règles en jeu.
              </p>

              <div className="bg-blue-50 border-l-4 border-[#fc8200] p-6 rounded-r-lg mt-6">
                <p className="italic text-gray-800">
                  Des conseils qui peuvent faire gagner des mois, parfois des années, et changer durablement une trajectoire entrepreneuriale.
                </p>
              </div>
            </div>

            <div className="bg-[#00c4ea] text-white p-6 rounded-lg h-fit">
              <div className="text-center space-y-4">
                <div>
                  <div className="text-4xl font-bold">2008</div>
                  <p className="text-sm">Début du parcours</p>
                </div>
                <div>
                  <div className="text-4xl font-bold">30+</div>
                  <p className="text-sm">Années d'expérience</p>
                </div>
                <div>
                  <div className="text-4xl font-bold">3</div>
                  <p className="text-sm">Masterclass</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section Masterclass */}
      <section id="masterclass" className="py-12 md:py-20">
        <div className="container px-4 md:px-0">
          <h2 className="text-3xl md:text-4xl font-bold text-[#004c85] mb-4">Masterclass à venir</h2>
          <p className="text-gray-600 mb-12">Trois sessions pour comprendre les mécanismes clés de votre entreprise</p>

          <div className="grid md:grid-cols-2 gap-8">
            {/* Masterclass 1 */}
            <Card>
              <CardHeader className="bg-[#004c85] text-white">
                <CardTitle className="text-xl">D'entrepreneur individuel à EARL ou SASU</CardTitle>
                <p className="text-sm mt-2">11 janvier 2026 • 10h00-12h00</p>
                <p className="text-2xl font-bold mt-4">49€ HT</p>
              </CardHeader>
              <CardContent className="pt-6 space-y-4">
                <p className="text-gray-700">
                  Découvrez pourquoi la SASU (et la SAS) offrent une liberté de décision et d'optimisation largement supérieure aux statuts les plus courants.
                </p>
                <p className="text-gray-700 font-semibold">Au programme :</p>
                <ul className="list-disc list-inside space-y-2 text-gray-700">
                  <li>Comparaison des statuts : EI, EURL, SARL, SASU</li>
                  <li>Impact fiscal et social</li>
                  <li>Liberté de rémunération</li>
                  <li>Préparation à la croissance</li>
                </ul>
              </CardContent>
            </Card>

            {/* Masterclass 2 */}
            <Card>
              <CardHeader className="bg-[#004c85] text-white">
                <CardTitle className="text-xl">Optimiser sa rémunération et préparer l'avenir avec une holding</CardTitle>
                <p className="text-sm mt-2">18 janvier 2026 • 10h00-12h00</p>
                <p className="text-2xl font-bold mt-4">49€ HT</p>
              </CardHeader>
              <CardContent className="pt-6 space-y-4">
                <p className="text-gray-700">
                  Apprenez à structurer votre rémunération et à préparer votre croissance avec une holding.
                </p>
                <p className="text-gray-700 font-semibold">Au programme :</p>
                <ul className="list-disc list-inside space-y-2 text-gray-700">
                  <li>Stratégies de rémunération</li>
                  <li>Optimisation fiscale</li>
                  <li>Structure holding</li>
                  <li>Préparation à la transmission</li>
                </ul>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Section FAQ */}
      <section id="faq" className="py-12 md:py-20 bg-gray-50">
        <div className="container max-w-2xl px-4 md:px-0">
          <h2 className="text-3xl md:text-4xl font-bold text-[#004c85] mb-12 text-center">Questions fréquentes</h2>

          <div className="space-y-4">
            {faqItems.map((item, index) => (
              <div key={index} className="border border-gray-300 rounded-lg overflow-hidden">
                <button
                  onClick={() => setExpandedFaq(expandedFaq === index ? null : index)}
                  className="w-full p-4 flex items-center justify-between bg-white hover:bg-gray-50 transition"
                >
                  <span className="font-semibold text-[#004c85] text-left">{item.question}</span>
                  <ChevronDown
                    className={`w-5 h-5 text-[#004c85] transition-transform ${
                      expandedFaq === index ? "rotate-180" : ""
                    }`}
                  />
                </button>
                {expandedFaq === index && (
                  <div className="p-4 bg-gray-50 border-t border-gray-300">
                    <p className="text-gray-700 whitespace-pre-wrap">{item.answer}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Section Ressources */}
      <section className="py-12 md:py-20">
        <div className="container px-4 md:px-0">
          <h2 className="text-3xl md:text-4xl font-bold text-[#004c85] mb-12">Ressources pour élargir le champ des décisions</h2>

          <div className="max-w-3xl space-y-6">
            <p className="text-base md:text-lg text-gray-700">
              Ces ressources sont là pour une raison simple : vous permettre de prendre de meilleures décisions, plus tôt.
            </p>

            <p className="text-base md:text-lg text-gray-700">
              Statuts juridiques, subventions, financement privé, fonds d'investissement… Derrière chaque sujet, il y a des règles du jeu rarement expliquées clairement.
            </p>

            <p className="text-base md:text-lg text-gray-700">
              Ces ebooks posent les bases : pour comprendre, comparer, questionner — et ne plus avancer à l'aveugle ou par défaut.
            </p>

            <p className="text-base md:text-lg text-gray-700">
              D'autres ressources viendront enrichir cette bibliothèque, pour vous aider à élargir vos options et construire avec plus de lucidité.
            </p>

            <Card className="mt-8">
              <CardHeader>
                <CardTitle className="text-xl text-[#004c85]">Ebook : D'entrepreneur individuel à EARL ou SASU ?</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-gray-700">
                  Un guide complet pour comprendre les différents statuts et faire le bon choix pour votre entreprise.
                </p>
                <button className="bg-[#379a00] hover:bg-[#5ac900] text-white px-6 py-2 rounded-lg font-semibold">
                  Télécharger l'ebook
                </button>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Section CTA */}
      <section className="bg-gradient-to-r from-[#004c85] to-[#0087b2] text-white py-12 md:py-20">
        <div className="container max-w-2xl text-center px-4 md:px-0">
          <h2 className="text-3xl md:text-4xl font-bold mb-6">Comprendre les règles change la qualité des décisions</h2>
          <p className="text-lg md:text-xl mb-8">
            La structure de votre entreprise influence directement votre rémunération, votre trésorerie et vos marges de décision. Je vous propose un échange structuré et sans jargon pour poser les bases, clarifier vos options et identifier les prochaines étapes pertinentes.
          </p>
          <button className="bg-white hover:bg-gray-100 text-[#004c85] px-8 py-3 rounded-lg font-semibold">
            Prendre un rendez-vous
          </button>
        </div>
      </section>

      {/* Citation */}
      <section className="py-12 md:py-16 bg-white">
        <div className="container flex justify-center items-center gap-8 px-4 md:px-0">
          <div className="text-4xl md:text-5xl text-[#fc8200]">"</div>
          <p className="text-2xl md:text-3xl text-[#004c85] italic text-center">
            Ce que nous acceptons par habitude façonne nos limites.<br />
            Ce que nous comprenons élargit nos choix.
          </p>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[#004c85] text-white py-12 md:py-16">
        <div className="container grid md:grid-cols-4 gap-12 mb-12 px-4 md:px-0">
          {/* Logo Column */}
          <div className="flex flex-col items-center md:items-start">
            <div className="text-2xl font-bold mb-2">High Level Business</div>
            <p className="text-sm text-gray-300">Prendre le temps d'optimiser son business peut changer toute une trajectoire.</p>
          </div>

          {/* Contact Column */}
          <div>
            <h4 className="font-bold mb-4">Contact</h4>
            <ul className="space-y-2 text-sm">
              <li>contact@highlevel.business</li>
              <li>+33 7 49 02 83 41</li>
              <li>LinkedIn</li>
              <li>Instagram</li>
            </ul>
          </div>

          {/* Navigation Column */}
          <div>
            <h4 className="font-bold mb-4">Navigation</h4>
            <ul className="space-y-2 text-sm">
              <li>Approche</li>
              <li>Masterclass</li>
              <li>FAQ</li>
              <li>Politique de Confidentialité</li>
            </ul>
          </div>

          {/* Newsletter Column */}
          <div>
            <h4 className="font-bold mb-4">Newsletter</h4>
            <p className="text-sm mb-4">Recevez nos conseils et actualités directement dans votre boîte mail</p>
            <input 
              type="email" 
              placeholder="Votre email" 
              className="w-full px-4 py-2 rounded bg-white text-[#004c85] placeholder-gray-400"
              disabled
            />
          </div>
        </div>

        <div className="border-t border-gray-600 pt-8 text-center text-sm text-gray-300 px-4 md:px-0">
          <p>&copy; 2026 High Level Business. Tous droits réservés.</p>
        </div>
      </footer>
    </div>
  );
}
