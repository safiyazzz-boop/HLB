import { Linkedin, Instagram } from "lucide-react";
import { NewsletterSignup } from "./NewsletterSignup";

/**
 * FOOTER FINAL - VERSION FIXE
 * ============================
 * Ce composant Footer a été finalisé avec les spécifications suivantes:
 * 
 * LOGO SECTION:
 * - Logo height: h-20 (mobile) / h-32 (desktop)
 * - Logo + subtitle spacing: gap-4 (mobile) / gap-5 (desktop)
 * - Logo block offset: -mt-5 (-20px) - FIXED POSITION, DO NOT MODIFY
 * - Subtitle text: italic, centered, max-width xs
 * 
 * LAYOUT:
 * - Desktop: flex-row with justify-around, items-start
 * - Mobile: flex-col with items-center
 * - Gap between sections: gap-8 (mobile) / gap-0 (desktop)
 * 
 * COLORS:
 * - Background: #004c85 (dark blue)
 * - Text: white
 * - Secondary text: blue-100
 * - Hover: white / #00c4ea
 * 
 * SPACING:
 * - Padding: py-12 (mobile) / py-16 (desktop)
 * - Divider padding: pt-6 (mobile) / pt-8 (desktop)
 * 
 * ⚠️ DO NOT MODIFY THESE SPECIFICATIONS WITHOUT EXPLICIT REQUEST
 * Any changes to this footer must be documented and approved.
 */

interface FooterProps {
  onContactClick?: () => void;
  onAppointmentClick?: () => void;
}

export default function Footer({ onContactClick, onAppointmentClick }: FooterProps) {
  return (
    <footer className="bg-[#004c85] text-white py-12 md:py-16">
      <div className="container">
        <div className="flex flex-col items-center md:flex-row md:justify-around md:items-start gap-8 md:gap-0 mb-8">
          {/* Logo Section */}
          <div className="flex flex-col items-center gap-4 md:gap-5 -mt-5">
            <img src="/logo-colored.png" alt="High Level Business" className="h-20 md:h-32 w-auto flex-shrink-0" />
            <p className="text-blue-100 text-sm md:text-base italic leading-tight text-center max-w-xs">
              Prendre le temps d'optimiser son<br />business peut changer une trajectoire
            </p>
          </div>

          {/* Contact Section */}
          <div className="text-center md:text-left">
            <h4 className="font-semibold mb-4 text-sm md:text-base">Contact</h4>
            <ul className="space-y-2 text-blue-100 text-sm">
              <li>
                <button onClick={onContactClick} className="hover:text-white cursor-pointer transition duration-300 hover:translate-x-1">
                  Envoyer un message
                </button>
              </li>
              <li>
                <button onClick={onAppointmentClick} className="hover:text-white cursor-pointer transition duration-300 hover:translate-x-1">
                  Prendre rendez-vous
                </button>
              </li>
              <li>
                Tél:{" "}
                <a href="tel:+33749028341" className="hover:text-white transition duration-300 hover:translate-x-1">
                  +33 7 49 02 83 41
                </a>
              </li>
              <li className="pt-3 flex gap-4 justify-center">
                <a
                  href="https://www.linkedin.com/in/samantha-pierre-leandre/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-100 hover:text-[#00c4ea] transition"
                  aria-label="LinkedIn"
                >
                  <Linkedin className="w-5 h-5" />
                </a>
                <a
                  href="https://www.instagram.com/highlevel.business"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-100 hover:text-[#00c4ea] transition"
                  aria-label="Instagram"
                >
                  <Instagram className="w-5 h-5" />
                </a>
              </li>
            </ul>
          </div>

          {/* Navigation Section */}
          <div className="text-center md:text-left">
            <h4 className="font-semibold mb-4 text-sm md:text-base">Navigation</h4>
            <ul className="space-y-2 text-blue-100 text-sm">
              <li>
                <a href="/#services" className="hover:text-white transition duration-300 hover:translate-x-1">
                  Services
                </a>
              </li>
              <li>
                <a href="/#masterclass" className="hover:text-white transition duration-300 hover:translate-x-1">
                  Masterclass
                </a>
              </li>
              <li>
                <a href="/#faq" className="hover:text-white transition duration-300 hover:translate-x-1">
                  FAQ
                </a>
              </li>
            </ul>
          </div>

          {/* Newsletter Section */}
          <div className="w-full md:w-auto">
            <NewsletterSignup />
          </div>
        </div>

        {/* Divider */}
        <div className="border-t border-blue-400 pt-6 md:pt-8 text-center text-blue-100 text-xs md:text-sm space-y-2">
          <p>&copy; 2025 High Level Business. Tous droits réservés.</p>
          <p>
            <a href="/privacy" className="hover:text-white transition duration-300 hover:underline">
              Politique de Confidentialité
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
