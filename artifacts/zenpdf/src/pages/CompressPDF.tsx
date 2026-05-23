import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "wouter";
import { ArrowLeft, Loader2, CheckCircle2, ArrowRight, FileText, Download, Share2, Check, Info } from "lucide-react";
import FileDropZone from "@/components/FileDropZone";
import { Button } from "@/components/ui/button";
import { FeedbackLink } from "@/components/FeedbackLink";
import { compressPDF, formatFileSize } from "@/lib/pdf-utils";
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

export default function CompressPDF() {
  const [fileItem, setFileItem] = useState<FileItem | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [resultBytes, setResultBytes] = useState<Uint8Array | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isSharing, setIsSharing] = useState(false);
  const [savedConfirm, setSavedConfirm] = useState(false);
  const [filename, setFilename] = useState("");
  const { toast } = useToast();

  useEffect(() => { track("tool_open_compress"); }, []);

  // True when the output is within 3 % of the original — PDF was already compressed.
  const savingsRatio =
    fileItem && resultBytes
      ? (fileItem.file.size - resultBytes.length) / fileItem.file.size
      : 0;
  const isAlreadyOptimized = savingsRatio < 0.03;

  const handleFilesSelected = (files: File[]) => {
    console.log("[CompressPDF] handleFilesSelected called with", files.length, "file(s)");
    // Accept by extension too — Android Chrome may report blank MIME type for PDFs
    const validFile = files.find(
      f => f.type === 'application/pdf' || f.name.toLowerCase().endsWith('.pdf')
    );
    console.log("[CompressPDF] valid PDF file found:", validFile?.name ?? "none");
    if (!validFile) {
      toast({ title: "Invalid file", description: "Please select a PDF file.", variant: "destructive" });
      return;
    }
    setFileItem({ id: Math.random().toString(36).substring(7), file: validFile });
    setResultBytes(null);
  };

  const handleCompress = async () => {
    if (!fileItem) return;
    setIsProcessing(true);
    try {
      const bytes = await compressPDF(fileItem.file);
      setResultBytes(bytes);
      setFilename(generateFilename("compressed"));
      track("compress_completed");
      window.dispatchEvent(new CustomEvent("zenpdf:success"));
    } catch {
      toast({
        title: "Compression failed",
        description: "There was an error compressing your PDF. It might be encrypted or already fully compressed.",
        variant: "destructive",
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const getFilename = () => sanitizeFilename(filename || generateFilename("compressed"));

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
    setFileItem(null);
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
        <h1 className="text-xl font-semibold ml-2 text-foreground">Compress PDF</h1>
      </header>

      <main className="flex-1 p-6 flex flex-col">
        <AnimatePresence mode="wait">
          {resultBytes && fileItem ? (
            <motion.div
              key="success"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center justify-center flex-1 text-center py-10"
            >
              {isAlreadyOptimized ? (
                <div
                  className="w-20 h-20 rounded-full flex items-center justify-center mb-6"
                  style={{ background: 'linear-gradient(135deg, hsl(38 92% 95%), hsl(38 92% 86%))', color: 'hsl(38 80% 45%)' }}
                >
                  <Info size={40} />
                </div>
              ) : (
                <div
                  className="w-20 h-20 rounded-full flex items-center justify-center mb-6"
                  style={{ background: 'linear-gradient(135deg, hsl(215 65% 94%), hsl(215 65% 85%))', color: 'hsl(215 65% 45%)' }}
                >
                  <CheckCircle2 size={40} />
                </div>
              )}

              <h2 className="text-2xl font-bold mb-2">
                {isAlreadyOptimized ? "Already Optimised" : "Ready"}
              </h2>
              <p className="text-muted-foreground mb-6 max-w-[270px] text-sm leading-relaxed">
                {isAlreadyOptimized
                  ? "This PDF is already well-compressed — likely an Adobe-exported or scanned document. You can still save or share the file below."
                  : "Your PDF has been optimised. Save it to your device or share it directly."}
              </p>

              {/* Size comparison */}
              <div
                className="bg-card border border-border rounded-2xl p-5 w-full max-w-xs flex items-center justify-between mb-6"
                style={{ boxShadow: '0 1px 3px rgba(30,35,48,0.07)' }}
              >
                <div className="text-center flex-1">
                  <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Original</p>
                  <p className="font-semibold text-lg">{formatFileSize(fileItem.file.size)}</p>
                </div>
                <div className="text-muted-foreground/50 px-2">
                  <ArrowRight size={18} />
                </div>
                <div className="text-center flex-1">
                  <p
                    className="text-xs uppercase tracking-wider mb-1"
                    style={{ color: isAlreadyOptimized ? 'hsl(38 80% 45%)' : 'hsl(215 65% 45%)' }}
                  >
                    {isAlreadyOptimized ? "Processed" : "Compressed"}
                  </p>
                  <p
                    className="font-semibold text-lg"
                    style={{ color: isAlreadyOptimized ? 'hsl(38 80% 45%)' : 'hsl(215 65% 45%)' }}
                  >
                    {formatFileSize(resultBytes.length)}
                  </p>
                </div>
              </div>

              <div className="w-full max-w-xs flex flex-col gap-3">
                {/* Filename input */}
                <div className="flex flex-col gap-1.5 text-left mb-1">
                  <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider" htmlFor="compress-filename">
                    File name
                  </label>
                  <input
                    id="compress-filename"
                    type="text"
                    value={filename}
                    onChange={(e) => setFilename(e.target.value)}
                    onBlur={() => setFilename(sanitizeFilename(filename || generateFilename("compressed")))}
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
                  Compress another file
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
              {!fileItem ? (
                <FileDropZone
                  onFilesSelected={handleFilesSelected}
                  accept=".pdf,application/pdf"
                  label="Select a PDF to compress"
                />
              ) : (
                <div className="flex-1 flex flex-col items-center justify-center">
                  <div
                    className="bg-card border border-border rounded-2xl p-8 w-full max-w-xs flex flex-col items-center text-center"
                    style={{ boxShadow: '0 1px 3px rgba(30,35,48,0.07)' }}
                  >
                    <div
                      className="w-16 h-16 rounded-xl flex items-center justify-center mb-4 text-primary"
                      style={{ background: 'linear-gradient(135deg, hsl(215 65% 94%), hsl(215 65% 88%))' }}
                    >
                      <FileText size={32} />
                    </div>
                    <p className="font-semibold text-foreground truncate w-full mb-1">{fileItem.file.name}</p>
                    <p className="text-sm text-muted-foreground mb-6">{formatFileSize(fileItem.file.size)}</p>
                    <button
                      onClick={handleReset}
                      className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                    >
                      Choose a different file
                    </button>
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

      {!resultBytes && fileItem && (
        <div className="p-4 border-t border-border/50 bg-background/80 backdrop-blur-md sticky bottom-0">
          <Button
            onClick={handleCompress}
            disabled={isProcessing}
            data-testid="button-compress"
            className="w-full min-h-[56px] text-lg rounded-xl font-medium"
            style={GRADIENT_BTN}
          >
            {isProcessing ? (
              <><Loader2 className="mr-2 h-5 w-5 animate-spin" /> Compressing...</>
            ) : (
              "Compress PDF"
            )}
          </Button>
        </div>
      )}
    </motion.div>
  );
}
