import { ChevronRight } from "lucide-react";
import { useLocation } from "wouter";

interface BreadcrumbItem {
  label: string;
  href?: string;
}

interface BreadcrumbProps {
  items: BreadcrumbItem[];
}

export default function Breadcrumb({ items }: BreadcrumbProps) {
  const [, setLocation] = useLocation();

  return (
    <nav className="bg-gray-50 border-b border-gray-200 py-3">
      <div className="container">
        <div className="flex items-center gap-2 text-sm text-gray-600">
          {items.map((item, index) => (
            <div key={index} className="flex items-center gap-2">
              {index > 0 && <ChevronRight className="w-4 h-4 text-gray-400" />}
              {item.href ? (
                <button
                  onClick={() => setLocation(item.href!)}
                  className="text-[#004c85] hover:text-[#00c4ea] transition font-medium"
                >
                  {item.label}
                </button>
              ) : (
                <span className="text-gray-700 font-medium">{item.label}</span>
              )}
            </div>
          ))}
        </div>
      </div>
    </nav>
  );
}
