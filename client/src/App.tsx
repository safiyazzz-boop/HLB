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
