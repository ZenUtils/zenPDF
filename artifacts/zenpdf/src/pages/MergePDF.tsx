import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "wouter";
import { ArrowLeft, Loader2, CheckCircle2, Download, Share2, Check } from "lucide-react";
import FileDropZone from "@/components/FileDropZone";
import FileList from "@/components/FileList";
import { Button } from "@/components/ui/button";
import { FeedbackLink } from "@/components/FeedbackLink";
import { mergePDFs } from "@/lib/pdf-utils";
import { savePDF, sharePDF } from "@/lib/native-utils";
import { useToast } from "@/hooks/use-toast";
import { track } from "@/lib/analytics";
import { generateFilename, sanitizeFilename } from "@/lib/filename-utils";

interface FileItem {
  id: string;
  file: File;
}

const GRADIENT_BTN = {
  background: 'linear-gradient(135deg, hsl(215 65% 52%) 0%, hsl(215 65% 42%) 100%)',
  boxShadow: '0 4px 14px rgba(43, 108, 176, 0.30)',
};

export default function MergePDF() {
  const [items, setItems] = useState<FileItem[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [resultBytes, setResultBytes] = useState<Uint8Array | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isSharing, setIsSharing] = useState(false);
  const [savedConfirm, setSavedConfirm] = useState(false);
  const [filename, setFilename] = useState("");
  const { toast } = useToast();

  useEffect(() => { track("tool_open_merge"); }, []);

  const handleFilesSelected = (files: File[]) => {
    console.log("[MergePDF] handleFilesSelected called with", files.length, "file(s)");
    // Accept by extension too — Android Chrome may report blank MIME type for PDFs
    const validFiles = files.filter(
      f => f.type === 'application/pdf' || f.name.toLowerCase().endsWith('.pdf')
    );
    console.log("[MergePDF] valid PDF files:", validFiles.length);
    if (validFiles.length < files.length) {
      toast({
        title: "Invalid files skipped",
        description: "Only PDF files are supported for merging.",
        variant: "destructive",
      });
    }
    setItems(prev => [
      ...prev,
      ...validFiles.map(file => ({ id: Math.random().toString(36).substring(7), file })),
    ]);
  };

  const handleRemove = (id: string) => setItems(prev => prev.filter(item => item.id !== id));

  const handleMerge = async () => {
    if (items.length < 2) return;
    setIsProcessing(true);
    try {
      const bytes = await mergePDFs(items.map(i => i.file));
      setResultBytes(bytes);
      setFilename(generateFilename("merged"));
      track("merge_completed");
      window.dispatchEvent(new CustomEvent("zenpdf:success"));
    } catch {
      toast({
        title: "Merge failed",
        description: "There was an error merging your PDFs. They might be encrypted or corrupted.",
        variant: "destructive",
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const getFilename = () => sanitizeFilename(filename || generateFilename("merged"));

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
        <h1 className="text-xl font-semibold ml-2 text-foreground">Merge PDFs</h1>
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
                Your PDFs have been merged into one file. Save it to your device or share it directly.
              </p>

              <div className="w-full max-w-xs flex flex-col gap-3">
                {/* Filename input */}
                <div className="flex flex-col gap-1.5 text-left mb-1">
                  <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider" htmlFor="merge-filename">
                    File name
                  </label>
                  <input
                    id="merge-filename"
                    type="text"
                    value={filename}
                    onChange={(e) => setFilename(e.target.value)}
                    onBlur={() => setFilename(sanitizeFilename(filename || generateFilename("merged")))}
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
                  Merge more files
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
                accept=".pdf,application/pdf"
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
                    <FileList items={items} onRemove={handleRemove} onReorder={setItems} />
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
            onClick={handleMerge}
            disabled={items.length < 2 || isProcessing}
            data-testid="button-merge"
            className="w-full min-h-[56px] text-lg rounded-xl font-medium"
            style={GRADIENT_BTN}
          >
            {isProcessing ? (
              <><Loader2 className="mr-2 h-5 w-5 animate-spin" /> Processing...</>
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
