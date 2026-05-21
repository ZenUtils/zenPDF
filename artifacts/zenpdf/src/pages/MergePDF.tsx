import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "wouter";
import { ArrowLeft, Loader2, CheckCircle2 } from "lucide-react";
import FileDropZone from "@/components/FileDropZone";
import FileList from "@/components/FileList";
import { Button } from "@/components/ui/button";
import { mergePDFs, downloadFile } from "@/lib/pdf-utils";
import { useToast } from "@/hooks/use-toast";

interface FileItem {
  id: string;
  file: File;
}

export default function MergePDF() {
  const [items, setItems] = useState<FileItem[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const { toast } = useToast();

  const handleFilesSelected = (files: File[]) => {
    const validFiles = files.filter(f => f.type === 'application/pdf');
    
    if (validFiles.length < files.length) {
      toast({
        title: "Invalid files skipped",
        description: "Only PDF files are supported for merging.",
        variant: "destructive"
      });
    }

    const newItems = validFiles.map(file => ({
      id: Math.random().toString(36).substring(7),
      file
    }));
    
    setItems(prev => [...prev, ...newItems]);
  };

  const handleRemove = (id: string) => {
    setItems(prev => prev.filter(item => item.id !== id));
  };

  const handleMerge = async () => {
    if (items.length < 2) return;
    
    setIsProcessing(true);
    try {
      const files = items.map(item => item.file);
      const mergedBytes = await mergePDFs(files);
      downloadFile(mergedBytes, 'merged-document.pdf');
      setIsSuccess(true);
    } catch (error) {
      console.error("Merge error:", error);
      toast({
        title: "Merge failed",
        description: "There was an error merging your PDFs. They might be encrypted or corrupted.",
        variant: "destructive"
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const handleReset = () => {
    setItems([]);
    setIsSuccess(false);
  };

  return (
    <motion.div 
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="flex flex-col h-full min-h-[100dvh] bg-background"
    >
      <header className="flex items-center px-4 py-4 border-b border-border sticky top-0 bg-background/90 backdrop-blur-md z-10">
        <Link href="/" className="p-2 -ml-2 rounded-full text-muted-foreground hover:bg-accent/80 hover:text-foreground transition-colors">
          <ArrowLeft size={24} />
        </Link>
        <h1 className="text-xl font-semibold ml-2 text-foreground">Merge PDFs</h1>
      </header>

      <main className="flex-1 p-6 flex flex-col">
        <AnimatePresence mode="wait">
          {isSuccess ? (
            <motion.div 
              key="success"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="flex flex-col items-center justify-center flex-1 text-center py-12"
            >
              <div 
                className="w-20 h-20 rounded-full flex items-center justify-center mb-6"
                style={{ background: 'linear-gradient(135deg, hsl(215 65% 94%), hsl(215 65% 85%))', color: 'hsl(215 65% 45%)' }}
              >
                <CheckCircle2 size={40} />
              </div>
              <h2 className="text-2xl font-bold mb-2">Merged Successfully</h2>
              <p className="text-muted-foreground mb-8 max-w-[280px]">
                Your PDFs have been combined and downloaded to your device.
              </p>
              <Button 
                onClick={handleReset}
                variant="outline" 
                className="min-h-[56px] px-8 text-base rounded-xl"
              >
                Merge more files
              </Button>
            </motion.div>
          ) : (
            <motion.div 
              key="editor"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col flex-1"
            >
              <FileDropZone 
                onFilesSelected={handleFilesSelected} 
                accept="application/pdf" 
                multiple
                label="Add PDFs to merge"
              />

              {items.length > 0 && (
                <div className="mt-8 flex-1 flex flex-col">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">
                      Files ({items.length})
                    </h3>
                  </div>
                  
                  <div className="flex-1 overflow-y-auto -mx-1 px-1 pb-24">
                    <FileList 
                      items={items} 
                      onRemove={handleRemove} 
                      onReorder={setItems} 
                    />
                  </div>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {!isSuccess && items.length > 0 && (
        <div className="p-4 border-t border-border/50 bg-background/80 backdrop-blur-md sticky bottom-0">
          <Button 
            onClick={handleMerge} 
            disabled={items.length < 2 || isProcessing}
            className="w-full min-h-[56px] text-lg rounded-xl font-medium"
            style={{ background: 'linear-gradient(135deg, hsl(215 65% 52%) 0%, hsl(215 65% 42%) 100%)', boxShadow: '0 4px 14px rgba(43, 108, 176, 0.30)' }}
          >
            {isProcessing ? (
              <>
                <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                Processing...
              </>
            ) : items.length < 2 ? (
              "Add at least 2 files"
            ) : (
              "Merge PDFs"
            )}
          </Button>
        </div>
      )}
    </motion.div>
  );
}