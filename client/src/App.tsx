import { useEffect } from "react";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import Home from "./pages/Home";
import Ebook from "./pages/Ebook";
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
import AdminReminders from './pages/AdminReminders';
import AdminNotifications from './pages/AdminNotifications';
import AdminReporting from './pages/AdminReporting';
import AdminAccounts from './pages/AdminAccounts';
import AdminRegister from './pages/AdminRegister';
import AdminVerifyEmail from './pages/AdminVerifyEmail';
import AdminForgotPassword from './pages/AdminForgotPassword';
import AdminResetPassword from './pages/AdminResetPassword';
import AdminChangePassword from './pages/AdminChangePassword';
import AdminDocuments from './pages/AdminDocuments';
import DocumentDownload from './pages/DocumentDownload';
import BioLinks from './pages/BioLinks';
import { Search } from './pages/Search';

function Router() {
  // make sure to consider if you need authentication for certain routes
  return (
    <Switch>
      <Route path={"/"} component={Home} />
      <Route path={"/ebook"} component={Ebook} />
      <Route path={"/bio"} component={BioLinks} />
      <Route path={"/search"} component={Search} />
      <Route path={"/document/:token"} component={DocumentDownload} />
      <Route path={"/masterclass-success"} component={MasterclassSuccess} />
      <Route path={"/appointment-success"} component={AppointmentSuccess} />
      <Route path={"/admin/login"} component={AdminLogin} />
      <Route path={"/admin/register"} component={AdminRegister} />
      <Route path={"/admin/verify-email"} component={AdminVerifyEmail} />
      <Route path={"/admin/forgot-password"} component={AdminForgotPassword} />
      <Route path={"/admin/reset-password"} component={AdminResetPassword} />
      <Route path={"/admin/change-password"} component={AdminChangePassword} />
      <Route path={"/admin"} component={AdminDashboard} />
      <Route path={"/admin/prospects"} component={AdminProspects} />
      <Route path={"/admin/masterclass"} component={AdminMasterclass} />
      <Route path={"/admin/ebooks"} component={AdminEbooks} />
      <Route path={"/admin/analytics"} component={AdminAnalytics} />
      <Route path={"/admin/settings"} component={AdminSettings} />
      <Route path={"/admin/payments"} component={AdminPayments} />
      <Route path={"/admin/reminders"} component={AdminReminders} />
      <Route path={"/admin/notifications"} component={AdminNotifications} />
      <Route path={"/admin/accounts"} component={AdminAccounts} />
      <Route path={"/admin/documents"} component={AdminDocuments} />
      <Route path={"/admin/reporting"} component={AdminReporting} />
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
      document.removeEventListener('load', handleHashOnLoad);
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
