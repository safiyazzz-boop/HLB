import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowRight, ChevronDown } from 'lucide-react';

export default function Home() {
  const [expandedFaq, setExpandedFaq] = useState<number | null>(null);
  const [showContactModal, setShowContactModal] = useState(false);
  const [showMobileMenu, setShowMobileMenu] = useState(false);
  const [contactForm, setContactForm] = useState({ fullName: "", phone: "", email: "", message: "" });
  const [contactSubmitted, setContactSubmitted] = useState(false);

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

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (contactForm.fullName.trim() && contactForm.email.trim() && contactForm.message.trim()) {
      try {
        console.log("Message envoyé:", contactForm);
        setContactSubmitted(true);
        setContactForm({ fullName: "", phone: "", email: "", message: "" });
        setTimeout(() => {
          setContactSubmitted(false);
          setShowContactModal(false);
        }, 2000);
      } catch (error) {
        console.error("Contact error:", error);
      }
    }
  };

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
            <button onClick={() => setShowContactModal(true)} className="px-3 py-2 bg-[#004c85] text-white font-semibold rounded-lg hover:bg-[#003a63] transition text-sm cursor-pointer">+33 7 49 02 83 41</button>
            <button onClick={() => setShowMobileMenu(!showMobileMenu)} className="text-gray-700 text-2xl">☰</button>
          </div>
          {/* Desktop menu */}
          <div className="hidden md:flex gap-8 items-center">
            <a href="#services" className="text-gray-700 hover:text-[#00c4ea] transition text-base font-medium">Approche</a>
            <a href="#masterclass" className="text-gray-700 hover:text-[#00c4ea] transition text-base font-medium">Masterclass</a>
            <a href="#about" className="text-gray-700 hover:text-[#00c4ea] transition text-base font-medium">À propos</a>
            <a href="#faq" className="text-gray-700 hover:text-[#00c4ea] transition text-base font-medium">FAQ</a>
            <button onClick={() => setShowContactModal(true)} className="text-gray-700 hover:text-[#00c4ea] transition text-base font-medium cursor-pointer">Contact</button>
            <button onClick={() => setShowContactModal(true)} className="px-4 py-2 bg-[#004c85] text-white font-semibold rounded-lg hover:bg-[#003a63] transition text-base cursor-pointer">+33 7 49 02 83 41</button>
          </div>
        </div>
        {showMobileMenu && (
          <div className="md:hidden bg-white border-t border-gray-200 py-4 px-4">
            <div className="flex flex-col gap-4">
              <a href="#services" className="text-gray-700 hover:text-[#00c4ea] transition font-medium" onClick={() => setShowMobileMenu(false)}>Approche</a>
              <a href="#masterclass" className="text-gray-700 hover:text-[#00c4ea] transition font-medium" onClick={() => setShowMobileMenu(false)}>Masterclass</a>
              <a href="#about" className="text-gray-700 hover:text-[#00c4ea] transition font-medium" onClick={() => setShowMobileMenu(false)}>À propos</a>
              <a href="#faq" className="text-gray-700 hover:text-[#00c4ea] transition font-medium" onClick={() => setShowMobileMenu(false)}>FAQ</a>
              <button onClick={() => { setShowContactModal(true); setShowMobileMenu(false); }} className="text-gray-700 hover:text-[#00c4ea] transition font-medium cursor-pointer text-left">Contact</button>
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
                <button
                  onClick={() => setShowContactModal(true)}
                  className="bg-white hover:text-[#00c4ea] text-[#004c85] px-8 py-3 rounded-lg font-semibold text-base md:text-lg text-center transition-colors duration-200 flex items-center justify-center"
                >
                  Prendre un rendez-vous
                </button>
              </div>
            </div>
          </div>
          <div className="w-full md:w-1/3 hidden md:block" style={{ minHeight: "88vh" }}>
            <img src="/hero-entrepreneur.jpg" alt="Femme entrepreneur au bureau" className="w-full h-full object-cover" />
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
                required
              />
            </div>
            <Button
              type="submit"
              className="bg-[#00c4ea] hover:bg-[#0087b2] text-white px-8 py-3 rounded-lg font-semibold whitespace-nowrap"
            >
              S'inscrire
            </Button>
          </form>
        </div>
      </section>

      {/* About Section */}
      <section className="py-12 md:py-20 bg-white" id="about">
        <div className="container px-4 md:px-0">
          <h2 className="text-2xl md:text-4xl font-bold mb-6 md:mb-8">Qui suis-je ?</h2>
          <div className="grid md:grid-cols-2 gap-8">
            <div>
              <p className="text-gray-700 mb-4 leading-relaxed">
                Samantha PIERRE-LEANDRE, consultante en optimisation fiscale et structuration d'entreprise.
              </p>
              <p className="text-gray-700 mb-4 leading-relaxed">
                Après un Executive MBA et plusieurs années d'expérience dans le conseil en finance d'entreprise, j'ai décidé de rendre accessibles les mécanismes que les entrepreneurs découvrent souvent trop tard.
              </p>
              <p className="text-gray-700 leading-relaxed">
                Aujourd'hui, je transmets l'essentiel de ces apprentissages pour aider les entrepreneur·e·s — notamment aux Antilles-Guyane — à structurer leur entreprise, leur rémunération et leurs options de développement, avec une meilleure compréhension des règles en jeu.
              </p>
            </div>
            <div className="bg-[#e8f4f8] p-6 rounded-lg">
              <p className="text-gray-800 font-semibold mb-4">
                Des conseils qui peuvent faire gagner des mois, parfois des années, et changer durablement une trajectoire entrepreneuriale.
              </p>
              <Button
                onClick={() => setShowContactModal(true)}
                className="w-full bg-[#004c85] hover:bg-[#003a63] text-white"
              >
                Prendre un rendez-vous
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Masterclass Section */}
      <section className="py-12 md:py-20 bg-gray-50" id="masterclass">
        <div className="container px-4 md:px-0">
          <h2 className="text-2xl md:text-4xl font-bold mb-2 md:mb-4">Masterclass à venir</h2>
          <p className="text-gray-600 mb-8 md:mb-12">Trois sessions pour comprendre les mécanismes clés de la structuration d'entreprise</p>
          
          <div className="grid md:grid-cols-3 gap-6">
            {[
              {
                title: "Entrepreneur individuel, EURL ou SASU : comment choisir le statut qui sert vraiment votre rémunération et votre trésorerie ?",
                date: "dimanche 11 janvier 2026 | 10h00 (UTC-4, Heure de Martinique)",
                price: "49,00€ HT"
              },
              {
                title: "Optimiser sa rémunération et préparer l'avenir avec une holding",
                date: "dimanche 18 janvier 2026 | 10h00 (UTC-4, Heure de Martinique)",
                price: "49,00€ HT"
              },
              {
                title: "Comprendre les levées de fonds pour élargir vos options de financement",
                date: "dimanche 25 janvier 2026 | 10h00 (UTC-4, Heure de Martinique)",
                price: "49,00€ HT"
              }
            ].map((mc, idx) => (
              <Card key={idx} className="flex flex-col">
                <CardHeader>
                  <CardTitle className="text-lg">{mc.title}</CardTitle>
                </CardHeader>
                <CardContent className="flex-1 flex flex-col justify-between">
                  <div>
                    <p className="text-sm text-gray-600 mb-2">{mc.date}</p>
                    <p className="text-lg font-bold text-[#00c4ea] mb-4">{mc.price}</p>
                  </div>
                  <Button className="w-full bg-[#00c4ea] hover:bg-[#0087b2] text-white">
                    S'inscrire et payer
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Resources Section */}
      <section className="py-12 md:py-20 bg-white">
        <div className="container px-4 md:px-0">
          <h2 className="text-2xl md:text-4xl font-bold mb-6 md:mb-8">Ressources pour élargir le champ des décisions</h2>
          <p className="text-gray-700 mb-8 leading-relaxed">
            Ces ressources rassemblent des règles et des repères rarement formalisés, mais déterminants dans la structuration et le développement d'une entreprise.
          </p>
          
          <Card className="bg-[#e8f4f8] border-[#00c4ea]">
            <CardHeader>
              <CardTitle>D'entrepreneur individuel à EARL ou SASU ?</CardTitle>
              <CardDescription>Un guide pour comprendre les statuts juridiques et leurs impacts</CardDescription>
            </CardHeader>
            <CardContent>
              <Button className="bg-[#379a00] hover:bg-[#5ac900] text-white">
                Télécharger l'ebook
              </Button>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-12 md:py-20 bg-gray-50" id="faq">
        <div className="container px-4 md:px-0">
          <h2 className="text-2xl md:text-4xl font-bold mb-8 md:mb-12">Questions Fréquentes</h2>
          
          <div className="space-y-4">
            {faqItems.map((item, idx) => (
              <div key={idx} className="border border-gray-200 rounded-lg overflow-hidden">
                <button
                  onClick={() => setExpandedFaq(expandedFaq === idx ? null : idx)}
                  className="w-full px-6 py-4 flex items-center justify-between bg-white hover:bg-gray-50 transition"
                >
                  <h3 className="font-semibold text-gray-800 text-left">{item.question}</h3>
                  <ChevronDown className={`w-5 h-5 text-gray-600 transition-transform ${expandedFaq === idx ? 'rotate-180' : ''}`} />
                </button>
                {expandedFaq === idx && (
                  <div className="px-6 py-4 bg-gray-50 border-t border-gray-200">
                    <p className="text-gray-700 leading-relaxed whitespace-pre-line">{item.answer}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-12 md:py-20 bg-gradient-to-br from-[#004c85] to-[#0087b2] text-white">
        <div className="container px-4 md:px-0 text-center">
          <h2 className="text-2xl md:text-4xl font-bold mb-4 md:mb-6">Comprendre les règles change la qualité des décisions</h2>
          <p className="text-blue-100 mb-8 md:mb-12 max-w-2xl mx-auto">
            La structure de votre entreprise influence directement votre rémunération, votre trésorerie et vos marges de décision.
          </p>
          <Button
            onClick={() => setShowContactModal(true)}
            className="bg-[#379a00] hover:bg-[#5ac900] text-white px-8 py-3 text-lg"
          >
            Prendre un rendez-vous
          </Button>
        </div>
      </section>

      {/* Contact Modal */}
      {showContactModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="w-full max-w-lg bg-white rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
            <div className="bg-[#004c85] px-8 py-5 flex items-center justify-between flex-shrink-0">
              <h2 className="text-white text-2xl font-bold">Envoyer un message</h2>
              <button
                onClick={() => setShowContactModal(false)}
                className="text-white hover:text-gray-200 transition-colors"
                aria-label="Fermer"
              >
                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            
            <div className="flex-1 overflow-y-auto">
              <div className="px-8 py-6">
                {contactSubmitted ? (
                  <div className="text-center py-8">
                    <p className="text-green-600 font-semibold mb-2">Merci pour votre message !</p>
                    <p className="text-gray-600 text-sm">Nous vous recontacterons très bientôt.</p>
                  </div>
                ) : (
                  <form onSubmit={handleContactSubmit} className="space-y-5">
                    <div>
                      <label className="block text-sm font-semibold text-gray-800 mb-2">Nom complet *</label>
                      <input
                        type="text"
                        value={contactForm.fullName}
                        onChange={(e) => setContactForm({ ...contactForm, fullName: e.target.value })}
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#00c4ea]"
                        placeholder="Votre nom"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-800 mb-2">Téléphone</label>
                      <input
                        type="tel"
                        value={contactForm.phone}
                        onChange={(e) => setContactForm({ ...contactForm, phone: e.target.value })}
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#00c4ea]"
                        placeholder="Votre téléphone"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-800 mb-2">Email *</label>
                      <input
                        type="email"
                        value={contactForm.email}
                        onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#00c4ea]"
                        placeholder="Votre email"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-800 mb-2">Message *</label>
                      <textarea
                        value={contactForm.message}
                        onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#00c4ea] resize-none"
                        placeholder="Votre message"
                        rows={5}
                        required
                      />
                    </div>
                    <div className="flex gap-3 pt-2">
                      <Button
                        type="submit"
                        className="flex-1 bg-[#00c4ea] hover:bg-[#0087b2] text-white font-semibold py-3"
                      >
                        Envoyer
                      </Button>
                      <Button
                        type="button"
                        onClick={() => setShowContactModal(false)}
                        className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-800 font-semibold py-3"
                      >
                        Fermer
                      </Button>
                    </div>
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
