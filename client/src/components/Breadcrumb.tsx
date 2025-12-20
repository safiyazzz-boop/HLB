import { ChevronRight, Home } from "lucide-react";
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
    <nav className="bg-gray-50 border-b border-gray-200 py-3 px-4 md:px-0">
      <div className="container flex items-center gap-2 text-sm text-gray-600">
        {/* Home Link */}
        <button
          onClick={() => setLocation("/")}
          className="flex items-center gap-1 text-gray-700 hover:text-[#00c4ea] transition"
        >
          <Home size={16} />
          <span className="hidden md:inline">Accueil</span>
        </button>

        {/* Breadcrumb Items */}
        {items.map((item, index) => (
          <div key={index} className="flex items-center gap-2">
            <ChevronRight size={16} className="text-gray-400" />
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
    </nav>
  );
}
