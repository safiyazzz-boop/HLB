import { GraduationCap } from 'lucide-react';

interface HoldingMasterclassCardProps {
  title: string;
  subtitle: string;
  buttonText: string;
  onClick?: () => void;
}

export function HoldingMasterclassCard({
  title,
  subtitle,
  buttonText,
  onClick,
}: HoldingMasterclassCardProps) {
  return (
    <div className="bg-orange-500 rounded-2xl p-6 text-white shadow-lg">
      <div className="flex items-center gap-3 mb-4">
        <GraduationCap size={32} className="text-white" />
        <div>
          <h3 className="text-2xl font-bold">{title}</h3>
          <p className="text-sm opacity-90">{subtitle}</p>
        </div>
      </div>
      
      <div className="bg-white bg-opacity-10 rounded-xl p-4 mt-4">
        <div className="flex justify-end">
          <button
            onClick={onClick}
            className="bg-orange-500 hover:bg-orange-600 text-white font-bold py-2 px-6 rounded-full transition-colors"
          >
            {buttonText} →
          </button>
        </div>
      </div>
    </div>
  );
}
