import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowRight, BookOpen, Calendar, DollarSign, TrendingUp, ChevronDown } from "lucide-react";
import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import MasterclassModal from "@/components/MasterclassModal";
import AppointmentPaymentModal from "@/components/AppointmentPaymentModal";
import { trpc } from "@/lib/trpc";
import MasterclassPaymentModal from "@/components/MasterclassPaymentModal";
import Footer from "@/components/Footer";

export default function Home() {
  const [, setLocation] = useLocation();
  const [showAppointmentPaymentModal, setShowAppointmentPaymentModal] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [selectedMasterclass, setSelectedMasterclass] = useState<any>(null);
  const [expandedFaq, setExpandedFaq] = useState<number | null>(null);
  const [newsletterEmail, setNewsletterEmail] = useState("");
  const [newsletterSubmitted, setNewsletterSubmitted] = useState(false);
  const [showContactModal, setShowContactModal] = useState(false);
  const [contactForm, setContactForm] = useState({ fullName: "", phone: "", email: "", message: "" });
  const [contactSubmitted, setContactSubmitted] = useState(false);
  const [showEbookModal, setShowEbookModal] = useState(false);
  const [ebookEmail, setEbookEmail] = useState("");
  const [ebookSubmitted, setEbookSubmitted] = useState(false);
  const [expandedEbook, setExpandedEbook] = useState(false);

  const { data: masterclasses = [] } = trpc.masterclass.list.useQuery();

  const handleMasterclassClick = (masterclass: any) => {
    setSelectedMasterclass(masterclass);
    setShowPaymentModal(true);
  };

  const newsletterMutation = trpc.email.sendNewsletter.useMutation();

  const handleNewsletterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newsletterEmail.trim()) {
      try {
        await newsletterMutation.mutateAsync({ email: newsletterEmail });
        // Track newsletter signup in Google Analytics
        if ((window as any).gtag) {
          (window as any).gtag('event', 'newsletter_signup', {
            email_domain: newsletterEmail.split('@')[1],
          });
        }
        setNewsletterSubmitted(true);
        setNewsletterEmail("");
        setTimeout(() => setNewsletterSubmitted(false), 3000);
      } catch (error) {
        console.error("Newsletter error:", error);
        alert("Erreur lors de l'inscription. Veuillez réessayer.");
      }
    }
  };

  const contactMutation = trpc.email.sendContact.useMutation();
  const ebookMutation = trpc.email.sendEbook.useMutation();

  const handleEbookSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (ebookEmail.trim()) {
      try {
        await ebookMutation.mutateAsync({ email: ebookEmail });
        // Track ebook download in Google Analytics
        if ((window as any).gtag) {
          (window as any).gtag('event', 'ebook_download', {
            email_domain: ebookEmail.split('@')[1],
            ebook_title: 'D\'entrepreneur individuel à EARL ou SASU',
          });
        }
        setEbookSubmitted(true);
        setEbookEmail("");
        setTimeout(() => {
          setEbookSubmitted(false);
          setShowEbookModal(false);
          setLocation("/ebook-thank-you");
        }, 2000);
      } catch (error) {
        console.error("Ebook error:", error);
        alert("Erreur lors de la demande d'ebook. Veuillez réessayer.");
      }
    }
  };

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (contactForm.fullName.trim() && contactForm.email.trim() && contactForm.message.trim()) {
      try {
        await contactMutation.mutateAsync(contactForm);
        setContactSubmitted(true);
        setContactForm({ fullName: "", phone: "", email: "", message: "" });
        setTimeout(() => {
          setContactSubmitted(false);
          setShowContactModal(false);
        }, 2000);
      } catch (error) {
        console.error("Contact error:", error);
        alert("Erreur lors de l'envoi du message. Veuillez réessayer.");
      }
    }
  };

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
      answer: "Les masterclass coûtent 49€ HT chacune. Vous pouvez vous inscrire directement en ligne avec paiement par carte bancaire via Stripe. Après le paiement, vous recevrez automatiquement par email le lien de connexion à la masterclass en visio (Teams).",
    },
    {
      question: "Puis-je assister à plusieurs masterclass ?",
      answer: "Absolument ! Vous pouvez vous inscrire à autant de masterclass que vous le souhaitez. Chacune aborde un sujet spécifique et peut être suivie indépendamment des autres.",
    },
    {
      question: "Puis-je imprimer l'ebook ?",
      answer: "Oui, vous pouvez imprimer l'ebook pour votre usage personnel. Toutefois, pour préserver la planète, nous vous encourageons à privilégier la lecture numérique lorsque cela est possible.",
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
            <a href="https://wa.me/33749028341" className="px-3 py-2 bg-[#004c85] text-white font-semibold rounded-lg hover:bg-[#003a63] transition text-sm">+33 7 49 02 83 41</a>
            <button className="text-gray-700 text-2xl">☰</button>
          </div>
          {/* Desktop menu */}
          <div className="hidden md:flex gap-8 items-center">
            <a href="#services" className="text-gray-700 hover:text-[#00c4ea] transition text-base font-medium">Services</a>
            <a href="#masterclass" className="text-gray-700 hover:text-[#00c4ea] transition text-base font-medium">Masterclass</a>
            <a href="#about" className="text-gray-700 hover:text-[#00c4ea] transition text-base font-medium">À propos</a>
            <a href="#faq" className="text-gray-700 hover:text-[#00c4ea] transition text-base font-medium">FAQ</a>
            <button onClick={() => setShowContactModal(true)} className="text-gray-700 hover:text-[#00c4ea] transition text-base font-medium cursor-pointer">Contact</button>
            <a href="https://wa.me/33749028341" className="px-4 py-2 bg-[#004c85] text-white font-semibold rounded-lg hover:bg-[#003a63] transition text-base">+33 7 49 02 83 41</a>
          </div>
        </div>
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
              <p className="text-base md:text-xl mb-6 md:mb-8 text-blue-100">
                Je rends accessibles les mécanismes que les entrepreneurs découvrent souvent trop tard : statut, rémunération, trésorerie, financement.
              </p>
              <div className="flex flex-col md:flex-row gap-3 md:gap-4">
                <Button
                  onClick={() => document.getElementById("masterclass")?.scrollIntoView({ behavior: "smooth" })}
                  className="bg-[#379a00] hover:bg-[#5ac900] text-white px-6 md:px-8 py-3 rounded-lg font-semibold text-base md:text-lg w-full md:w-auto text-center"
                >
                  Découvrir les masterclass <ArrowRight className="ml-2 w-5 h-5 hidden md:inline" />
                </Button>
                <Button
                  onClick={() => setShowAppointmentPaymentModal(true)}
                  className="bg-white text-[#004c85] hover:bg-gray-100 px-6 md:px-8 py-3 rounded-lg font-semibold text-base md:text-lg w-full md:w-auto text-center"
                >
                  Prendre rendez-vous
                </Button>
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
          <h2 className="text-2xl md:text-3xl font-bold mb-3 md:mb-4 text-center">Restez informé.e</h2>
          <p className="text-sm md:text-base text-blue-100 text-center mb-6 md:mb-8">
            Inscrivez-vous à notre newsletter pour recevoir nos conseils exclusifs sur l'optimisation fiscale et le financement d'entreprise.
          </p>
          <form onSubmit={handleNewsletterSubmit} className="flex flex-col md:flex-row gap-3">
            <div className="flex-1 bg-white rounded-lg">
              <input
                type="email"
                placeholder="Votre adresse email"
                value={newsletterEmail}
                onChange={(e) => setNewsletterEmail(e.target.value)}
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
          {newsletterSubmitted && (
            <p className="text-center text-blue-100 mt-4">Merci ! Verifiez votre email pour confirmer votre inscription.</p>
          )}
        </div>
      </section>

      {/* À propos Section */}
      <section id="about" className="py-12 md:py-20 bg-white">
        <div className="container px-4 md:px-0">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-12 items-start">
            <div className="md:col-span-2">
              <h2 className="text-3xl md:text-4xl font-bold mb-4 md:mb-6 text-[#004c85]">Qui suis-je ?</h2>
              <div className="space-y-3 md:space-y-4 text-gray-700 text-sm md:text-base">
                <p className="italic text-[#004c85] font-semibold">
                  <strong>Je crois qu'une entreprise bien structurée peut devenir un levier de liberté, et non une source de pression.</strong>
                </p>
                <p>
                  Je suis Samantha Pierre-Léandre, entrepreneure depuis 2008. Mon parcours s'est construit dans l'action, avec ses élans, ses ajustements et ses remises en question.
                </p>
                <p>
                  J'ai accompagné des entrepreneurs très différents — par leurs secteurs, leurs parcours et leurs ambitions — ce qui m'a appris une chose essentielle : la réussite ne dépend pas uniquement des chiffres, mais aussi de la posture et des décisions prises au bon moment.
                </p>
                <p>
                  J'ai exploré les subventions, le financement privé et les levées de fonds, et complété cette expérience par des formations de haut niveau (Founder Institute, VC Lab, Executive MBA).
                </p>
                <p>
                  Aujourd'hui, je transmets l'essentiel de ces apprentissages pour aider les entrepreneur·e·s — notamment aux Antilles-Guyane — à faire des choix plus clairs dès le départ, à structurer leur rémunération et leur trésorerie, et à accéder à une éducation business encore peu diffusée localement.
                </p>
                <div className="border-l-4 border-[#fc8200] bg-blue-50 p-6 rounded-r-lg mt-6">
                  <p className="font-semibold text-gray-800 italic">
                    « Des conseils qui peuvent faire gagner des mois, parfois des années, et changer durablement une trajectoire entrepreneuriale. »
                  </p>
                </div>
              </div>
              <Button
                onClick={() => setShowAppointmentPaymentModal(true)}
                className="bg-[#004c85] hover:bg-[#0087b2] text-white px-6 py-2 rounded-lg font-semibold mt-8"
              >
                Prendre rendez-vous
              </Button>
            </div>
            <div className="bg-gradient-to-br from-[#00c4ea] to-[#0087b2] rounded-2xl p-6 md:p-8 text-white h-fit md:col-span-1">
              <div className="space-y-4 md:space-y-6">
                <div>
                  <div className="text-3xl md:text-4xl font-bold mb-2">2008</div>
                  <p className="text-sm md:text-base text-blue-100">Début de mon aventure entrepreneuriale</p>
                </div>
                <div>
                  <div className="text-3xl md:text-4xl font-bold mb-2">30+</div>
                  <p className="text-sm md:text-base text-blue-100">Entreprises accompagnées</p>
                </div>
                <div>
                  <div className="text-3xl md:text-4xl font-bold mb-2">3</div>
                  <p className="text-sm md:text-base text-blue-100">Certifications majeures (Founder Institute, VC Lab, Executive MBA)</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section id="services" className="py-12 md:py-20 bg-gray-50">
        <div className="container px-4 md:px-0">
          <h2 className="text-3xl md:text-4xl font-bold text-[#004c85] mb-8 md:mb-12">Mes Services</h2>
          
          {/* Main Service Description */}
          <div className="space-y-6 mb-12">
            <p className="text-base md:text-lg text-gray-700 leading-relaxed">
              Un échange structuré de 20 minutes pour prendre de la hauteur sur votre situation, clarifier les enjeux clés de votre entreprise et identifier les leviers prioritaires : statut, rémunération, trésorerie, financement.
            </p>
            
            <p className="text-base md:text-lg text-gray-700 leading-relaxed">
              Ce rendez-vous vise à apporter de la clarté et de la lisibilité sur vos options, afin de déterminer les prochaines étapes pertinentes en fonction de vos objectifs.
            </p>
            
            {/* À Noter Box */}
            <div className="border-l-4 border-[#fc8200] bg-blue-50 p-6 rounded-r-lg">
              <p className="text-gray-800 font-semibold mb-2">À NOTER :</p>
              <p className="text-gray-700">
                Ce temps d'échange n'est pas un accompagnement. Il s'agit d'un moment d'orientation et de compréhension, pour décider avec plus de discernement.
              </p>
            </div>
          </div>
          
          {/* CTA Button */}
          <div className="flex justify-center">
            <Button
              onClick={() => setShowAppointmentPaymentModal(true)}
              className="bg-[#004c85] hover:bg-[#0087b2] text-white px-8 py-3 rounded-lg font-semibold text-lg"
            >
              Prendre rendez-vous exploratoire
            </Button>
          </div>
        </div>
      </section>

      {/* Masterclass Section */}
      <section className="py-12 md:py-20 bg-white">
        <div className="container px-4 md:px-0">
          <h2 className="text-3xl md:text-4xl font-bold text-[#004c85] mb-2 md:mb-4">Masterclass à venir</h2>
          <p className="text-sm md:text-base text-gray-600 mb-8 md:mb-12">Des masterclass en visio, accessibles et concrètes, pour comprendre avant de décider.<br />Chaque masterclass est indépendante et coûte 49 € HT.</p>
        </div>
        <div className="container px-4 md:px-0">

          <div className="grid grid-cols-1 gap-6 md:gap-8">
            {masterclasses.map((masterclass: any) => (
              <Card key={masterclass.id} className="border-0 shadow-lg hover:shadow-xl transition overflow-hidden">
                <CardHeader className="bg-gradient-to-r from-[#004c85] to-[#0087b2] text-white py-6">
                  <div className="flex justify-between items-start gap-8">
                    <div className="flex-1">
                      <CardTitle className="text-2xl text-white mb-2">{masterclass.title}</CardTitle>
                      <div className="flex items-center gap-4 text-blue-100 text-sm">
                        <div className="flex items-center gap-2">
                          <Calendar className="w-4 h-4" />
                          <span>{new Date(masterclass.date).toLocaleDateString("fr-FR", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}</span>
                        </div>
                        <div>
                          {masterclass.timeHour}h{masterclass.timeMinute} (Heure de Martinique)
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-4xl font-bold">{(masterclass.price / 100).toFixed(2)}€</div>
                      <div className="text-blue-100 text-sm">HT</div>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="pt-6">
                  <p className="text-gray-700 whitespace-pre-line mb-6">{masterclass.description}</p>
                  <Button
                    onClick={() => handleMasterclassClick(masterclass)}
                    className="bg-[#00c4ea] hover:bg-[#0087b2] text-white px-8 py-2 rounded-lg font-semibold"
                  >
                    S'inscrire et payer
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section id="faq" className="py-12 md:py-20">
        <div className="container max-w-3xl px-4 md:px-0">
          <h2 className="text-3xl md:text-4xl font-bold mb-8 md:mb-12 text-[#004c85]">Questions Fréquentes</h2>

          <div className="space-y-3 md:space-y-4">
            {faqItems.map((item, index) => (
              <div key={index} className="border border-gray-200 rounded-lg overflow-hidden">
                <button
                  onClick={() => setExpandedFaq(expandedFaq === index ? null : index)}
                  className="w-full px-6 py-4 flex items-center justify-between bg-gray-50 hover:bg-gray-100 transition"
                >
                  <h3 className="font-semibold text-gray-900 text-left">{item.question}</h3>
                  <ChevronDown
                    className={`w-5 h-5 text-gray-600 transition-transform ${expandedFaq === index ? "rotate-180" : ""}`}
                  />
                </button>
                {expandedFaq === index && (
                  <div className="px-6 py-4 bg-white border-t border-gray-200">
                    <p className="text-gray-700">{item.answer}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section id="faq" className="py-12 md:py-20 bg-white">
        <div className="container px-4 md:px-0">
          <h2 className="text-3xl md:text-4xl font-bold text-[#004c85] mb-2 md:mb-4">Questions Fréquentes</h2>
          <p className="text-sm md:text-base text-gray-600 mb-8 md:mb-12">Trouvez les réponses aux questions les plus courantes sur mes services et mes masterclass.</p>
          
          <div className="space-y-4 max-w-3xl">
            {/* FAQ Item 1 */}
            <div className="border border-gray-200 rounded-lg overflow-hidden">
              <button
                onClick={() => setExpandedFaq(expandedFaq === 0 ? null : 0)}
                className="w-full px-6 py-4 flex items-center justify-between bg-gray-50 hover:bg-gray-100 transition"
              >
                <span className="font-semibold text-[#004c85] text-left">Qui suis-je et quelle est mon expérience ?</span>
                <ChevronDown className={`w-5 h-5 text-[#004c85] transition-transform flex-shrink-0 ${expandedFaq === 0 ? 'rotate-180' : ''}`} />
              </button>
              {expandedFaq === 0 && (
                <div className="px-6 py-4 bg-white border-t border-gray-200 text-gray-700 space-y-3">
                  <p>Je suis entrepreneure depuis 2008 et mon parcours s'est construit dans des contextes très variés, auprès d'entrepreneurs aux profils, secteurs et niveaux de maturité très différents.</p>
                  <p>J'ai traversé des phases de croissance comme de remise en question, qui m'ont appris une chose essentielle : les premières décisions font gagner — ou perdre — beaucoup de temps.</p>
                  <p>Aujourd'hui, je transmets des repères clairs sur la structure, la rémunération et le financement, avec une attention particulière portée au mindset, notamment pour les entrepreneurs afro-caribéens et les femmes.</p>
                  <p>Les conseils que je partage sont ceux que j'aurais aimé avoir plus tôt — parce qu'ils peuvent faire gagner des mois, parfois des années, et éviter des erreurs coûteuses.</p>
                </div>
              )}
            </div>

            {/* FAQ Item 2 */}
            <div className="border border-gray-200 rounded-lg overflow-hidden">
              <button
                onClick={() => setExpandedFaq(expandedFaq === 1 ? null : 1)}
                className="w-full px-6 py-4 flex items-center justify-between bg-gray-50 hover:bg-gray-100 transition"
              >
                <span className="font-semibold text-[#004c85] text-left">Pourquoi changer de statut fiscal ?</span>
                <ChevronDown className={`w-5 h-5 text-[#004c85] transition-transform flex-shrink-0 ${expandedFaq === 1 ? 'rotate-180' : ''}`} />
              </button>
              {expandedFaq === 1 && (
                <div className="px-6 py-4 bg-white border-t border-gray-200 text-gray-700 space-y-3">
                  <p>Parce qu'un statut mal adapté peut vous coûter des dizaines de milliers d'euros sur quelques années, sans que vous en ayez conscience.</p>
                  <p>Changer de statut permet de réduire la pression fiscale, de mieux protéger votre patrimoine, d'améliorer votre crédibilité bancaire et de préparer sereinement l'avenir.</p>
                  <p>Chaque situation étant différente, une analyse personnalisée est indispensable.</p>
                </div>
              )}
            </div>

            {/* FAQ Item 3 */}
            <div className="border border-gray-200 rounded-lg overflow-hidden">
              <button
                onClick={() => setExpandedFaq(expandedFaq === 2 ? null : 2)}
                className="w-full px-6 py-4 flex items-center justify-between bg-gray-50 hover:bg-gray-100 transition"
              >
                <span className="font-semibold text-[#004c85] text-left">Qu'est-ce qu'une levée de fonds ?</span>
                <ChevronDown className={`w-5 h-5 text-[#004c85] transition-transform flex-shrink-0 ${expandedFaq === 2 ? 'rotate-180' : ''}`} />
              </button>
              {expandedFaq === 2 && (
                <div className="px-6 py-4 bg-white border-t border-gray-200 text-gray-700 space-y-3">
                  <p>Une levée de fonds consiste à faire entrer des investisseurs au capital de votre entreprise pour financer sa croissance.</p>
                  <p>Ce n'est ni automatique, ni adapté à tous les projets.</p>
                  <p>L'enjeu est de comprendre les règles du jeu avant de jouer, pour éviter les erreurs irréversibles.</p>
                </div>
              )}
            </div>

            {/* FAQ Item 4 */}
            <div className="border border-gray-200 rounded-lg overflow-hidden">
              <button
                onClick={() => setExpandedFaq(expandedFaq === 3 ? null : 3)}
                className="w-full px-6 py-4 flex items-center justify-between bg-gray-50 hover:bg-gray-100 transition"
              >
                <span className="font-semibold text-[#004c85] text-left">Comment fonctionne le paiement des masterclass ?</span>
                <ChevronDown className={`w-5 h-5 text-[#004c85] transition-transform flex-shrink-0 ${expandedFaq === 3 ? 'rotate-180' : ''}`} />
              </button>
              {expandedFaq === 3 && (
                <div className="px-6 py-4 bg-white border-t border-gray-200 text-gray-700 space-y-3">
                  <p>Les masterclass coûtent 49€ HT chacune.</p>
                  <p>Vous pouvez vous inscrire directement en ligne avec paiement par carte bancaire via Stripe.</p>
                  <p>Après le paiement, vous recevrez automatiquement par email le lien de connexion à la masterclass en visio (Teams).</p>
                </div>
              )}
            </div>

            {/* FAQ Item 5 */}
            <div className="border border-gray-200 rounded-lg overflow-hidden">
              <button
                onClick={() => setExpandedFaq(expandedFaq === 4 ? null : 4)}
                className="w-full px-6 py-4 flex items-center justify-between bg-gray-50 hover:bg-gray-100 transition"
              >
                <span className="font-semibold text-[#004c85] text-left">Puis-je assister à plusieurs masterclass ?</span>
                <ChevronDown className={`w-5 h-5 text-[#004c85] transition-transform flex-shrink-0 ${expandedFaq === 4 ? 'rotate-180' : ''}`} />
              </button>
              {expandedFaq === 4 && (
                <div className="px-6 py-4 bg-white border-t border-gray-200 text-gray-700 space-y-3">
                  <p>Absolument ! Vous pouvez vous inscrire à autant de masterclass que vous le souhaitez.</p>
                  <p>Chacune aborde un sujet spécifique et peut être suivie indépendamment des autres.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Resources Section */}
      <section className="py-20 bg-gradient-to-r from-[#379a00] to-[#5ac900]">
        <div className="container">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-4xl font-bold mb-6 text-white">Ressources offertes</h2>
              <p className="text-green-100 text-lg mb-8">
                Ces ressources sont là pour une raison simple : <strong>vous permettre de prendre de meilleures décisions, plus tôt.</strong><br/><br/>Statuts juridiques, subventions, financement privé, fonds d'investissement…<br/>Derrière chaque sujet, il y a des <strong>règles du jeu rarement expliquées clairement.</strong><br/><br/>Ces ebooks posent les bases : pour comprendre, comparer, questionner — et ne plus avancer à l'aveugle ou par défaut.<br/><br/>D'autres ressources viendront enrichir cette bibliothèque, pour vous aider à élargir vos options et construire avec plus de lucidité.
              </p>
            </div>
            <div className="bg-white rounded-2xl p-8 shadow-lg">
              <h3 className="text-2xl font-bold text-[#004c85] mb-4">D'entrepreneur individuel à EARL ou SASU ?</h3>
              <p className="text-gray-600 mb-6">
                Le statut que vous choisissez détermine bien plus que vos impôts.<br/>Il conditionne votre rémunération, votre trésorerie… et votre marge de manœuvre.<br/><br/>Ce guide a été conçu pour les entrepreneur·e·s en entreprise individuelle, EURL ou SARL qui veulent comprendre avant de décider, et arrêter de subir un statut choisi par défaut.
              </p>
              <button
                onClick={() => setExpandedEbook(!expandedEbook)}
                className="inline-flex items-center gap-2 text-[#004c85] hover:text-[#0087b2] font-semibold mb-4 transition"
              >
                <span>Lire la suite</span>
                <ChevronDown className={`w-4 h-4 transition-transform ${expandedEbook ? 'rotate-180' : ''}`} />
              </button>
              {expandedEbook && (
                <>
                  <p className="text-gray-600 mb-6">
                    Vous y trouverez une lecture claire et concrète des différences entre les principales structures juridiques — sans jargon inutile, sans discours théorique — pour faire des choix alignés avec votre réalité terrain.
                  </p>
                  <p className="text-gray-600 font-semibold mb-4">Dans cet ebook, vous allez comprendre :</p>
                  <ul className="space-y-3 text-gray-700">
                    <li className="flex items-start gap-2">
                      <span className="text-[#379a00] font-bold flex-shrink-0">✓</span> <span>Comment fonctionnent réellement les régimes fiscaux et sociaux selon les statuts</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-[#379a00] font-bold flex-shrink-0">✓</span> <span>Pourquoi "responsabilité limitée" ne veut pas toujours dire ce que l'on croit</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-[#379a00] font-bold flex-shrink-0">✓</span> <span>Les leviers de rémunération possibles (et ceux qui n'existent pas selon votre structure)</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-[#379a00] font-bold flex-shrink-0">✓</span> <span>L'impact du statut sur votre trésorerie, votre protection et votre patrimoine</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-[#379a00] font-bold flex-shrink-0">✓</span> <span>Des cas pratiques inspirés de situations réelles d'entrepreneurs</span>
                    </li>
                  </ul>
                  <p className="text-gray-600 mt-6 font-semibold">Un guide pour reprendre le contrôle de votre structure, plutôt que de la subir.</p>
                </>
              )}
              <button
                onClick={() => setShowEbookModal(true)}
                className="inline-flex items-center gap-2 bg-[#004c85] text-white hover:bg-[#0087b2] px-8 py-3 rounded-lg font-semibold transition mt-6"
              >
                <BookOpen className="w-5 h-5" />
                Télécharger l'ebook
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-[#004c85]">
        <div className="container text-center">
          <h2 className="text-4xl font-bold text-white mb-6">Prêt.e à reprendre le contrôle de votre argent et de vos décisions ?</h2>
          <p className="text-xl text-blue-100 mb-8 max-w-2xl mx-auto">
            Votre statut juridique, votre fiscalité et votre mode de rémunération façonnent bien plus que vos charges : ils déterminent votre liberté, votre trésorerie et votre capacité à voir plus grand.<br/><br/>Je vous propose un échange structuré et sans jargon pour poser les bases, clarifier vos options et prendre des décisions alignées avec vos ambitions.
          </p>
          <Button
            onClick={() => setShowAppointmentPaymentModal(true)}
            className="bg-white text-[#004c85] hover:bg-gray-100 px-8 py-3 rounded-lg font-semibold text-lg"
          >
            Prendre rendez-vous maintenant
          </Button>
        </div>
      </section>

      {/* Signature Section */}
      <section className="py-20 bg-white">
        <div className="container">
          <div className="flex items-center justify-center gap-8">
            <img src="/quotes-orange.png" alt="Guillemets" className="h-20 w-auto flex-shrink-0" />
            <p className="text-4xl font-bold text-[#004c85] leading-tight italic text-center" style={{ fontFamily: 'Playfair Display, serif' }}>
              Ce que nous acceptons par habitude façonne nos limites.<br />
              Ce que nous comprenons élargit nos choix.
            </p>
          </div>
        </div>
      </section>

      <Footer onContactClick={() => setShowContactModal(true)} onAppointmentClick={() => setShowAppointmentPaymentModal(true)} />

      {/* Modals */}
      <AppointmentPaymentModal open={showAppointmentPaymentModal} onOpenChange={setShowAppointmentPaymentModal} />
      {selectedMasterclass && (
        <MasterclassPaymentModal
          open={showPaymentModal}
          onOpenChange={setShowPaymentModal}
          masterclass={selectedMasterclass}
        />
      )}

      {/* Ebook Modal */}
      {showEbookModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <Card className="w-full max-w-md mx-4 border-0 shadow-2xl overflow-hidden">
            <CardHeader className="bg-gradient-to-r from-[#379a00] to-[#5ac900] text-white">
              <CardTitle>Télécharger l'ebook</CardTitle>
            </CardHeader>
            <CardContent className="pt-6">
              {ebookSubmitted ? (
                <div className="text-center py-8">
                  <p className="text-green-600 font-semibold mb-2">Merci !</p>
                  <p className="text-gray-600 text-sm">L'ebook a été envoyé à votre adresse email.</p>
                </div>
              ) : (
                <form onSubmit={handleEbookSubmit} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Votre adresse email *</label>
                    <input
                      type="email"
                      value={ebookEmail}
                      onChange={(e) => setEbookEmail(e.target.value)}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#379a00]"
                      placeholder="votre@email.com"
                      required
                    />
                  </div>
                  <p className="text-xs text-gray-500">Nous ne partagerons jamais votre email avec des tiers.</p>
                  <div className="flex gap-3 pt-4">
                    <Button
                      type="submit"
                      className="flex-1 bg-[#379a00] hover:bg-[#5ac900] text-white"
                    >
                      Recevoir l'ebook
                    </Button>
                    <Button
                      type="button"
                      onClick={() => setShowEbookModal(false)}
                      className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-800"
                    >
                      Fermer
                    </Button>
                  </div>
                </form>
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {/* Contact Modal */}
      {showContactModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <Card className="w-full max-w-md mx-4 border-0 shadow-2xl overflow-hidden">
            <CardHeader className="bg-gradient-to-r from-[#004c85] to-[#0087b2] text-white">
              <CardTitle>Envoyer un message</CardTitle>
            </CardHeader>
            <CardContent className="pt-6">
              {contactSubmitted ? (
                <div className="text-center py-8">
                  <p className="text-green-600 font-semibold mb-2">Merci pour votre message !</p>
                  <p className="text-gray-600 text-sm">Nous vous recontacterons très bientôt.</p>
                </div>
              ) : (
                <form onSubmit={handleContactSubmit} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Nom complet *</label>
                    <input
                      type="text"
                      value={contactForm.fullName}
                      onChange={(e) => setContactForm({ ...contactForm, fullName: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00c4ea]"
                      placeholder="Votre nom"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Téléphone</label>
                    <input
                      type="tel"
                      value={contactForm.phone}
                      onChange={(e) => setContactForm({ ...contactForm, phone: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00c4ea]"
                      placeholder="Votre téléphone"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Email *</label>
                    <input
                      type="email"
                      value={contactForm.email}
                      onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00c4ea]"
                      placeholder="Votre email"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Message *</label>
                    <textarea
                      value={contactForm.message}
                      onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00c4ea] resize-none"
                      placeholder="Votre message"
                      rows={4}
                      required
                    />
                  </div>
                  <div className="flex gap-3 pt-4">
                    <Button
                      type="submit"
                      className="flex-1 bg-[#00c4ea] hover:bg-[#0087b2] text-white"
                    >
                      Envoyer
                    </Button>
                    <Button
                      type="button"
                      onClick={() => setShowContactModal(false)}
                      className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-800"
                    >
                      Fermer
                    </Button>
                  </div>
                </form>
              )}
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
