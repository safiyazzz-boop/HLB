import { useEffect } from "react";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import Home from "./pages/Home";
import FAQ from "./pages/FAQ";
import { ReferralPage } from "./pages/Referral";
import AdminDashboard from "./pages/AdminDashboard";
import AdminMasterclasses from "./pages/AdminMasterclasses";
import AdminEbooks from "./pages/AdminEbooks";
import EbookThankYou from "./pages/EbookThankYou";
import AppointmentThankYou from "./pages/AppointmentThankYou";
import MasterclassThankYou from "./pages/MasterclassThankYou";
import MasterclassSuccess from "./pages/MasterclassSuccess";
import MasterclassCancel from "./pages/MasterclassCancel";
import MasterclassFeedback from "./pages/MasterclassFeedback";
import AdminFeedback from "./pages/AdminFeedback";
import AdminAppointments from "./pages/AdminAppointments";
import Privacy from "./pages/Privacy";

function Router() {
  // make sure to consider if you need authentication for certain routes
  return (
    <Switch>
      <Route path={"/"} component={Home} />
      <Route path={"/faq"} component={FAQ} />
      <Route path={"/referral"} component={ReferralPage} />
      <Route path={"/admin"} component={AdminDashboard} />
      <Route path={"/admin/masterclasses"} component={AdminMasterclasses} />
      <Route path={"/admin/ebooks"} component={AdminEbooks} />
      <Route path={"/ebook-thank-you"} component={EbookThankYou} />
      <Route path={"/appointment-thank-you"} component={AppointmentThankYou} />
      <Route path={"/masterclass-thank-you"} component={MasterclassThankYou} />
      <Route path={"/masterclass-success"} component={MasterclassSuccess} />
      <Route path={"/masterclass-cancel"} component={MasterclassCancel} />
      <Route path={"/masterclass-feedback"} component={MasterclassFeedback} />
      <Route path={"/admin/feedback"} component={AdminFeedback} />
      <Route path={"/admin/appointments"} component={AdminAppointments} />
      <Route path={"/privacy"} component={Privacy} />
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
