import { Linkedin, Instagram } from "lucide-react";
import { NewsletterSignup } from "./NewsletterSignup";

interface FooterProps {
  onContactClick?: () => void; // conservé au cas où utilisé ailleurs, mais non utilisé ici
}

export default function Footer({ onContactClick }: FooterProps = {}) {
  return (
    <footer className="bg-[#004c85] text-white py-12 md:py-16">
      <div className="container">
        <div className="flex flex-col md:flex-row md:justify-between md:items-start gap-12 md:gap-16">
          {/* Logo + slogan */}
          <div className="flex flex-col items-center md:items-start text-center md:text-left">
            <img src="/logo-colored.png" alt="High Level Business" className="h-20 md:h-32 w-auto mb-6" />
            <p className="text-blue-100 text-sm md:text-base italic leading-tight max-w-xs">
              Prendre le temps d'optimiser son business peut changer une trajectoire
            </p>
          </div>

          {/* Contact */}
          <div className="text-center md:text-left">
            <h4 className="font-semibold mb-4 text-sm md:text-base">Contact</h4>
            <ul className="space-y-3 text-blue-100 text-sm">
              <li>
                <button onClick={onContactClick} className="hover:text-white cursor-pointer transition duration-300 hover:translate-x-1">
                  Prendre rendez-vous
                </button>
              </li>
              <li>
                Tél:{" "}
                <a href="tel:+33749028341" className="text-blue-100 hover:text-white transition duration-300">
                  +33 7 49 02 83 41
                </a>
              </li>
              <li className="pt-5 flex gap-6 justify-center md:justify-start">
                <a
                  href="https://www.linkedin.com/in/samantha-pierre-leandre/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-100 hover:text-[#00c4ea] transition"
                  aria-label="LinkedIn"
                >
                  <Linkedin className="w-6 h-6" />
                </a>
                <a
                  href="https://www.instagram.com/highlevel.business"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-100 hover:text-[#00c4ea] transition"
                  aria-label="Instagram"
                >
                  <Instagram className="w-6 h-6" />
                </a>
              </li>
            </ul>
          </div>

          {/* Navigation */}
          <div className="text-center md:text-left">
            <h4 className="font-semibold mb-4 text-sm md:text-base">Navigation</h4>
            <ul className="space-y-3 text-blue-100 text-sm">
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

          {/* Newsletter */}
          <div className="w-full max-w-md md:w-auto">
            <NewsletterSignup />
          </div>
        </div>

        {/* Ligne de séparation + copyright */}
        <div className="border-t border-blue-400/50 mt-12 pt-8 text-center text-blue-100 text-xs md:text-sm space-y-3">
          <p>© 2025 High Level Business. Tous droits réservés.</p>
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
