import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import { X } from "lucide-react";
import { useEffect, useState } from "react";
import Index from "./pages/Index";
import About from "./pages/About";
import Projects from "./pages/Projects";
import Services from "./pages/Services";
import News from "./pages/News";
import Downloads from "./pages/Downloads";
import Contact from "./pages/Contact";
import Training from "./pages/Training";
import RTI from "./pages/RTI";
import PrivacyPolicy from "./pages/PrivacyPolicy";
import TermsOfUse from "./pages/TermsOfUse";
import AdminDashboard from "./pages/admin/Dashboard";
import NotFound from "./pages/NotFound";
import peimaLogo from "./assets/peima logo.png";
import { API_BASE_URL } from "@/lib/apiBaseUrl";

const queryClient = new QueryClient();

interface StartupModalContent {
  title: string;
  description: string;
  linkText: string;
  linkUrl: string;
}

function StartupModal() {
  const location = useLocation();
  const [open, setOpen] = useState(() => !location.pathname.startsWith("/admin"));
  const [modalContent, setModalContent] = useState<StartupModalContent>({
    title: "PSSP Spell-XI Result",
    description: "Click on the link below to check your results.",
    linkText: "https://peima.pesrp.edu.pk/user/login/appstatus",
    linkUrl: "https://peima.pesrp.edu.pk/user/login/appstatus",
  });
  const [activeModals, setActiveModals] = useState<StartupModalContent[]>([]);
  const [activeModalLoaded, setActiveModalLoaded] = useState(false);

  useEffect(() => {
    fetchStartupModal();
  }, []);

  const fetchStartupModal = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/home-modals/active`);
      if (response.ok) {
        const data = await response.json();
        if (Array.isArray(data) && data.length > 0) {
          setActiveModals(data);
          setActiveModalLoaded(true);
          return;
        }
      }
    } catch (error) {
      console.error("Error fetching active home modals:", error);
    }

    fetchStartupModalSettings();
  };

  const fetchStartupModalSettings = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/settings`);
      if (!response.ok) return;

      const data = await response.json();
      if (!activeModalLoaded) {
        setModalContent((prev) => ({
          title: data.startupModalTitle || prev.title,
          description: data.startupModalDescription || prev.description,
          linkText: data.startupModalLinkText || prev.linkText,
          linkUrl: data.startupModalLinkUrl || prev.linkUrl,
        }));
      }
    } catch (error) {
      console.error("Error fetching startup modal settings:", error);
    }
  };

  if (!open || location.pathname.startsWith("/admin")) {
    return null;
  }

  const modalItems = activeModals.length > 0 ? activeModals : [modalContent];

  return (
    <div className="fixed inset-0 z-[9999] bg-black/70 flex items-start justify-center p-3 md:p-4 pt-8 md:pt-12">
      <div className="relative w-full max-w-2xl max-h-[calc(100vh-4rem)] bg-white rounded-xl overflow-hidden shadow-2xl">
        <button
          onClick={() => setOpen(false)}
          className="absolute top-3 right-3 z-50 bg-white rounded-full p-1.5 hover:bg-red-50 transition-colors shadow-lg hover:shadow-xl border-2 border-primary"
          title="Close modal"
        >
          <X className="h-5 w-5 text-foreground" strokeWidth={3} />
        </button>

        <div className="p-5 md:p-6 space-y-6 bg-gradient-to-b from-white to-blue-50 overflow-y-auto max-h-[calc(100vh-5rem)]">
          <div className="flex justify-center">
            <img
              src={peimaLogo}
              alt="PEIMA Logo"
              className="h-14 w-14 object-contain"
            />
          </div>

          {modalItems.map((item, index) => (
            <div key={`${item.linkText}-${index}`} className="rounded-3xl p-5 md:p-6 bg-white shadow-inner border border-slate-200">
              <h1 className="text-2xl md:text-3xl font-black text-peima-green">
                {item.title}
              </h1>

              <div className="space-y-2 text-sm md:text-base mt-4">
                <p className="text-foreground">{item.description}</p>
                <p className="text-foreground">
                  <a
                    href={item.linkUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-peima-green font-bold hover:underline transition-all"
                  >
                    {item.linkText}
                  </a>
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <StartupModal />
        <Routes>
          <Route path="/" element={<Index />} />
          <Route path="/about" element={<About />} />
           <Route path="/projects" element={<Projects />} />
          <Route path="/projects/:id" element={<Projects />} /> 
          <Route path="/services" element={<Services />} />
          <Route path="/training" element={<Training />} />
          <Route path="/news" element={<News />} />
          <Route path="/news/:id" element={<News />} />
          <Route path="/downloads" element={<Downloads />} />
          <Route path="/downloads/:id" element={<Downloads />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/rti" element={<RTI />} />
          <Route path="/privacy" element={<PrivacyPolicy />} />
          <Route path="/terms" element={<TermsOfUse />} />
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="/admin/*" element={<AdminDashboard />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
