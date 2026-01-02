import { useState } from 'react';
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

  const scrollToSection = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <>
      {/* Header / Navigation */}
      <header className="navbar">
        <div className="logo">
          <img src="/logo-long.png" alt="High Level Business" />
        </div>
        <nav className="menu">
          <button onClick={() => scrollToSection('about')}>À propos</button>
          <button onClick={() => scrollToSection('masterclass')}>Masterclass</button>
          <button onClick={() => scrollToSection('faq')}>FAQ</button>
          <button onClick={() => setContactModalOpen(true)}>Contact</button>
          <a href="tel:+33749028341" className="phone">+33 7 49 02 83 41</a>
        </nav>
      </header>

      {/* Hero Section */}
      <section className="hero" id="hero">
        <div className="hero-content">
          <h1>
            Travailler dur est essentiel...<br />
            et parfois insuffisant.<br />
            Comprendre les règles change tout.
          </h1>
          <p>
            Je rends accessible les mécanismes que les entrepreneurs découvrent souvent trop tard : statut, rémunération, trésorerie, financement.
          </p>
          <div className="hero-buttons">
            <button className="btn-green" onClick={() => scrollToSection('masterclass')}>
              Découvrir les masterclass →
            </button>
            <button className="btn-white" onClick={() => setRdvModalOpen(true)}>
              Prendre un rendez-vous
            </button>
          </div>
        </div>
        <div className="hero-image">
          <img src="/images/hero-entrepreneur-woman.png" alt="Entrepreneure" />
        </div>
      </section>

      {/* Newsletter */}
      <section className="newsletter">
        <div className="newsletter-content">
          <h2>Restez informé.e</h2>
          <p>Inscrivez-vous à notre newsletter pour recevoir nos conseils exclusifs sur l'optimisation fiscale et le financement d'entreprise.</p>
          <form>
            <input type="email" placeholder="Votre adresse email" />
            <button type="submit">S'inscrire</button>
          </form>
        </div>
      </section>

      {/* Qui suis-je */}
      <section className="about" id="about">
        <div className="about-content">
          <h2>Qui suis-je ?</h2>
          <p>
            Samantha PIERRE-LEANDRE, consultante en optimisation fiscale et structuration d'entreprise.
          </p>
          <p>
            Après un Executive MBA et plusieurs années d'expérience dans le conseil en finance d'entreprise, j'ai décidé de rendre accessibles les mécanismes que les entrepreneurs découvrent souvent trop tard.
          </p>
          <p>
            Aujourd'hui, je transmets l'essentiel de ces apprentissages pour aider les entrepreneur·e·s — notamment aux Antilles-Guyane — à structurer leur entreprise, leur rémunération et leurs options de développement, avec une meilleure compréhension des règles en jeu.
          </p>
          <div className="about-note">
            <p><strong>Des conseils qui peuvent faire gagner des mois, parfois des années, et changer durablement une trajectoire entrepreneuriale.</strong></p>
          </div>
          <button className="btn-white" onClick={() => setRdvModalOpen(true)}>
            Prendre un rendez-vous
          </button>
        </div>
      </section>

      {/* Comprendre. Décider. Structurer. */}
      <section className="method">
        <div className="method-content">
          <h2>Un rendez-vous centré sur votre situation</h2>
          <p>
            Ce rendez-vous de 45 minutes est un temps de clarté et d'orientation. Il éclaire votre situation, structure votre réflexion et met en lumière les prochaines étapes pertinentes.
          </p>
          <ul>
            <li>Comprendre votre situation actuelle et vos enjeux</li>
            <li>Identifier les leviers prioritaires</li>
            <li>Déterminer les prochaines étapes</li>
          </ul>
          <p>
            L'objectif est de mettre en perspective votre structure, votre rémunération et vos options de financement, pour que vous puissiez prendre des décisions alignées avec vos ambitions.
          </p>
          <div className="method-note">
            <p>Ce rendez-vous est un temps de clarté et d'orientation. Il éclaire votre situation, structure votre réflexion et met en lumière les prochaines étapes pertinentes.</p>
          </div>
          <button className="btn-white" onClick={() => setRdvModalOpen(true)}>
            Prendre un rendez-vous
          </button>
        </div>
      </section>

      {/* Masterclass à venir */}
      <section className="masterclass" id="masterclass">
        <h2>Masterclass à venir</h2>
        <p className="masterclass-subtitle">Trois sessions pour comprendre les mécanismes clés de la structuration d'entreprise</p>
        <div className="masterclass-cards">
          <div className="card">
            <h3>Entrepreneur individuel, EURL ou SASU : comment choisir le statut qui sert vraiment votre rémunération et votre trésorerie ?</h3>
            <p className="date">dimanche 11 janvier 2026 | 10h00 (UTC-4, Heure de Martinique)</p>
            <p className="price">49,00€ HT</p>
            <button className="btn-pay" onClick={() => {
              setSelectedMasterclass({
                title: "Entrepreneur individuel, EURL ou SASU : comment choisir le statut qui sert vraiment votre rémunération et votre trésorerie ?",
                date: "dimanche 11 janvier 2026 | 10h00 (UTC-4, Heure de Martinique)"
              });
              setMasterclassModalOpen(true);
            }}>
              S'inscrire et payer
            </button>
          </div>
          <div className="card">
            <h3>Optimiser sa rémunération et préparer l'avenir avec une holding</h3>
            <p className="date">dimanche 18 janvier 2026 | 10h00 (UTC-4, Heure de Martinique)</p>
            <p className="price">49,00€ HT</p>
            <button className="btn-pay" onClick={() => {
              setSelectedMasterclass({
                title: "Optimiser sa rémunération et préparer l'avenir avec une holding",
                date: "dimanche 18 janvier 2026 | 10h00 (UTC-4, Heure de Martinique)"
              });
              setMasterclassModalOpen(true);
            }}>
              S'inscrire et payer
            </button>
          </div>
          <div className="card">
            <h3>Comprendre les levées de fonds pour élargir vos options de financement</h3>
            <p className="date">dimanche 25 janvier 2026 | 10h00 (UTC-4, Heure de Martinique)</p>
            <p className="price">49,00€ HT</p>
            <button className="btn-pay" onClick={() => {
              setSelectedMasterclass({
                title: "Comprendre les levées de fonds pour élargir vos options de financement",
                date: "dimanche 25 janvier 2026 | 10h00 (UTC-4, Heure de Martinique)"
              });
              setMasterclassModalOpen(true);
            }}>
              S'inscrire et payer
            </button>
          </div>
        </div>
      </section>

      {/* Ressources */}
      <section className="resources">
        <h2>Ressources pour élargir le champ des décisions</h2>
        <p>
          Ces ressources rassemblent des règles et des repères rarement formalisés, mais déterminants dans la structuration et le développement d'une entreprise.<br /><br />
          Statuts juridiques, subventions, financement privé, fonds d'investissement :<br />
          sur ces sujets, les règles existent, mais elles sont dispersées, implicites ou peu expliquées.<br /><br />
          Ces ebooks posent un cadre clair :<br />
          rendre ces mécanismes lisibles, comparer les options, et intégrer des éléments souvent absents des décisions courantes.<br /><br />
          L'objectif est simple : donner accès à un champ de décision plus large et mieux informé.
        </p>

        <div className="ebook-card">
          <h3>D'entrepreneur individuel à EARL ou SASU ?</h3>
          <p>Un guide pour comprendre les statuts juridiques et leurs impacts sur votre rémunération et votre trésorerie.</p>
          <button className="btn-green" onClick={() => setEbookModalOpen(true)}>Télécharger l'ebook</button>
        </div>
      </section>

      {/* FAQ */}
      <section className="faq" id="faq">
        <h2>Questions Fréquentes</h2>
        <div className="faq-items">
          <div className="faq-item">
            <h3>Qui suis-je et quelle est mon expérience ?</h3>
            <p>Je suis Samantha PIERRE-LEANDRE, consultante en optimisation fiscale et structuration d'entreprise. Après un Executive MBA et plusieurs années d'expérience dans le conseil en finance d'entreprise, j'ai décidé de rendre accessibles les mécanismes que les entrepreneurs découvrent souvent trop tard.</p>
          </div>
          <div className="faq-item">
            <h3>Pourquoi changer de statut fiscal ?</h3>
            <p>Votre statut fiscal détermine votre rémunération, votre trésorerie et vos marges de décision. Changer de statut peut vous permettre de mieux optimiser votre rémunération, réduire vos charges et préparer votre avenir.</p>
          </div>
          <div className="faq-item">
            <h3>Qu'est-ce qu'une levée de fonds ?</h3>
            <p>Une levée de fonds est un processus permettant à une entreprise de collecter des capitaux auprès d'investisseurs. Cela peut prendre plusieurs formes : capital-risque, business angels, crowdfunding, etc.</p>
          </div>
          <div className="faq-item">
            <h3>Comment fonctionne le paiement des masterclass ?</h3>
            <p>Les masterclass sont payantes (49€ HT). Vous pouvez vous inscrire et payer directement via le bouton "S'inscrire et payer" sur chaque masterclass. Un lien Zoom vous sera envoyé après confirmation du paiement.</p>
          </div>
          <div className="faq-item">
            <h3>Puis-je assister à plusieurs masterclass ?</h3>
            <p>Oui, bien sûr ! Les trois masterclass sont complémentaires et vous pouvez vous inscrire à autant de sessions que vous le souhaitez.</p>
          </div>
          <div className="faq-item">
            <h3>Puis-je imprimer l'ebook ?</h3>
            <p>Oui, vous pouvez imprimer l'ebook après téléchargement. C'est un PDF standard que vous pouvez consulter en ligne ou imprimer selon vos besoins.</p>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="cta">
        <h2>Comprendre les règles change la qualité des décisions</h2>
        <p>
          La structure de votre entreprise influence directement votre rémunération, votre trésorerie et vos marges de décision. Je vous propose un échange structuré et sans jargon pour poser les bases, clarifier vos options et identifier les prochaines étapes pertinentes.
        </p>
        <button className="btn-green" onClick={() => setRdvModalOpen(true)}>
          Prendre un rendez-vous
        </button>
      </section>

      {/* Citation */}
      <section className="quote">
        <div className="quote-content">
          <img src="/images/quotes-orange.png" alt="Guillemets" className="quote-icon" />
          <div className="quote-text">
            <p>Ce que nous acceptons par habitude façonne nos limites.</p>
            <p>Ce que nous décidons consciemment dessine notre avenir.</p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="footer">
        <div className="footer-content">
          <div className="footer-logo">
            <img src="/logo-colored.png" alt="High Level Business" />
            <p>Prendre le temps d'optimiser son business peut changer toute une trajectoire.</p>
          </div>
          <div className="footer-contact">
            <h4>Contact</h4>
            <button onClick={() => setContactModalOpen(true)}>Envoyer un message</button>
            <button onClick={() => setRdvModalOpen(true)}>Prendre rendez-vous</button>
            <a href="tel:+33749028341">+33 7 49 02 83 41</a>
            <a href="https://linkedin.com/in/samanthapl" target="_blank" rel="noopener noreferrer">LinkedIn</a>
            <a href="https://instagram.com/highlevel.business" target="_blank" rel="noopener noreferrer">Instagram</a>
          </div>
          <div className="footer-nav">
            <h4>Navigation</h4>
            <button onClick={() => scrollToSection('about')}>À propos</button>
            <button onClick={() => scrollToSection('masterclass')}>Masterclass</button>
            <button onClick={() => scrollToSection('faq')}>FAQ</button>
            <a href="/privacy">Politique de Confidentialité</a>
          </div>
        </div>
        <div className="footer-bottom">
          <p>&copy; 2026 High Level Business. Tous droits réservés.</p>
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

      <EbookModal isOpen={ebookModalOpen} onClose={() => setEbookModalOpen(false)} ebookId={1} ebookTitle="D'entrepreneur individuel à EARL ou SASU ?" />
    </>
  );
}
