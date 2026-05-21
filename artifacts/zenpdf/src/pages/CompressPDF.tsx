import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "wouter";
import { ArrowLeft, Loader2, CheckCircle2, ArrowRight } from "lucide-react";
import FileDropZone from "@/components/FileDropZone";
import { Button } from "@/components/ui/button";
import { compressPDF, downloadFile, formatFileSize } from "@/lib/pdf-utils";
import { useToast } from "@/hooks/use-toast";
import { FileText } from "lucide-react";

interface FileItem {
  id: string;
  file: File;
}

export default function CompressPDF() {
  const [fileItem, setFileItem] = useState<FileItem | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [resultSize, setResultSize] = useState<number | null>(null);
  const { toast } = useToast();

  const handleFilesSelected = (files: File[]) => {
    const validFile = files.find(f => f.type === 'application/pdf');
    
    if (!validFile) {
      toast({
        title: "Invalid file",
        description: "Please select a PDF file.",
        variant: "destructive"
      });
      return;
    }

    setFileItem({
      id: Math.random().toString(36).substring(7),
      file: validFile
    });
    setResultSize(null);
  };

  const handleCompress = async () => {
    if (!fileItem) return;
    
    setIsProcessing(true);
    try {
      const compressedBytes = await compressPDF(fileItem.file);
      setResultSize(compressedBytes.length);
      downloadFile(compressedBytes, `compressed-${fileItem.file.name}`);
    } catch (error) {
      console.error("Compress error:", error);
      toast({
        title: "Compression failed",
        description: "There was an error compressing your PDF. It might be encrypted or already fully compressed.",
        variant: "destructive"
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const handleReset = () => {
    setFileItem(null);
    setResultSize(null);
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
        <h1 className="text-xl font-semibold ml-2 text-foreground">Compress PDF</h1>
      </header>

      <main className="flex-1 p-6 flex flex-col">
        <AnimatePresence mode="wait">
          {resultSize !== null && fileItem ? (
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
              <h2 className="text-2xl font-bold mb-2">Compressed Successfully</h2>
              <p className="text-muted-foreground mb-8 max-w-[280px]">
                Your file has been optimized and downloaded.
              </p>
              
              <div className="bg-card border border-border/50 rounded-2xl p-6 w-full max-w-xs flex items-center justify-between mb-8 shadow-sm">
                <div className="text-center flex-1">
                  <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Original</p>
                  <p className="font-semibold text-lg">{formatFileSize(fileItem.file.size)}</p>
                </div>
                <div className="text-muted-foreground">
                  <ArrowRight size={20} />
                </div>
                <div className="text-center flex-1">
                  <p className="text-xs text-primary uppercase tracking-wider mb-1">New Size</p>
                  <p className="font-semibold text-lg text-primary">{formatFileSize(resultSize)}</p>
                </div>
              </div>

              <Button 
                onClick={handleReset}
                variant="outline" 
                className="min-h-[56px] px-8 text-base rounded-xl"
              >
                Compress another file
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
              {!fileItem ? (
                <FileDropZone 
                  onFilesSelected={handleFilesSelected} 
                  accept="application/pdf" 
                  label="Select a PDF to compress"
                />
              ) : (
                <div className="flex-1 flex flex-col items-center justify-center">
                  <div className="bg-card border border-border/50 rounded-2xl p-8 w-full max-w-xs shadow-sm flex flex-col items-center text-center">
                    <div className="w-16 h-16 rounded-xl bg-accent text-primary flex items-center justify-center mb-4">
                      <FileText size={32} />
                    </div>
                    <p className="font-semibold text-foreground truncate w-full mb-1">{fileItem.file.name}</p>
                    <p className="text-sm text-muted-foreground mb-6">{formatFileSize(fileItem.file.size)}</p>
                    
                    <Button 
                      onClick={handleReset} 
                      variant="ghost" 
                      className="text-muted-foreground"
                      size="sm"
                    >
                      Choose a different file
                    </Button>
                  </div>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {!resultSize && fileItem && (
        <div className="p-4 border-t border-border/50 bg-background/80 backdrop-blur-md sticky bottom-0">
          <Button 
            onClick={handleCompress} 
            disabled={isProcessing}
            className="w-full min-h-[56px] text-lg rounded-xl font-medium"
            style={{ background: 'linear-gradient(135deg, hsl(215 65% 52%) 0%, hsl(215 65% 42%) 100%)', boxShadow: '0 4px 14px rgba(43, 108, 176, 0.30)' }}
          >
            {isProcessing ? (
              <>
                <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                Compressing...
              </>
            ) : (
              "Compress PDF"
            )}
          </Button>
        </div>
      )}
    </motion.div>
  );
}