import { useEffect } from "react";
import { motion } from "framer-motion";
import { Link } from "wouter";
import { Copy, Image as ImageIcon, Minimize2, ShieldCheck } from "lucide-react";
import { FeedbackLink } from "@/components/FeedbackLink";
import { track } from "@/lib/analytics";

export default function Home() {
  // Notify the install-prompt hook that the user is idling on the home screen.
  // The dispatch is delayed so it never fires immediately on load, and the
  // cleanup cancels it if the user navigates away before the delay expires.
  useEffect(() => {
    track("home_view");
    const t = setTimeout(() => {
      window.dispatchEvent(new CustomEvent("zenpdf:home-idle"));
    }, 500); // short delay just to let the page finish painting
    return () => clearTimeout(t);
  }, []);

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      className="flex flex-col h-full min-h-[100dvh] p-6 pt-16 pb-12"
    >
      <header className="mb-12 text-center">
        <div 
          className="inline-flex items-center justify-center w-16 h-16 rounded-2xl mb-6 text-white"
          style={{ background: 'linear-gradient(135deg, hsl(215 65% 50%) 0%, hsl(215 55% 38%) 100%)' }}
        >
          <svg width="32" height="32" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M7 8H25L9 24H25" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground mb-2">ZenPDF</h1>
        <p className="text-muted-foreground text-lg">PDF tools. Nothing else.</p>
      </header>

      <div className="flex-1 flex flex-col gap-4 max-w-sm w-full mx-auto">
        <div className="text-xs font-semibold text-muted-foreground uppercase tracking-widest mb-3 px-1">
          TOOLS
        </div>

        <Link 
          href="/merge" 
          className="group relative overflow-hidden flex items-center p-6 bg-card border border-border rounded-2xl transition-all duration-300 min-h-[96px]"
          style={{ 
            boxShadow: '0 1px 3px rgba(30,35,48,0.08), 0 0 0 1px rgba(30,35,48,0.06)' 
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.boxShadow = '0 4px 12px rgba(30,35,48,0.12), 0 0 0 1px hsl(215 65% 50% / 0.3)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.boxShadow = '0 1px 3px rgba(30,35,48,0.08), 0 0 0 1px rgba(30,35,48,0.06)';
          }}
        >
          <div className="w-1 h-8 rounded-full bg-primary/30 absolute left-0 top-1/2 -translate-y-1/2" />
          <div className="absolute inset-0 bg-gradient-to-r from-primary/0 to-primary/5 opacity-0 group-hover:opacity-100 transition-opacity" />
          <div className="flex items-center justify-center w-12 h-12 rounded-xl bg-accent text-primary mr-5 group-hover:scale-110 transition-transform duration-300">
            <Copy size={24} strokeWidth={1.5} />
          </div>
          <div className="flex-1">
            <h2 className="text-lg font-semibold text-foreground mb-1">Merge PDFs</h2>
            <p className="text-sm text-muted-foreground">Combine multiple PDFs into one</p>
          </div>
        </Link>

        <Link 
          href="/image-to-pdf" 
          className="group relative overflow-hidden flex items-center p-6 bg-card border border-border rounded-2xl transition-all duration-300 min-h-[96px]"
          style={{ 
            boxShadow: '0 1px 3px rgba(30,35,48,0.08), 0 0 0 1px rgba(30,35,48,0.06)' 
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.boxShadow = '0 4px 12px rgba(30,35,48,0.12), 0 0 0 1px hsl(215 65% 50% / 0.3)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.boxShadow = '0 1px 3px rgba(30,35,48,0.08), 0 0 0 1px rgba(30,35,48,0.06)';
          }}
        >
          <div className="w-1 h-8 rounded-full bg-primary/30 absolute left-0 top-1/2 -translate-y-1/2" />
          <div className="absolute inset-0 bg-gradient-to-r from-primary/0 to-primary/5 opacity-0 group-hover:opacity-100 transition-opacity" />
          <div className="flex items-center justify-center w-12 h-12 rounded-xl bg-accent text-primary mr-5 group-hover:scale-110 transition-transform duration-300">
            <ImageIcon size={24} strokeWidth={1.5} />
          </div>
          <div className="flex-1">
            <h2 className="text-lg font-semibold text-foreground mb-1">Image to PDF</h2>
            <p className="text-sm text-muted-foreground">Convert your images to a PDF</p>
          </div>
        </Link>

        <Link 
          href="/compress" 
          className="group relative overflow-hidden flex items-center p-6 bg-card border border-border rounded-2xl transition-all duration-300 min-h-[96px]"
          style={{ 
            boxShadow: '0 1px 3px rgba(30,35,48,0.08), 0 0 0 1px rgba(30,35,48,0.06)' 
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.boxShadow = '0 4px 12px rgba(30,35,48,0.12), 0 0 0 1px hsl(215 65% 50% / 0.3)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.boxShadow = '0 1px 3px rgba(30,35,48,0.08), 0 0 0 1px rgba(30,35,48,0.06)';
          }}
        >
          <div className="w-1 h-8 rounded-full bg-primary/30 absolute left-0 top-1/2 -translate-y-1/2" />
          <div className="absolute inset-0 bg-gradient-to-r from-primary/0 to-primary/5 opacity-0 group-hover:opacity-100 transition-opacity" />
          <div className="flex items-center justify-center w-12 h-12 rounded-xl bg-accent text-primary mr-5 group-hover:scale-110 transition-transform duration-300">
            <Minimize2 size={24} strokeWidth={1.5} />
          </div>
          <div className="flex-1">
            <h2 className="text-lg font-semibold text-foreground mb-1">Compress PDF</h2>
            <p className="text-sm text-muted-foreground">Reduce file size simply</p>
          </div>
        </Link>
      </div>
      
      <footer className="mt-12 text-center flex flex-col items-center gap-4">
        <div className="flex items-center gap-2 px-4 py-2.5 bg-card border border-border rounded-full shadow-sm">
          <ShieldCheck size={15} className="text-primary flex-shrink-0" />
          <span className="text-sm text-foreground font-medium">Works offline. Your files never leave your device.</span>
        </div>
        <FeedbackLink />
      </footer>
    </motion.div>
  );
}
