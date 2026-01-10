import React from "react";
import "./BioLinks.css";

const STRIPE_MASTERCLASS_URL =
  "https://buy.stripe.com/XXXXXXXX"; // 🔁 TON lien Stripe unique

const BioLinks: React.FC = () => {
  return (
    <div className="bio-container">
      {/* HEADER */}
      <header className="bio-header">
        <div className="logo">HighLevel BUSINESS</div>
      </header>

      {/* ACCROCHE */}
      <h1 className="bio-title">Entrepreneuriat & Structuration</h1>

      {/* CITATION */}
      <div className="bio-quote">
        <span className="quote-icon">"</span>
        <p>
          Ce que nous acceptons par habitude façonne nos limites.
          <br />
          Ce que nous comprenons élargit nos choix.
        </p>
      </div>

      {/* MASTERCLASS – STATUT */}
      <div className="card card-orange">
        <div className="card-header">
          <span className="icon">🎓</span>
          <div>
            <h2>Masterclass</h2>
            <p>Changer de statut</p>
          </div>
        </div>

        <div className="dates-row">
          <a
            href={`${STRIPE_MASTERCLASS_URL}?date=11-01-2026`}
            target="_blank"
            rel="noopener noreferrer"
            className="date-btn"
          >
            11 janvier
          </a>

          <a
            href={`${STRIPE_MASTERCLASS_URL}?date=18-01-2026`}
            target="_blank"
            rel="noopener noreferrer"
            className="date-btn"
          >
            18 janvier
          </a>
        </div>
      </div>

      {/* EBOOK */}
      <a href="/ebook" className="card card-green">
        <div className="card-header">
          <span className="icon">📘</span>
          <div>
            <h2>Ebook</h2>
            <p>Passer en SASU</p>
          </div>
        </div>
        <span className="cta">Télécharger →</span>
      </a>

      {/* MASTERCLASS HOLDING */}
      <a href="/masterclass-holding" className="card card-orange">
        <div className="card-header">
          <span className="icon">🎓</span>
          <div>
            <h2>Masterclass</h2>
            <p>Holding</p>
          </div>
        </div>
        <span className="cta">Découvrir →</span>
      </a>

      {/* PRENDRE RDV (PAYANT) */}
      <a href="/rendez-vous" className="card card-blue">
        <div className="card-header">
          <span className="icon">📞</span>
          <div>
            <h2>Prendre un rendez-vous</h2>
            <p>Conseil – Payant</p>
          </div>
        </div>
        <span className="cta">Réserver →</span>
      </a>

      {/* CONTACT (MESSAGE) */}
      <a href="/contact" className="card card-blue-light">
        <div className="card-header">
          <span className="icon">✉️</span>
          <div>
            <h2>Me contacter</h2>
            <p>Envoyer un message</p>
          </div>
        </div>
        <span className="cta">Écrire →</span>
      </a>

      {/* TÉLÉPHONE */}
      <div className="phone">
        <a href="tel:+33749028341">+33 7 49 02 83 41</a>
      </div>

      {/* LIENS SECONDAIRES */}
      <div className="footer-links">
        <a
          href="https://highlevel.business"
          target="_blank"
          rel="noopener noreferrer"
        >
          🌐 highlevel.business
        </a>
        <span>•</span>
        <a
          href="https://instagram.com/businesshighlevel"
          target="_blank"
          rel="noopener noreferrer"
        >
          📸 @businesshighlevel
        </a>
      </div>
    </div>
  );
};

export default BioLinks;
