import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "wouter";
import { ArrowLeft, Loader2, CheckCircle2, Download, Share2, Check } from "lucide-react";
import FileDropZone from "@/components/FileDropZone";
import FileList from "@/components/FileList";
import { Button } from "@/components/ui/button";
import { FeedbackLink } from "@/components/FeedbackLink";
import { imagesToPDF } from "@/lib/pdf-utils";
import { savePDF, sharePDF } from "@/lib/native-utils";
import { useToast } from "@/hooks/use-toast";
import { track } from "@/lib/analytics";
import { generateFilename, sanitizeFilename } from "@/lib/filename-utils";

interface FileItem {
  id: string;
  file: File;
  previewUrl: string;
}

const GRADIENT_BTN = {
  background: 'linear-gradient(135deg, hsl(215 65% 52%) 0%, hsl(215 65% 42%) 100%)',
  boxShadow: '0 4px 14px rgba(43, 108, 176, 0.30)',
};

export default function ImageToPDF() {
  const [items, setItems] = useState<FileItem[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [resultBytes, setResultBytes] = useState<Uint8Array | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isSharing, setIsSharing] = useState(false);
  const [savedConfirm, setSavedConfirm] = useState(false);
  const [filename, setFilename] = useState("");
  const { toast } = useToast();

  useEffect(() => { track("tool_open_image_to_pdf"); }, []);

  useEffect(() => {
    return () => {
      items.forEach(item => { if (item.previewUrl) URL.revokeObjectURL(item.previewUrl); });
    };
  }, [items]);

  const handleFilesSelected = (files: File[]) => {
    const validTypes = ['image/jpeg', 'image/png', 'image/webp'];
    const validFiles = files.filter(f => validTypes.includes(f.type));
    if (validFiles.length < files.length) {
      toast({
        title: "Invalid files skipped",
        description: "Only JPG, PNG, and WebP images are supported.",
        variant: "destructive",
      });
    }
    setItems(prev => [
      ...prev,
      ...validFiles.map(file => ({
        id: Math.random().toString(36).substring(7),
        file,
        previewUrl: URL.createObjectURL(file),
      })),
    ]);
  };

  const handleRemove = (id: string) => {
    setItems(prev => {
      const toRemove = prev.find(i => i.id === id);
      if (toRemove?.previewUrl) URL.revokeObjectURL(toRemove.previewUrl);
      return prev.filter(item => item.id !== id);
    });
  };

  const handleConvert = async () => {
    if (items.length === 0) return;
    setIsProcessing(true);
    try {
      const bytes = await imagesToPDF(items.map(i => i.file));
      setResultBytes(bytes);
      setFilename(generateFilename("images"));
      track("image_to_pdf_completed");
      window.dispatchEvent(new CustomEvent("zenpdf:success"));
    } catch {
      toast({
        title: "Conversion failed",
        description: "There was an error converting your images to PDF.",
        variant: "destructive",
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const getFilename = () => sanitizeFilename(filename || generateFilename("images"));

  const handleSave = async () => {
    if (!resultBytes) return;
    track("save_clicked");
    setIsSaving(true);
    try {
      await savePDF(resultBytes, getFilename());
      setSavedConfirm(true);
      setTimeout(() => setSavedConfirm(false), 2500);
    } catch {
      toast({ title: "Save failed", description: "Could not save the file.", variant: "destructive" });
    } finally {
      setIsSaving(false);
    }
  };

  const handleShare = async () => {
    if (!resultBytes) return;
    track("share_clicked");
    setIsSharing(true);
    try {
      await sharePDF(resultBytes, getFilename());
    } catch {
      // Share cancelled or unavailable — silent
    } finally {
      setIsSharing(false);
    }
  };

  const handleReset = () => {
    items.forEach(item => { if (item.previewUrl) URL.revokeObjectURL(item.previewUrl); });
    setItems([]);
    setResultBytes(null);
    setSavedConfirm(false);
    setFilename("");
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
        <h1 className="text-xl font-semibold ml-2 text-foreground">Image to PDF</h1>
      </header>

      <main className="flex-1 p-6 flex flex-col">
        <AnimatePresence mode="wait">
          {resultBytes ? (
            <motion.div
              key="success"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center justify-center flex-1 text-center py-10"
            >
              <div
                className="w-20 h-20 rounded-full flex items-center justify-center mb-6"
                style={{ background: 'linear-gradient(135deg, hsl(215 65% 94%), hsl(215 65% 85%))', color: 'hsl(215 65% 45%)' }}
              >
                <CheckCircle2 size={40} />
              </div>
              <h2 className="text-2xl font-bold mb-2">Ready</h2>
              <p className="text-muted-foreground mb-6 max-w-[260px] text-sm leading-relaxed">
                Your images have been combined into a PDF. Save it to your device or share it directly.
              </p>

              <div className="w-full max-w-xs flex flex-col gap-3">
                {/* Filename input */}
                <div className="flex flex-col gap-1.5 text-left mb-1">
                  <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider" htmlFor="images-filename">
                    File name
                  </label>
                  <input
                    id="images-filename"
                    type="text"
                    value={filename}
                    onChange={(e) => setFilename(e.target.value)}
                    onBlur={() => setFilename(sanitizeFilename(filename || generateFilename("images")))}
                    className="w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/40"
                    spellCheck={false}
                    autoCapitalize="none"
                  />
                </div>

                <Button
                  onClick={handleSave}
                  disabled={isSaving || isSharing}
                  data-testid="button-save"
                  className="w-full min-h-[56px] text-base rounded-xl font-medium gap-2"
                  style={savedConfirm ? undefined : GRADIENT_BTN}
                >
                  {isSaving ? (
                    <><Loader2 className="h-5 w-5 animate-spin" /> Saving...</>
                  ) : savedConfirm ? (
                    <><Check className="h-5 w-5 text-green-500" /> <span className="text-green-600 font-semibold">Saved!</span></>
                  ) : (
                    <><Download className="h-5 w-5" /> Save to Downloads</>
                  )}
                </Button>

                <Button
                  onClick={handleShare}
                  disabled={isSaving || isSharing}
                  variant="outline"
                  data-testid="button-share"
                  className="w-full min-h-[56px] text-base rounded-xl font-medium gap-2"
                >
                  {isSharing ? (
                    <><Loader2 className="h-5 w-5 animate-spin" /> Sharing...</>
                  ) : (
                    <><Share2 className="h-5 w-5" /> Share</>
                  )}
                </Button>

                <button
                  onClick={handleReset}
                  data-testid="button-start-over"
                  className="mt-2 text-sm text-muted-foreground hover:text-foreground transition-colors py-2"
                >
                  Convert more images
                </button>
              </div>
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
                accept="image/jpeg,image/png,image/webp"
                multiple
                label="Add images to convert"
              />

              {items.length > 0 && (
                <div className="mt-8 flex-1 flex flex-col">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">
                      Images ({items.length})
                    </h3>
                  </div>
                  <div className="flex-1 overflow-y-auto -mx-1 px-1 pb-24">
                    <FileList
                      items={items}
                      onRemove={handleRemove}
                      onReorder={(newItems) => setItems(newItems as FileItem[])}
                      showThumbnails
                    />
                  </div>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        <div className="mt-auto pt-6 text-center">
          <FeedbackLink />
        </div>
      </main>

      {!resultBytes && items.length > 0 && (
        <div className="p-4 border-t border-border/50 bg-background/80 backdrop-blur-md sticky bottom-0">
          <Button
            onClick={handleConvert}
            disabled={isProcessing}
            data-testid="button-convert"
            className="w-full min-h-[56px] text-lg rounded-xl font-medium"
            style={GRADIENT_BTN}
          >
            {isProcessing ? (
              <><Loader2 className="mr-2 h-5 w-5 animate-spin" /> Processing...</>
            ) : (
              "Convert to PDF"
            )}
          </Button>
        </div>
      )}
    </motion.div>
  );
}
