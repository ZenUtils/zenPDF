import { motion } from "framer-motion";
import { Link } from "wouter";
import { Copy, Image as ImageIcon, Minimize2 } from "lucide-react";

export default function Home() {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      className="flex flex-col h-full min-h-[100dvh] p-6 pt-16 pb-12"
    >
      <header className="mb-12 text-center">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-primary/10 text-primary mb-6">
          <svg width="32" height="32" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M12 2L2 7L12 12L22 7L12 2Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinelinejoin="round"/>
            <path d="M2 17L12 22L22 17" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinelinejoin="round"/>
            <path d="M2 12L12 17L22 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinelinejoin="round"/>
          </svg>
        </div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground mb-2">ZenPDF</h1>
        <p className="text-muted-foreground text-lg">Just the thing that works.</p>
      </header>

      <div className="flex-1 flex flex-col gap-4 max-w-sm w-full mx-auto">
        <Link href="/merge" className="group relative flex items-center p-6 bg-card border border-border hover:border-primary/40 rounded-2xl shadow-sm hover:shadow-md transition-all duration-300 overflow-hidden min-h-[96px]">
          <div className="absolute inset-0 bg-gradient-to-r from-primary/0 to-primary/5 opacity-0 group-hover:opacity-100 transition-opacity" />
          <div className="flex items-center justify-center w-12 h-12 rounded-xl bg-accent text-primary mr-5 group-hover:scale-110 transition-transform duration-300">
            <Copy size={24} strokeWidth={1.5} />
          </div>
          <div className="flex-1">
            <h2 className="text-lg font-semibold text-foreground mb-1">Merge PDFs</h2>
            <p className="text-sm text-muted-foreground">Combine multiple PDFs into one</p>
          </div>
        </Link>

        <Link href="/image-to-pdf" className="group relative flex items-center p-6 bg-card border border-border hover:border-primary/40 rounded-2xl shadow-sm hover:shadow-md transition-all duration-300 overflow-hidden min-h-[96px]">
          <div className="absolute inset-0 bg-gradient-to-r from-primary/0 to-primary/5 opacity-0 group-hover:opacity-100 transition-opacity" />
          <div className="flex items-center justify-center w-12 h-12 rounded-xl bg-accent text-primary mr-5 group-hover:scale-110 transition-transform duration-300">
            <ImageIcon size={24} strokeWidth={1.5} />
          </div>
          <div className="flex-1">
            <h2 className="text-lg font-semibold text-foreground mb-1">Image to PDF</h2>
            <p className="text-sm text-muted-foreground">Convert your images to a PDF</p>
          </div>
        </Link>

        <Link href="/compress" className="group relative flex items-center p-6 bg-card border border-border hover:border-primary/40 rounded-2xl shadow-sm hover:shadow-md transition-all duration-300 overflow-hidden min-h-[96px]">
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
      
      <footer className="mt-12 text-center text-sm text-muted-foreground">
        Client-side only. Your files never leave your device.
      </footer>
    </motion.div>
  );
}
