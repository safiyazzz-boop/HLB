import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowRight, BookOpen, Calendar, DollarSign, TrendingUp, ChevronDown } from "lucide-react";
import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import MasterclassModal from "@/components/MasterclassModal";
import AppointmentPaymentModal from "@/components/AppointmentPaymentModal";
import { trpc } from "@/lib/trpc";
import MasterclassPaymentModal from "@/components/MasterclassPaymentModal";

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
  const [expandedEbookText, setExpandedEbookText] = useState(false);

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
      }
    }
  };

  const contactMutation = trpc.email.sendContact.useMutation();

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
      }
    }
  };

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
          });
        }
        setEbookSubmitted(true);
        setEbookEmail("");
        setTimeout(() => {
          setEbookSubmitted(false);
          setShowEbookModal(false);
        }, 2000);
      } catch (error) {
        console.error("Ebook error:", error);
      }
    }
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Navigation */}
      <nav className="bg-white shadow-sm sticky top-0 z-50">
        <div className="container flex items-center justify-between h-20">
          <div className="flex items-center gap-3">
            <img src="/logo-long.png" alt="High Level Business" className="h-12 w-auto" />
          </div>
          <div className="hidden md:flex items-center gap-8">
            <a href="#services" className="text-gray-700 hover:text-[#004c85] transition">Services</a>
            <a href="#masterclass" className="text-gray-700 hover:text-[#004c85] transition">Masterclass</a>
            <a href="#about" className="text-gray-700 hover:text-[#004c85] transition">À propos</a>
            <a href="#faq" className="text-gray-700 hover:text-[#004c85] transition">FAQ</a>
            <a href="#contact" className="text-gray-700 hover:text-[#004c85] transition">Contact</a>
          </div>
          <button className="bg-[#004c85] text-white px-6 py-2 rounded-lg font-semibold hover:bg-[#0087b2] transition">
            +33 7 49 02 83 41
          </button>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="py-20 bg-gradient-to-r from-[#004c85] to-[#0087b2]">
        <div className="container">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
            <div className="text-white">
              <h1 className="text-5xl md:text-6xl font-bold mb-6 leading-tight">
                Travailler dur est essentiel... et parfois insuffisant.<br/>
                Comprendre les règles change tout.
              </h1>
              <p className="text-xl mb-8 text-blue-100">
                Je rends accessibles les mécanismes que les entrepreneurs découvrent souvent trop tard : statut, rémunération, trésorerie, financement.
              </p>
              <div className="flex gap-4">
                <button
                  onClick={() => document.getElementById('masterclass')?.scrollIntoView({ behavior: 'smooth' })}
                  className="bg-[#379a00] hover:bg-[#2d7a00] text-white px-8 py-3 rounded-lg font-semibold transition inline-flex items-center gap-2"
                >
                  Découvrir les masterclass <ArrowRight className="w-5 h-5" />
                </button>
                <button
                  onClick={() => setShowAppointmentPaymentModal(true)}
                  className="bg-white hover:bg-gray-100 text-[#004c85] px-8 py-3 rounded-lg font-semibold transition"
                >
                  Prendre rendez-vous
                </button>
              </div>
            </div>
            <div className="relative h-96 md:h-full">
              <img
                src="/woman-working.jpg"
                alt="Entrepreneur"
                className="w-full h-full object-cover rounded-2xl"
                style={{ objectPosition: 'left 20%' }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section id="services" className="py-20">
        <div className="container">
          <h2 className="text-4xl font-bold mb-4 text-[#004c85]">Mes Services</h2>
          <p className="text-gray-600 mb-12 max-w-2xl">Trois formats pour accompagner votre parcours entrepreneurial</p>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
            {/* Ebook Card */}
            <div className="bg-white rounded-2xl p-8 shadow-lg">
              <h3 className="text-2xl font-bold text-[#004c85] mb-4">D'entrepreneur individuel à EARL ou SASU ?</h3>
              <p className="text-gray-600 mb-4">
                Le statut que vous choisissez détermine bien plus que vos impôts.<br/>Il conditionne votre rémunération, votre trésorerie… et votre marge de manœuvre.<br/><br/>Ce guide a été conçu pour les entrepreneur·e·s en entreprise individuelle, EURL ou SARL qui veulent comprendre avant de décider, et arrêter de subir un statut choisi par défaut.
              </p>
              <button
                onClick={() => setExpandedEbookText(!expandedEbookText)}
                className="inline-flex items-center gap-2 text-[#004c85] hover:text-[#0087b2] font-semibold mb-4 transition"
              >
                <span>{expandedEbookText ? '▼' : '▶'}</span>
                <span>{expandedEbookText ? 'Masquer la suite' : 'Lire la suite'}</span>
              </button>
              {expandedEbookText && (
                <>
                  <p className="text-gray-600 mb-4">
                    Vous y trouverez une lecture claire et concrète des différences entre les principales structures juridiques — sans jargon inutile, sans discours théorique — pour faire des choix alignés avec votre réalité terrain.
                  </p>
                  <p className="text-gray-600 font-semibold mb-4">Dans cet ebook, vous allez comprendre :</p>
                  <ul className="space-y-3 text-gray-700 mb-4">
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
                  <p className="text-gray-600 font-semibold">Un guide pour reprendre le contrôle de votre structure, plutôt que de la subir.</p>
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

            {/* Masterclass Card */}
            <div className="bg-white rounded-2xl p-8 shadow-lg">
              <h3 className="text-2xl font-bold text-[#004c85] mb-4">Masterclass</h3>
              <p className="text-gray-600 mb-6">Des formations intensives pour maîtriser les fondamentaux du business.</p>
              <div className="space-y-4 mb-6">
                {masterclasses.map((masterclass: any) => (
                  <div key={masterclass.id} className="border-l-4 border-[#379a00] pl-4">
                    <h4 className="font-semibold text-gray-800">{masterclass.title}</h4>
                    <p className="text-sm text-gray-600">{masterclass.description}</p>
                    <p className="text-[#004c85] font-bold mt-2">{masterclass.price}€ HT</p>
                  </div>
                ))}
              </div>
              <button
                onClick={() => document.getElementById('masterclass')?.scrollIntoView({ behavior: 'smooth' })}
                className="inline-flex items-center gap-2 bg-[#004c85] text-white hover:bg-[#0087b2] px-8 py-3 rounded-lg font-semibold transition"
              >
                <TrendingUp className="w-5 h-5" />
                Voir les masterclass
              </button>
            </div>

            {/* Appointment Card */}
            <div className="bg-white rounded-2xl p-8 shadow-lg">
              <h3 className="text-2xl font-bold text-[#004c85] mb-4">Rendez-vous Privé</h3>
              <p className="text-gray-600 mb-6">Un accompagnement personnalisé pour votre situation spécifique.</p>
              <div className="space-y-4 mb-6">
                <div>
                  <p className="font-semibold text-gray-800">Durée : 1 heure</p>
                  <p className="text-sm text-gray-600">Diagnostic et recommandations adaptées</p>
                </div>
                <div>
                  <p className="font-semibold text-gray-800">Format : Visio ou Présentiel</p>
                  <p className="text-sm text-gray-600">À votre convenance</p>
                </div>
                <div>
                  <p className="text-[#004c85] font-bold text-lg">39€ HT</p>
                </div>
              </div>
              <button
                onClick={() => setShowAppointmentPaymentModal(true)}
                className="inline-flex items-center gap-2 bg-[#004c85] text-white hover:bg-[#0087b2] px-8 py-3 rounded-lg font-semibold transition"
              >
                <Calendar className="w-5 h-5" />
                Prendre rendez-vous
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* À propos Section */}
      <section id="about" className="py-20 bg-gray-50">
        <div className="container">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-start">
            <div className="md:col-span-2">
              <h2 className="text-4xl font-bold mb-6 text-[#004c85]">Qui suis-je ?</h2>
              <div className="space-y-4 text-gray-700 text-lg">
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
                <div className="border-l-4 border-[#004c85] pl-6 mt-6 py-2">
                  <p className="font-semibold text-lg text-gray-700">
                    Des conseils qui peuvent faire gagner des mois, parfois des années, et changer durablement une trajectoire entrepreneuriale.
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowAppointmentPaymentModal(true)}
                className="bg-[#004c85] hover:bg-[#0087b2] text-white px-6 py-2 rounded-lg font-semibold mt-8"
              >
                Prendre rendez-vous
              </button>
            </div>
            <div className="bg-gradient-to-br from-[#00c4ea] to-[#0087b2] rounded-2xl p-6 text-white md:col-span-1 h-fit sticky top-20">
              <div className="space-y-4">
                <div>
                  <div className="text-4xl font-bold mb-2">2008</div>
                  <p className="text-blue-100">Début de mon aventure entrepreneuriale</p>
                </div>
                <div>
                  <div className="text-4xl font-bold mb-2">30+</div>
                  <p className="text-blue-100">Entreprises accompagnées</p>
                </div>
                <div>
                  <div className="text-4xl font-bold mb-2">3</div>
                  <p className="text-blue-100">Certifications majeures (Founder Institute, VC Lab, Executive MBA)</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Masterclass Section */}
      <section id="masterclass" className="py-20">
        <div className="container">
          <h2 className="text-4xl font-bold mb-4 text-[#004c85]">Masterclass</h2>
          <p className="text-gray-600 mb-12 max-w-2xl">Des formations complètes pour transformer votre approche du business</p>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {masterclasses.map((masterclass: any) => (
              <Card key={masterclass.id} className="hover:shadow-lg transition cursor-pointer" onClick={() => handleMasterclassClick(masterclass)}>
                <CardHeader>
                  <CardTitle className="text-[#004c85]">{masterclass.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-600 mb-4">{masterclass.description}</p>
                  <div className="flex justify-between items-center">
                    <span className="text-2xl font-bold text-[#004c85]">{masterclass.price}€ HT</span>
                    <button className="bg-[#004c85] text-white px-4 py-2 rounded-lg hover:bg-[#0087b2] transition">
                      En savoir plus
                    </button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Signature Section */}
      <section className="bg-white py-16">
        <div className="container">
          <div className="flex items-start justify-center gap-8 max-w-4xl mx-auto">
            <img src="/quotes-orange.png" alt="Guillemets" className="h-16 w-auto flex-shrink-0 mt-2" />
            <div className="flex-1 pl-4">
              <p className="text-3xl font-bold text-[#004c85] leading-relaxed italic" style={{ fontFamily: 'Playfair Display, serif' }}>
                Ce que nous acceptons par habitude façonne nos limites.
              </p>
              <p className="text-3xl font-bold text-[#004c85] leading-relaxed italic mt-4" style={{ fontFamily: 'Playfair Display, serif' }}>
                Ce que nous décidons consciemment dessine notre avenir.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section id="faq" className="py-20 bg-gray-50">
        <div className="container">
          <h2 className="text-4xl font-bold mb-12 text-[#004c85]">Questions Fréquentes</h2>
          
          <div className="max-w-3xl mx-auto space-y-4">
            {[
              {
                question: "Qui suis-je et quelle est mon expérience ?",
                answer: "Je suis Samantha Pierre-Léandre, entrepreneure depuis 2008 avec plus de 15 ans d'expérience dans l'accompagnement d'entrepreneurs. J'ai suivi des formations de haut niveau (Founder Institute, VC Lab, Executive MBA) et accompagné plus de 30 entreprises."
              },
              {
                question: "Quels sont les formats disponibles ?",
                answer: "Je propose trois formats : un ebook gratuit pour comprendre les bases, des masterclass pour approfondir vos connaissances, et des rendez-vous privés pour un accompagnement personnalisé."
              },
              {
                question: "Comment se déroule un rendez-vous privé ?",
                answer: "Un rendez-vous dure 1 heure et peut se faire en visio ou en présentiel. Nous ferons un diagnostic de votre situation et je vous proposerai des recommandations adaptées à votre contexte."
              },
              {
                question: "Quel est le coût des masterclass ?",
                answer: "Les masterclass coûtent 49€ HT. Elles sont enregistrées et vous y avez accès à vie. Les rendez-vous privés coûtent 39€ HT pour 1 heure."
              },
              {
                question: "Comment puis-je vous contacter ?",
                answer: "Vous pouvez me contacter via le formulaire de contact sur ce site, par email, ou en appelant le +33 7 49 02 83 41."
              }
            ].map((faq, index) => (
              <div key={index} className="bg-white rounded-lg shadow-sm">
                <button
                  onClick={() => setExpandedFaq(expandedFaq === index ? null : index)}
                  className="w-full p-6 flex items-center justify-between hover:bg-gray-50 transition"
                >
                  <h3 className="text-lg font-semibold text-[#004c85]">{faq.question}</h3>
                  <ChevronDown className={`w-5 h-5 text-[#004c85] transition ${expandedFaq === index ? 'rotate-180' : ''}`} />
                </button>
                {expandedFaq === index && (
                  <div className="px-6 pb-6 text-gray-600">
                    {faq.answer}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-[#004c85]">
        <div className="container text-center">
          <h2 className="text-4xl font-bold text-white mb-6">Prêt à transformer votre approche du business ?</h2>
          <p className="text-xl text-blue-100 mb-8 max-w-2xl mx-auto">
            Commencez par l'ebook gratuit, suivez une masterclass, ou prenez un rendez-vous privé pour une guidance personnalisée.
          </p>
          <div className="flex gap-4 justify-center">
            <button
              onClick={() => setShowEbookModal(true)}
              className="bg-white text-[#004c85] hover:bg-gray-100 px-8 py-3 rounded-lg font-semibold transition"
            >
              Télécharger l'ebook
            </button>
            <button
              onClick={() => setShowAppointmentPaymentModal(true)}
              className="bg-[#379a00] hover:bg-[#2d7a00] text-white px-8 py-3 rounded-lg font-semibold transition"
            >
              Prendre rendez-vous
            </button>
          </div>
        </div>
      </section>

      {/* Newsletter Section */}
      <section className="py-20 bg-gray-50">
        <div className="container">
          <div className="max-w-2xl mx-auto text-center">
            <h2 className="text-3xl font-bold text-[#004c85] mb-4">Restez informé</h2>
            <p className="text-gray-600 mb-8">Recevez des conseils et des insights directement dans votre boîte mail.</p>
            <form onSubmit={handleNewsletterSubmit} className="flex gap-4">
              <input
                type="email"
                placeholder="Votre email"
                value={newsletterEmail}
                onChange={(e) => setNewsletterEmail(e.target.value)}
                className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-[#004c85]"
              />
              <button
                type="submit"
                className="bg-[#004c85] text-white px-8 py-3 rounded-lg font-semibold hover:bg-[#0087b2] transition"
              >
                S'inscrire
              </button>
            </form>
            {newsletterSubmitted && (
              <p className="text-green-600 mt-4">Merci ! Vérifiez votre email.</p>
            )}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="container">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
            <div>
              <img src="/logo-colored.png" alt="High Level Business" className="h-12 w-auto mb-4" />
              <p className="text-gray-400 text-sm max-w-xs">
                Prendre le temps d'optimiser son business peut changer toute une trajectoire.
              </p>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Navigation</h4>
              <ul className="space-y-2 text-gray-400">
                <li><a href="#services" className="hover:text-white transition">Services</a></li>
                <li><a href="#masterclass" className="hover:text-white transition">Masterclass</a></li>
                <li><a href="#about" className="hover:text-white transition">À propos</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Ressources</h4>
              <ul className="space-y-2 text-gray-400">
                <li><a href="#" onClick={() => setShowEbookModal(true)} className="hover:text-white transition">Ebook</a></li>
                <li><a href="#faq" className="hover:text-white transition">FAQ</a></li>
                <li><a href="#contact" className="hover:text-white transition">Contact</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Contact</h4>
              <p className="text-gray-400">+33 7 49 02 83 41</p>
              <p className="text-gray-400">contact@highlevel.business</p>
            </div>
          </div>
          <div className="border-t border-gray-800 pt-8 text-center text-gray-400">
            <p>&copy; 2024 High Level Business. Tous droits réservés.</p>
          </div>
        </div>
      </footer>

      {/* Modals */}
      {showAppointmentPaymentModal && (
        <AppointmentPaymentModal open={showAppointmentPaymentModal} onOpenChange={setShowAppointmentPaymentModal} />
      )}

      {showPaymentModal && selectedMasterclass && (
        <MasterclassPaymentModal
          masterclass={selectedMasterclass}
          open={showPaymentModal}
          onOpenChange={setShowPaymentModal}
        />
      )}

      {showEbookModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-8 max-w-md w-full">
            <h2 className="text-2xl font-bold text-[#004c85] mb-4">Télécharger l'ebook</h2>
            <p className="text-gray-600 mb-6">Entrez votre email pour recevoir l'ebook gratuitement.</p>
            <form onSubmit={handleEbookSubmit}>
              <input
                type="email"
                placeholder="Votre email"
                value={ebookEmail}
                onChange={(e) => setEbookEmail(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-[#004c85] mb-4"
              />
              <button
                type="submit"
                className="w-full bg-[#004c85] text-white px-4 py-3 rounded-lg font-semibold hover:bg-[#0087b2] transition"
              >
                Télécharger
              </button>
            </form>
            {ebookSubmitted && (
              <p className="text-green-600 mt-4 text-center">Merci ! Vérifiez votre email.</p>
            )}
            <button
              onClick={() => setShowEbookModal(false)}
              className="w-full mt-4 text-gray-600 hover:text-gray-800 transition"
            >
              Fermer
            </button>
          </div>
        </div>
      )}

      {showContactModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-8 max-w-md w-full">
            <h2 className="text-2xl font-bold text-[#004c85] mb-4">Nous contacter</h2>
            <form onSubmit={handleContactSubmit}>
              <input
                type="text"
                placeholder="Votre nom"
                value={contactForm.fullName}
                onChange={(e) => setContactForm({ ...contactForm, fullName: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-[#004c85] mb-4"
              />
              <input
                type="email"
                placeholder="Votre email"
                value={contactForm.email}
                onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-[#004c85] mb-4"
              />
              <input
                type="tel"
                placeholder="Votre téléphone"
                value={contactForm.phone}
                onChange={(e) => setContactForm({ ...contactForm, phone: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-[#004c85] mb-4"
              />
              <textarea
                placeholder="Votre message"
                value={contactForm.message}
                onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-[#004c85] mb-4 h-32"
              />
              <button
                type="submit"
                className="w-full bg-[#004c85] text-white px-4 py-3 rounded-lg font-semibold hover:bg-[#0087b2] transition"
              >
                Envoyer
              </button>
            </form>
            {contactSubmitted && (
              <p className="text-green-600 mt-4 text-center">Merci ! Nous vous recontacterons bientôt.</p>
            )}
            <button
              onClick={() => setShowContactModal(false)}
              className="w-full mt-4 text-gray-600 hover:text-gray-800 transition"
            >
              Fermer
            </button>
          </div>
        </div>
      )}

      {/* Chat Button */}
      <a
        href="https://wa.me/33749028341"
        target="_blank"
        rel="noopener noreferrer"
        className="fixed bottom-6 right-6 bg-[#004c85] hover:bg-[#0087b2] text-white rounded-full p-4 shadow-lg transition z-40 flex items-center justify-center"
        aria-label="Chat with us"
      >
        <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
          <path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2z" />
        </svg>
      </a>
    </div>
  );
}
