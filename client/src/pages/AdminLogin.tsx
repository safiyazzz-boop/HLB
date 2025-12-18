import { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Lock, AlertCircle } from "lucide-react";

export default function AdminLogin() {
  const [, setLocation] = useLocation();
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    // Simulate login delay
    await new Promise(resolve => setTimeout(resolve, 500));

    // Check password (Admin_HLB)
    if (password === "Admin_HLB") {
      // Store auth token in localStorage
      localStorage.setItem("adminAuth", "true");
      localStorage.setItem("adminLoginTime", new Date().toISOString());
      setLocation("/admin");
    } else {
      setError("Mot de passe incorrect. Veuillez reessayer.");
      setPassword("");
    }

    setIsLoading(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#004c85] to-[#0087b2] flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Card */}
        <div className="bg-white rounded-lg shadow-2xl p-8 md:p-12">
          {/* Logo */}
          <div className="flex justify-center mb-8">
            <img src="/logoHighLeveleBusiness-long.png" alt="High Level Business" className="h-16 w-auto" />
          </div>

          {/* Title */}
          <h1 className="text-3xl font-bold text-center text-[#004c85] mb-2">
            Tableau de Bord Admin
          </h1>
          <p className="text-center text-gray-600 mb-8">
            Connectez-vous pour acceder aux statistiques
          </p>

          {/* Error Message */}
          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
              <p className="text-sm text-red-600">{error}</p>
            </div>
          )}

          {/* Login Form */}
          <form onSubmit={handleLogin} className="space-y-6">
            {/* Password Field */}
            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-2">
                Mot de passe
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                <input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Entrez le mot de passe"
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#004c85] focus:border-transparent transition"
                  disabled={isLoading}
                  autoFocus
                />
              </div>
            </div>

            {/* Submit Button */}
            <Button
              type="submit"
              disabled={isLoading || !password}
              className="w-full bg-[#004c85] hover:bg-[#0087b2] text-white py-3 rounded-lg font-semibold transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? "Connexion en cours..." : "Se Connecter"}
            </Button>
          </form>

          {/* Info Message */}
          <div className="mt-8 p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <p className="text-xs text-blue-600 text-center">
              <strong>Acces reserve</strong> aux administrateurs de High Level Business
            </p>
          </div>

          {/* Back Link */}
          <div className="mt-6 text-center">
            <button
              onClick={() => setLocation("/")}
              className="text-sm text-[#004c85] hover:text-[#0087b2] transition font-medium"
            >
              Retour a l'accueil
            </button>
          </div>
        </div>

        {/* Footer Info */}
        <div className="mt-8 text-center text-white text-sm">
          <p>&copy; 2025 High Level Business. Tous droits reserves.</p>
        </div>
      </div>
    </div>
  );
}
