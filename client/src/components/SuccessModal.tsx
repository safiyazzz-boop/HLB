import { CheckCircle, X } from "lucide-react";
import { Button } from "@/components/ui/button";

interface SuccessModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  message: string;
  details?: Array<{
    label: string;
    value: string;
  }>;
  primaryAction?: {
    label: string;
    onClick: () => void;
  };
  secondaryAction?: {
    label: string;
    onClick: () => void;
  };
  type?: "masterclass" | "appointment" | "ebook"; // Determines color scheme
}

export default function SuccessModal({
  isOpen,
  onClose,
  title,
  message,
  details,
  primaryAction,
  secondaryAction,
  type = "masterclass",
}: SuccessModalProps) {
  if (!isOpen) return null;

  // Color schemes based on type
  const colorSchemes = {
    masterclass: {
      bg: "bg-orange-50",
      border: "border-orange-200",
      icon: "text-orange-500",
      button: "bg-orange-500 hover:bg-orange-600",
    },
    appointment: {
      bg: "bg-blue-50",
      border: "border-blue-200",
      icon: "text-blue-500",
      button: "bg-blue-500 hover:bg-blue-600",
    },
    ebook: {
      bg: "bg-green-50",
      border: "border-green-200",
      icon: "text-green-500",
      button: "bg-green-500 hover:bg-green-600",
    },
  };

  const colors = colorSchemes[type];

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className={`${colors.bg} border ${colors.border} rounded-lg shadow-xl max-w-md w-full`}>
        {/* Header */}
        <div className="flex items-start justify-between p-6 border-b border-gray-200">
          <div className="flex items-center gap-3">
            <CheckCircle className={`w-8 h-8 ${colors.icon}`} />
            <h2 className="text-xl font-bold text-gray-900">{title}</h2>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6">
          <p className="text-gray-700 mb-6">{message}</p>

          {/* Details */}
          {details && details.length > 0 && (
            <div className="bg-white rounded-lg p-4 mb-6 space-y-3">
              {details.map((detail, index) => (
                <div key={index} className="flex justify-between items-center">
                  <span className="text-gray-600 text-sm">{detail.label}</span>
                  <span className="font-semibold text-gray-900">{detail.value}</span>
                </div>
              ))}
            </div>
          )}

          {/* Actions */}
          <div className="flex gap-3">
            {primaryAction && (
              <Button
                onClick={primaryAction.onClick}
                className={`flex-1 ${colors.button} text-white`}
              >
                {primaryAction.label}
              </Button>
            )}
            {secondaryAction && (
              <Button
                onClick={secondaryAction.onClick}
                variant="outline"
                className="flex-1"
              >
                {secondaryAction.label}
              </Button>
            )}
            {!primaryAction && !secondaryAction && (
              <Button
                onClick={onClose}
                className={`w-full ${colors.button} text-white`}
              >
                Fermer
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
