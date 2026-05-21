import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import { AnimatePresence } from "framer-motion";

import Home from "./pages/Home";
import MergePDF from "./pages/MergePDF";
import ImageToPDF from "./pages/ImageToPDF";
import CompressPDF from "./pages/CompressPDF";
import { InstallBanner } from "./components/InstallBanner";
import { useInstallPrompt } from "./hooks/useInstallPrompt";

const queryClient = new QueryClient();

function Router() {
  return (
    <AnimatePresence mode="wait">
      <Switch>
        <Route path="/" component={Home} />
        <Route path="/merge" component={MergePDF} />
        <Route path="/image-to-pdf" component={ImageToPDF} />
        <Route path="/compress" component={CompressPDF} />
        <Route component={NotFound} />
      </Switch>
    </AnimatePresence>
  );
}

function App() {
  const { showBanner, handleInstall, handleDismiss } = useInstallPrompt();

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <div className="min-h-[100dvh] w-full flex justify-center bg-background text-foreground font-sans">
            <div className="w-full max-w-[480px] bg-card sm:shadow-xl sm:border-x border-border/50 relative overflow-hidden">
              <Router />
            </div>
          </div>

          {/* Install banner — fixed overlay, clear of the card's overflow:hidden */}
          <InstallBanner
            show={showBanner}
            onInstall={handleInstall}
            onDismiss={handleDismiss}
          />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
