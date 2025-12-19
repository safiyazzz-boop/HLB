import { Dialog, DialogContent } from "@/components/ui/dialog";
import { X } from "lucide-react";
import { ReactNode } from "react";

interface BaseModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  headerColor: "blue" | "green"; // "blue" for appointments, "green" for ebook
  children: ReactNode;
}

export default function BaseModal({
  open,
  onOpenChange,
  title,
  headerColor,
  children,
}: BaseModalProps) {
  const headerBgColor = headerColor === "blue" ? "bg-[#004c85]" : "bg-[#379a00]";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl !p-0 !border-0 rounded-3xl overflow-visible">
        {/* Main container with relative positioning */}
        <div className="relative">
          {/* White background container - rounded bottom corners only */}
          <div className="bg-white rounded-b-3xl px-8 pb-8 pt-32">
            {/* Blue/Green header overlay - positioned absolutely at top, overlapping white */}
            <div
              className={`${headerBgColor} rounded-t-3xl px-8 py-6 flex items-center justify-between absolute top-0 left-0 right-0 z-20`}
              style={{ borderRadius: "24px 24px 0 0" }}
            >
              <h2 className="text-2xl font-bold text-white">{title}</h2>
              <button
                onClick={() => onOpenChange(false)}
                className="text-white hover:text-gray-200 transition flex-shrink-0"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            {/* Content area */}
            <div className="relative z-0">
              {children}
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
