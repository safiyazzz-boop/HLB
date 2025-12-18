import { Linkedin, Instagram } from "lucide-react";

interface FooterProps {
  onContactClick?: () => void;
  onAppointmentClick?: () => void;
}

export default function Footer({ onContactClick, onAppointmentClick }: FooterProps) {
  return (
    <footer className="bg-[#004c85] text-white py-12 md:py-16">
      <div className="container">
        <div className="flex flex-col md:flex-row justify-start items-start gap-8 md:gap-16 mb-8">
          {/* Logo Section */}
          <div className="w-full md:w-auto flex-shrink-0">
            <div className="flex flex-col items-start gap-3">
              <img src="/logoHighLeveleBusiness-long.png" alt="High Level Business" className="h-14 md:h-16 w-auto flex-shrink-0" />
              <p className="text-blue-100 text-xs italic leading-tight max-w-xs">
                Prendre le temps d'optimiser son business<br />peut changer toute une trajectoire.
              </p>
              {/* Social Media Icons */}
              <div className="flex gap-4 mt-4">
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
              </div>
            </div>
          </div>

          {/* Contact Section */}
          <div className="w-full md:w-auto flex-1">
            <h4 className="font-semibold mb-4 text-sm md:text-base">Contact</h4>
            <ul className="space-y-2 text-blue-100 text-sm">
              <li>
                <button onClick={onContactClick} className="hover:text-white cursor-pointer transition">
                  Envoyer un message
                </button>
              </li>
              <li>
                <button onClick={onAppointmentClick} className="hover:text-white cursor-pointer transition">
                  Prendre rendez-vous
                </button>
              </li>
              <li>
                Tél:{" "}
                <a href="tel:+33749028341" className="hover:text-white transition">
                  +33 7 49 02 83 41
                </a>
              </li>
            </ul>
          </div>

          {/* Navigation Section */}
          <div className="w-full md:w-auto flex-1">
            <h4 className="font-semibold mb-4 text-sm md:text-base">Navigation</h4>
            <ul className="space-y-2 text-blue-100 text-sm">
              <li>
                <a href="/#services" className="hover:text-white transition">
                  Services
                </a>
              </li>
              <li>
                <a href="/#masterclass" className="hover:text-white transition">
                  Masterclass
                </a>
              </li>
              <li>
                <a href="/#faq" className="hover:text-white transition">
                  FAQ
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Divider */}
        <div className="border-t border-blue-400 pt-6 md:pt-8 text-center text-blue-100 text-xs md:text-sm">
          <p>&copy; 2025 High Level Business. Tous droits réservés.</p>
        </div>
      </div>
    </footer>
  );
}
