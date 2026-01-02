import { Linkedin, Instagram, Mail } from "lucide-react";
import { NewsletterSignup } from "./NewsletterSignup";

interface FooterProps {
  onContactClick?: () => void;
}

export default function Footer({ onContactClick }: FooterProps) {
  return (
    <footer className="bg-[#004c85] text-white">
      {/* Main Footer Content */}
      <div className="container py-12 md:py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 md:gap-12">
          {/* Logo Section */}
          <div className="flex flex-col items-center md:items-start text-center md:text-left">
            <img src="/logo-colored.png" alt="High Level Business" className="h-16 md:h-20 w-auto mb-4" />
            <h3 className="text-lg md:text-xl font-bold mb-3">High<span className="text-[#00c4ea]">Level</span></h3>
            <p className="text-sm md:text-base italic text-blue-100 leading-tight">
              Prendre le temps d'optimiser son<br />business peut changer une trajectoire
            </p>
          </div>

          {/* Contact Section */}
          <div className="text-center md:text-left">
            <h4 className="text-lg font-semibold mb-6">Contact</h4>
            <ul className="space-y-3 text-blue-100 text-sm">
              <li>
                <button 
                  onClick={onContactClick} 
                  className="hover:text-white cursor-pointer transition duration-300"
                >
                  Envoyer un message
                </button>
              </li>
              <li>
                <button 
                  onClick={onContactClick}
                  className="hover:text-white cursor-pointer transition duration-300"
                >
                  Prendre rendez-vous
                </button>
              </li>
              <li>
                Tél:{" "}
                <a href="tel:+33749028341" className="hover:text-white transition duration-300">
                  +33 7 49 02 83 41
                </a>
              </li>
              <li className="pt-3 flex gap-4 justify-center md:justify-start">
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
            <h4 className="text-lg font-semibold mb-6">Navigation</h4>
            <ul className="space-y-3 text-blue-100 text-sm">
              <li>
                <a href="/#services" className="hover:text-white transition duration-300">
                  Services
                </a>
              </li>
              <li>
                <a href="/#masterclass" className="hover:text-white transition duration-300">
                  Masterclass
                </a>
              </li>
              <li>
                <a href="/#faq" className="hover:text-white transition duration-300">
                  FAQ
                </a>
              </li>
            </ul>
          </div>

          {/* Newsletter Section */}
          <div className="text-center md:text-left">
            <div className="flex items-center justify-center md:justify-start gap-2 mb-4">
              <Mail className="w-5 h-5" />
              <h4 className="text-lg font-semibold">Newsletter</h4>
            </div>
            <p className="text-sm text-blue-100 mb-4">
              Recevez nos conseils et actualités directement dans votre boîte mail
            </p>
            <NewsletterSignup />
          </div>
        </div>

        {/* Divider */}
        <div className="border-t border-blue-400/30 mt-12 pt-8">
          <div className="text-center text-blue-100 text-sm space-y-2">
            <p>© 2025 High Level Business. Tous droits réservés.</p>
            <p>
              <a href="/privacy" className="hover:text-white transition duration-300">
                Politique de Confidentialité
              </a>
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
