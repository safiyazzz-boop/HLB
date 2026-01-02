import { Mail } from "lucide-react";

interface FooterProps {
  onContactClick?: () => void;
  onAppointmentClick?: () => void;
}

export default function Footer({ onContactClick, onAppointmentClick }: FooterProps) {
  return (
    <footer className="bg-[#004c85] text-white">
      {/* Main Footer Content */}
      <div className="container py-16 md:py-20">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12 mb-12">
          {/* Logo & Tagline Section */}
          <div className="flex flex-col items-center md:items-start">
            <img src="/logo-colored.png" alt="High Level Business" className="h-20 md:h-24 w-auto mb-4" />
            <p className="text-blue-100 text-sm italic leading-relaxed text-center md:text-left">
              Prendre le temps d'optimiser son business peut changer une trajectoire
            </p>
          </div>

          {/* Contact Section */}
          <div className="text-center md:text-left">
            <h4 className="font-semibold mb-6 text-base">Contact</h4>
            <ul className="space-y-3 text-blue-100 text-sm">
              <li>
                <span className="text-blue-100">
                  Envoyer un message
                </span>
              </li>
              <li>
                <span className="text-blue-100">
                  Prendre rendez-vous
                </span>
              </li>
              <li>
                <span className="text-blue-100">
                  Tél: +33 7 49 02 83 41
                </span>
              </li>
            </ul>
          </div>

          {/* Newsletter Section */}
          <div className="text-center md:text-left">
            <h4 className="font-semibold mb-6 text-base flex items-center gap-2 justify-center md:justify-start">
              <Mail className="w-5 h-5 text-[#00c4ea]" /> Newsletter
            </h4>
            <p className="text-blue-100 text-sm mb-4">
              Recevez nos conseils et actualités directement dans votre boîte mail
            </p>
            <div className="flex gap-2 flex-col md:flex-row">
              <input
                type="email"
                placeholder="Votre email"
                className="flex-1 px-4 py-2 rounded-lg text-gray-800 text-sm focus:outline-none"
                disabled
              />
              <button
                type="button"
                className="bg-gray-400 text-white px-6 py-2 rounded-lg font-semibold text-sm cursor-not-allowed whitespace-nowrap"
                disabled
              >
                S'inscrire
              </button>
            </div>
          </div>
        </div>

        {/* Divider */}
        <div className="border-t border-blue-400 pt-8 text-center text-blue-100 text-xs space-y-2">
          <p>&copy; 2025 High Level Business. Tous droits réservés.</p>
        </div>
      </div>
    </footer>
  );
}
