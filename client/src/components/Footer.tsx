import { useState } from "react";

interface FooterProps {
  onContactClick?: () => void;
  onAppointmentClick?: () => void;
}

export default function Footer({ onContactClick, onAppointmentClick }: FooterProps) {
  return (
    <footer className="bg-[#004c85] text-white py-16">
      <div className="container">
        <div className="flex flex-col md:flex-row justify-between items-center gap-12 mb-8">
          <div className="flex gap-4 items-center flex-shrink-0">
            <div className="flex flex-col items-center gap-3">
              <img src="/logoHighLeveleBusiness-long.png" alt="High Level Business" className="h-20 w-auto flex-shrink-0" />
              <p className="text-blue-100 text-xs italic leading-tight max-w-xs text-center">
                Prendre le temps d'optimiser son business<br />peut changer toute une trajectoire.
              </p>
            </div>
          </div>
          <div>
            <h4 className="font-semibold mb-4">Contact</h4>
            <ul className="space-y-2 text-blue-100">
              <li><button onClick={onContactClick} className="hover:text-white cursor-pointer">Envoyer un message</button></li>
              <li><button onClick={onAppointmentClick} className="hover:text-white cursor-pointer">Prendre rendez-vous</button></li>
              <li>Tél: <a href="tel:+33749028341" className="hover:text-white">+33 7 49 02 83 41</a></li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold mb-4">Navigation</h4>
            <ul className="space-y-2 text-blue-100">
              <li><a href="/#services" className="hover:text-white">Services</a></li>
              <li><a href="/#masterclass" className="hover:text-white">Masterclass</a></li>
              <li><a href="/#faq" className="hover:text-white">FAQ</a></li>
            </ul>
          </div>
        </div>
        <div className="border-t border-blue-400 pt-8 text-center text-blue-100">
          <p>&copy; 2025 High Level Business. Tous droits réservés.</p>
        </div>
      </div>
    </footer>
  );
}
