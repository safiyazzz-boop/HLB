import { useState, useRef, useEffect } from 'react';
import CalendarModal from '@/components/CalendarModal';
import MasterclassModal from '@/components/MasterclassModal';
import ContactModal from '@/components/ContactModal';
import EbookModal from '@/components/EbookModal';
import './Home.css';

export default function Home() {
  const [rdvModalOpen, setRdvModalOpen] = useState(false);
  const [masterclassModalOpen, setMasterclassModalOpen] = useState(false);
  const [contactModalOpen, setContactModalOpen] = useState(false);
  const [ebookModalOpen, setEbookModalOpen] = useState(false);
  const [selectedMasterclass, setSelectedMasterclass] = useState<{ title: string; date: string } | null>(null);

  const aboutRef = useRef<HTMLDivElement | null>(null);
  const masterclassRef = useRef<HTMLDivElement | null>(null);
  const faqRef = useRef<HTMLDivElement | null>(null);

  const scrollToSection = (ref: React.RefObject<HTMLDivElement | null>) => {
    ref.current?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <>
      {/* Header */}
      <header className="navbar fixed top-0 left-0 right-0 z-50 bg-white shadow-sm">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="logo">
            <img src="/logo-highlevel-blue.png" alt="High Level Business" className="h-12" />
          </div>
          <nav className="menu hidden md:flex items-center gap-8">
            <button onClick={() => scrollToSection(aboutRef)} className="text-gray-700 hover:text-blue-600">
              À propos
            </button>
            <button onClick={() => scrollToSection(masterclassRef)} className="text-gray-700 hover:text-blue-600">
              Masterclass
            </button>
            <button onClick={() => scrollToSection(faqRef)} className="text-gray-700 hover:text-blue-600">
              FAQ
            </button>
            <button onClick={() => setContactModalOpen(true)} className="text-gray-700 hover:text-blue-600">
              Contact
            </button>
            <a href="tel:+33749028341" className="text-blue-600 font-medium">
              +337 49 02 83 41
            </a>
          </nav>
        </div>
      </header>

      {/* Hero Section */}
      <section className="hero relative pt-24 pb-12 overflow-hidden">
        <div className="absolute top-8 left-8">
          <img src="/guillemet-orange.png" alt="" className="w-32" />
        </div>
        <div className="container mx-auto px-4 grid md:grid-cols-2 gap-12 items-center">
          <div className="hero-content">
            <h1 className="text-4xl md:text-5xl font-bold text-gray-900 leading-tight">
              Travailler dur est essentiel...<br />
              et parfois insuffisant.<br />
              Comprendre les règles change tout.
            </h1>
            <p className="text-lg text-gray-700 mt-6">
              Je rends accessible les mécanismes que les entrepreneurs découvrent souvent trop tard : statut, rémunération, trésorerie, financement.
            </p>
            <div className="hero-buttons flex flex-col sm:flex-row gap-4 mt-8">
              <button
                className="btn-green text-white bg-green-600 hover:bg-green-700 px-8 py-4 rounded-lg font-medium"
                onClick={() => scrollToSection(masterclassRef)}
              >
                Découvrir les masterclass →
              </button>
              <button
                className="btn-white border border-gray-300 hover:bg-gray-50 px-8 py-4 rounded-lg font-medium"
                onClick={() => setRdvModalOpen(true)}
              >
                Prendre un rendez-vous
              </button>
            </div>
          </div>
          <div className="hero-image flex justify-center">
            <img src="/femme-jaune-stresse.jpg" alt="Entrepreneure" className="max-w-full h-auto rounded-lg shadow-xl" />
          </div>
        </div>
      </section>

      {/* Newsletter */}
      <section className="newsletter py-16 bg-gray-50">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold">Restez informé.e</h2>
          <p className="text-lg text-gray-700 mt-4">
            Inscrivez-vous à notre newsletter pour recevoir nos conseils exclusifs sur l'optimisation fiscale et le financement d'entreprise.
          </p>
          <form className="mt-8 max-w-md mx-auto flex gap-4">
            <input type="email" placeholder="Votre adresse email" className="flex-1 px-4 py-3 rounded-lg border" />
            <button type="submit" className="bg-blue-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-blue-700">
              S'inscrire
            </button>
          </form>
        </div>
      </section>

      {/* Qui suis-je */}
      <section className="about py-20" id="about" ref={aboutRef}>
        <div className="container mx-auto px-4 grid md:grid-cols-2 gap-12 items-center">
          <div className="about-content">
            <h2 className="text-3xl font-bold">Qui suis-je ?</h2>
            <p className="text-lg text-gray-700 mt-6 leading-relaxed">
              Je suis Samantha Pierre-Islande, entrepreneure depuis 2008. Mon parcours s'est construit dans l'action, avec ses hauts, ses ajustements et ses remises en question.<br /><br />
              J'ai accompagné des entrepreneurs très différents – par leurs secteurs, leurs parcours et leurs ambitions – ce qui m'a appris une chose essentielle : la réussite ne dépend pas uniquement des chiffres, mais aussi de la posture et des décisions prises au bon moment.<br /><br />
              J'ai exploré les subventions, le financement privé et les levées de fonds, et complété cette expérience par des formations de haut niveau (Executive MBA, VC Lab, Executive MBA).<br /><br />
              Aujourd'hui, je transmets l'essentiel de ces apprentissages pour aider les entrepreneurs – notamment aux femmes – à avancer de façon plus sereine, plus stratégique et plus rentable. Mon objectif : vous permettre d'accéder à une éducation business encore peu diffusée localement.
            </p>
            <button
              className="btn-white mt-8 border border-gray-300 hover:bg-gray-50 px-8 py-4 rounded-lg font-medium"
              onClick={() => setRdvModalOpen(true)}
            >
              Prendre un rendez-vous
            </button>
          </div>
          <div className="about-stats grid grid-cols-3 gap-8 text-center">
            <div className="stat">
              <h3 className="text-4xl font-bold text-blue-600">2008</h3>
              <p className="text-gray-700 mt-2">Début de mon aventure entrepreneuriale</p>
            </div>
            <div className="stat">
              <h3 className="text-4xl font-bold text-blue-600">30+</h3>
              <p className="text-gray-700 mt-2">Entreprises accompagnées</p>
            </div>
            <div className="stat">
              <h3 className="text-4xl font-bold text-blue-600">3</h3>
              <p className="text-gray-700 mt-2">Certifications majeures</p>
            </div>
          </div>
        </div>
      </section>

      {/* Méthode */}
      <section className="method py-20 bg-gray-50">
        <div className="container mx-auto px-4 max-w-4xl text-center">
          <h2 className="text-3xl font-bold">Comprendre. Décider. Structurer.</h2>
          <p className="text-lg text-gray-700 mt-8 leading-relaxed">
            Le cœur de mon activité consiste à transmettre un savoir pragmatique et structurant aux dirigeants, afin de leur permettre de mieux comprendre les règles qui encadrent leur entreprise — et de faire des choix plus éclairés.<br /><br />
            Ces enseignements s'appuient à la fois sur des formations de haut niveau, une expérience entrepreneuriale concrète, et de nombreux cas rencontrés en création, structuration, développement et financement d'entreprises.<br /><br />
            La structure de votre entreprise influence directement votre rémunération, votre trésorerie et vos marges de décision.<br /><br />
            Un change de structure pour faire le point sur votre situation, clarifier vos enjeux et identifier les leviers prioritaires : statut, rémunération, trésorerie, financement.<br /><br />
            Dans certains cas, et uniquement lorsque cela fait sens, cet échange peut ouvrir sur la mise en place d'un accompagnement sur-mesure, construit au cas par cas et sur un nombre de places volontairement limité.
          </p>
          <button
            className="btn-white mt-10 border border-gray-300 hover:bg-gray-50 px-8 py-4 rounded-lg font-medium"
            onClick={() => setRdvModalOpen(true)}
          >
            Prendre un rendez-vous
          </button>
        </div>
      </section>

      {/* Masterclass */}
      <section className="masterclass py-20" id="masterclass" ref={masterclassRef}>
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-12">Masterclass à venir</h2>
          <div className="masterclass-cards grid md:grid-cols-2 gap-12 max-w-5xl mx-auto">
            <div className="card bg-white rounded-2xl shadow-lg p-8">
              <h3 className="text-xl font-bold mb-4">
                Entrepreneur individuel, EURL ou SASU : comment choisir le statut qui sert vraiment votre rémunération et votre trésorerie ?
              </h3>
              <p className="date text-gray-600 mb-4">dimanche 11 janvier 2026 | 10h00 (UTC-4, Heure de Martinique)</p>
              <p className="price text-2xl font-bold text-green-600 mb-8">49,00€ HT</p>
              <button
                className="btn-pay w-full bg-blue-600 text-white py-4 rounded-lg font-medium hover:bg-blue-700"
                onClick={() => {
                  setSelectedMasterclass({
                    title: "Entrepreneur individuel, EURL ou SASU : comment choisir le statut qui sert vraiment votre rémunération et votre trésorerie ?",
                    date: "dimanche 11 janvier 2026 | 10h00 (UTC-4, Heure de Martinique)"
                  });
                  setMasterclassModalOpen(true);
                }}
              >
                S'inscrire et payer
              </button>
            </div>
            <div className="card bg-white rounded-2xl shadow-lg p-8">
              <h3 className="text-xl font-bold mb-4">
                Optimiser sa rémunération et préparer l'avenir avec une holding
              </h3>
              <p className="date text-gray-600 mb-4">dimanche 18 janvier 2026 | 10h00 (UTC-4, Heure de Martinique)</p>
              <p className="price text-2xl font-bold text-green-600 mb-8">49,00€ HT</p>
              <button
                className="btn-pay w-full bg-blue-600 text-white py-4 rounded-lg font-medium hover:bg-blue-700"
                onClick={() => {
                  setSelectedMasterclass({
                    title: "Optimiser sa rémunération et préparer l'avenir avec une holding",
                    date: "dimanche 18 janvier 2026 | 10h00 (UTC-4, Heure de Martinique)"
                  });
                  setMasterclassModalOpen(true);
                }}
              >
                S'inscrire et payer
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Ressources */}
      <section className="resources py-20 bg-gray-50">
        <div className="container mx-auto px-4 max-w-4xl text-center">
          <h2 className="text-3xl font-bold">Ressources pour élargir le champ des décisions</h2>
          <p className="text-lg text-gray-700 mt-8 leading-relaxed">
            Ces ressources rassemblent des règles et des repères rarement formalisés, mais déterminants dans la structuration et le développement d'une entreprise.<br /><br />
            Statuts juridiques, subventions, financement privé, fonds d'investissement :<br />
            sur ces sujets, les règles existent, mais elles sont dispersées, implicites ou peu expliquées.<br /><br />
            Ces ebooks posent un cadre clair :<br />
            rendre ces mécanismes lisibles, comparer les options, et intégrer des éléments souvent absents des décisions courantes.<br /><br />
            L'objectif est simple : donner accès à un champ de décision plus large et mieux informé.
          </p>
          <div className="ebook-card bg-white rounded-2xl shadow-xl p-12 mt-12 max-w-3xl mx-auto">
            <p className="text-lg text-gray-700 leading-relaxed">
              Ce guide propose une lecture structurée des différences réelles entre l'entreprise individuelle, l'EURL et la SASU.<br /><br />
              Il aborde les impacts concrets du statut sur la rémunération du dirigeant, les charges, la trésorerie et les marges de manœuvre à moyen terme.<br /><br />
              L'objectif n'est pas de recommander un statut universel, mais de rendre visibles des règles souvent implicites, afin de comprendre ce que chaque structure permet — et ce qu'elle limite — selon une situation donnée.<br /><br />
              Un support pour poser un cadre, comparer les options et disposer d'éléments factuels avant de décider.
            </p>
            <button
              onClick={() => setEbookModalOpen(true)}
              className="mt-10 bg-green-600 text-white px-8 py-4 rounded-lg font-medium hover:bg-green-700"
            >
              Télécharger l'ebook gratuitement
            </button>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="faq py-20" id="faq" ref={faqRef}>
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-12">Questions Fréquentes</h2>
          {/* Ici ton accordion FAQ */}
        </div>
      </section>

      {/* Footer */}
      <footer className="footer py-12 bg-gray-900 text-white">
        <div className="container mx-auto px-4 text-center">
          <img src="/logo-highlevel-blue.png" alt="High Level Business" className="h-10 mx-auto mb-6" />
          <div className="footer-links flex justify-center gap-8 mb-6">
            <a href="#about" onClick={() => scrollToSection(aboutRef)}>À propos</a>
            <a href="#masterclass" onClick={() => scrollToSection(masterclassRef)}>Masterclass</a>
            <a href="#faq" onClick={() => scrollToSection(faqRef)}>FAQ</a>
            <a onClick={() => setContactModalOpen(true)} className="cursor-pointer">Contact</a>
          </div>
          <p className="text-2xl font-medium">+337 49 02 83 41</p>
          <p className="text-sm mt-8 opacity-70">© 2026 High Level Business. Tous droits réservés.</p>
        </div>
      </footer>

      {/* Modals */}
      <CalendarModal isOpen={rdvModalOpen} onClose={() => setRdvModalOpen(false)} />
      <MasterclassModal
        isOpen={masterclassModalOpen}
        onClose={() => setMasterclassModalOpen(false)}
        masterclassTitle={selectedMasterclass?.title || ''}
        masterclassDate={selectedMasterclass?.date || ''}
      />
      <ContactModal isOpen={contactModalOpen} onClose={() => setContactModalOpen(false)} />
      <EbookModal isOpen={ebookModalOpen} onClose={() => setEbookModalOpen(false)} />
    </>
  );
}
