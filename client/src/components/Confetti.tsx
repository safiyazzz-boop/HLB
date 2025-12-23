import { useEffect, useState } from 'react';

interface ConfettiPiece {
  id: number;
  left: number;
  delay: number;
  duration: number;
  color: string;
}

export function Confetti() {
  const [pieces, setPieces] = useState<ConfettiPiece[]>([]);

  useEffect(() => {
    // Générer les pièces de confettis
    const confettiPieces: ConfettiPiece[] = [];
    const colors = [
      '#004c85', // Bleu principal
      '#0066a1', // Bleu clair
      '#00c4ea', // Cyan
      '#FFD700', // Or
      '#FF6B6B', // Rouge
      '#4ECDC4', // Turquoise
      '#95E1D3', // Menthe
      '#F38181', // Rose
    ];

    for (let i = 0; i < 50; i++) {
      confettiPieces.push({
        id: i,
        left: Math.random() * 100,
        delay: Math.random() * 0.5,
        duration: 2 + Math.random() * 1,
        color: colors[Math.floor(Math.random() * colors.length)],
      });
    }

    setPieces(confettiPieces);

    // Nettoyer après l'animation
    const timer = setTimeout(() => {
      setPieces([]);
    }, 3500);

    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden">
      {pieces.map((piece) => (
        <div
          key={piece.id}
          className="absolute w-2 h-2 rounded-full animate-confetti"
          style={{
            left: `${piece.left}%`,
            top: '-10px',
            backgroundColor: piece.color,
            animation: `confetti-fall ${piece.duration}s linear ${piece.delay}s forwards`,
            boxShadow: `0 0 10px ${piece.color}`,
          }}
        />
      ))}

      <style>{`
        @keyframes confetti-fall {
          to {
            transform: translateY(100vh) rotate(360deg);
            opacity: 0;
          }
        }

        @keyframes confetti-spin {
          to {
            transform: rotateZ(360deg);
          }
        }

        .animate-confetti {
          animation: confetti-fall 2.5s ease-in forwards;
        }
      `}</style>
    </div>
  );
}
