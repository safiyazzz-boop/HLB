import { GraduationCap } from 'lucide-react';

interface MasterclassCardProps {
  title: string;
  subtitle: string;
  date1: string;
  date2: string;
  link1: string;
  link2: string;
  onDate1Click?: () => void;
  onDate2Click?: () => void;
}

export function MasterclassCard({
  title,
  subtitle,
  date1,
  date2,
  link1,
  link2,
  onDate1Click,
  onDate2Click,
}: MasterclassCardProps) {
  const handleDate1Click = () => {
    if (onDate1Click) {
      onDate1Click();
    } else if (link1) {
      window.open(link1, '_blank');
    }
  };

  const handleDate2Click = () => {
    if (onDate2Click) {
      onDate2Click();
    } else if (link2) {
      window.open(link2, '_blank');
    }
  };

  return (
    <div className="bg-orange-500 rounded-2xl p-6 text-white shadow-lg">
      <div className="flex items-center gap-3 mb-4">
        <GraduationCap size={32} className="text-white" />
        <div>
          <h3 className="text-2xl font-bold">{title}</h3>
          <p className="text-sm opacity-90">{subtitle}</p>
        </div>
      </div>
      
      <div className="bg-white bg-opacity-20 rounded-xl p-4 mt-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-white">
            <span className="text-xl">📅</span>
            <span className="font-semibold">{date1}</span>
          </div>
          <button
            onClick={handleDate1Click}
            className="bg-orange-500 hover:bg-orange-600 text-white font-bold py-2 px-6 rounded-full transition-colors whitespace-nowrap"
          >
            S'inscrire →
          </button>
          <button
            onClick={handleDate2Click}
            className="bg-orange-500 hover:bg-orange-600 text-white font-bold py-2 px-6 rounded-full transition-colors whitespace-nowrap"
          >
            {date2} →
          </button>
        </div>
      </div>
    </div>
  );
}
