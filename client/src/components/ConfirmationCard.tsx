import { ReactNode } from "react";

interface ConfirmationDetail {
  label: string;
  value: string | ReactNode;
}

interface ConfirmationCardProps {
  title: string;
  details: ConfirmationDetail[];
  type?: "masterclass" | "appointment" | "ebook";
  children?: ReactNode;
}

export default function ConfirmationCard({
  title,
  details,
  type = "masterclass",
  children,
}: ConfirmationCardProps) {
  // Color schemes based on type
  const colorSchemes = {
    masterclass: {
      bg: "bg-orange-50",
      border: "border-orange-200",
      title: "text-orange-600",
      label: "text-orange-900",
    },
    appointment: {
      bg: "bg-blue-50",
      border: "border-blue-200",
      title: "text-blue-600",
      label: "text-blue-900",
    },
    ebook: {
      bg: "bg-green-50",
      border: "border-green-200",
      title: "text-green-600",
      label: "text-green-900",
    },
  };

  const colors = colorSchemes[type];

  return (
    <div className={`${colors.bg} border-l-4 ${colors.border} rounded-lg p-6`}>
      <h3 className={`text-lg font-bold ${colors.title} mb-4`}>{title}</h3>

      <div className="space-y-3">
        {details.map((detail, index) => (
          <div key={index} className="flex justify-between items-start">
            <span className={`text-sm font-medium ${colors.label}`}>
              {detail.label}
            </span>
            <span className="font-semibold text-gray-900 text-right">
              {detail.value}
            </span>
          </div>
        ))}
      </div>

      {children && <div className="mt-6 pt-6 border-t border-gray-200">{children}</div>}
    </div>
  );
}
