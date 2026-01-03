import { ReactNode } from "react";
import { LucideIcon } from "lucide-react";

interface InfoItem {
  text: string;
}

interface InfoSectionProps {
  title: string;
  icon?: LucideIcon;
  items: InfoItem[];
  type?: "masterclass" | "appointment" | "ebook";
  children?: ReactNode;
}

export default function InfoSection({
  title,
  icon: Icon,
  items,
  type = "masterclass",
  children,
}: InfoSectionProps) {
  // Color schemes based on type
  const colorSchemes = {
    masterclass: {
      bg: "bg-orange-50",
      border: "border-orange-200",
      title: "text-orange-600",
      text: "text-orange-900",
    },
    appointment: {
      bg: "bg-blue-50",
      border: "border-blue-200",
      title: "text-blue-600",
      text: "text-blue-900",
    },
    ebook: {
      bg: "bg-green-50",
      border: "border-green-200",
      title: "text-green-600",
      text: "text-green-900",
    },
  };

  const colors = colorSchemes[type];

  return (
    <div className={`${colors.bg} border-l-4 ${colors.border} rounded-lg p-6`}>
      <div className="flex items-center gap-3 mb-4">
        {Icon && <Icon className={`w-5 h-5 ${colors.title}`} />}
        <h3 className={`text-lg font-bold ${colors.title}`}>{title}</h3>
      </div>

      <ul className="space-y-2">
        {items.map((item, index) => (
          <li key={index} className={`flex items-start gap-3 text-sm ${colors.text}`}>
            <span className="text-lg leading-none">•</span>
            <span>{item.text}</span>
          </li>
        ))}
      </ul>

      {children && <div className="mt-4 pt-4 border-t border-gray-200">{children}</div>}
    </div>
  );
}
