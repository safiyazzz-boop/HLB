import { useEffect } from "react";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import { ProtectedRoute } from "./components/ProtectedRoute";
import Home from "./pages/Home";
import { MasterclassSuccess } from "./pages/MasterclassSuccess";
import { AppointmentSuccess } from "./pages/AppointmentSuccess";
import AdminLogin from "./pages/AdminLogin";
import AdminDashboard from "./pages/AdminDashboard";
import AdminProspects from "./pages/AdminProspects";
import AdminMasterclass from "./pages/AdminMasterclass";
import AdminEbooks from "./pages/AdminEbooks";
import AdminAnalytics from "./pages/AdminAnalytics";
import AdminSettings from "./pages/AdminSettings";
import AdminPayments from "./pages/AdminPayments";
import AdminReminders from "./pages/AdminReminders";
import AdminNotifications from "./pages/AdminNotifications";

function Router() {
  // make sure to consider if you need authentication for certain routes
  return (
    <Switch>
      <Route path={"/"} component={Home} />
      <Route path={"/masterclass-success"} component={MasterclassSuccess} />
      <Route path={"/appointment-success"} component={AppointmentSuccess} />
      <Route path={"/admin/login"} component={AdminLogin} />
      <Route path={"/admin"} >
        {() => (
          <ProtectedRoute requiredRole="admin">
            <AdminDashboard />
          </ProtectedRoute>
        )}
      </Route>
      <Route path={"/admin/prospects"} >
        {() => (
          <ProtectedRoute requiredRole="admin">
            <AdminProspects />
          </ProtectedRoute>
        )}
      </Route>
      <Route path={"/admin/masterclass"} >
        {() => (
          <ProtectedRoute requiredRole="admin">
            <AdminMasterclass />
          </ProtectedRoute>
        )}
      </Route>
      <Route path={"/admin/ebooks"} >
        {() => (
          <ProtectedRoute requiredRole="admin">
            <AdminEbooks />
          </ProtectedRoute>
        )}
      </Route>
      <Route path={"/admin/analytics"} >
        {() => (
          <ProtectedRoute requiredRole="admin">
            <AdminAnalytics />
          </ProtectedRoute>
        )}
      </Route>
      <Route path={"/admin/settings"} >
        {() => (
          <ProtectedRoute requiredRole="admin">
            <AdminSettings />
          </ProtectedRoute>
        )}
      </Route>
      <Route path={"/admin/payments"} >
        {() => (
          <ProtectedRoute requiredRole="admin">
            <AdminPayments />
          </ProtectedRoute>
        )}
      </Route>
      <Route path={"/admin/reminders"} >
        {() => (
          <ProtectedRoute requiredRole="admin">
            <AdminReminders />
          </ProtectedRoute>
        )}
      </Route>
      <Route path={"/admin/notifications"} >
        {() => (
          <ProtectedRoute requiredRole="admin">
            <AdminNotifications />
          </ProtectedRoute>
        )}
      </Route>
      <Route path={"/404"} component={NotFound} />
      {/* Final fallback route */}
      <Route component={NotFound} />
    </Switch>
  );
}

// NOTE: About Theme
// - First choose a default theme according to your design style (dark or light bg), than change color palette in index.css
//   to keep consistent foreground/background color across components
// - If you want to make theme switchable, pass `switchable` ThemeProvider and use `useTheme` hook

function App() {
  useEffect(() => {
    // Handle anchor scroll offset
    const handleAnchorClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (target.tagName === 'A' && target.getAttribute('href')?.startsWith('#')) {
        const hash = target.getAttribute('href');
        if (hash) {
          e.preventDefault();
          const element = document.querySelector(hash);
          if (element) {
            const offset = 80; // Offset en pixels pour laisser de l'espace au-dessus
            const elementPosition = element.getBoundingClientRect().top + window.scrollY;
            window.scrollTo({
              top: elementPosition - offset,
              behavior: 'smooth',
            });
          }
        }
      }
    };

    // Handle hash on page load
    const handleHashOnLoad = () => {
      const hash = window.location.hash;
      if (hash) {
        setTimeout(() => {
          const element = document.querySelector(hash);
          if (element) {
            const offset = 80;
            const elementPosition = element.getBoundingClientRect().top + window.scrollY;
            window.scrollTo({
              top: elementPosition - offset,
              behavior: 'smooth',
            });
          }
        }, 100);
      }
    };

    document.addEventListener('click', handleAnchorClick);
    window.addEventListener('load', handleHashOnLoad);
    handleHashOnLoad();

    return () => {
      document.removeEventListener('click', handleAnchorClick);
      window.removeEventListener('load', handleHashOnLoad);
    };
  }, []);

  return (
    <ErrorBoundary>
      <ThemeProvider
        defaultTheme="light"
        // switchable
      >
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
