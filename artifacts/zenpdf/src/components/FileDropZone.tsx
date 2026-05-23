import { useState, useRef, useCallback, useId } from "react";
import { UploadCloud, Lock } from "lucide-react";
import { cn } from "@/lib/utils";

interface FileDropZoneProps {
  onFilesSelected: (files: File[]) => void;
  accept: string;
  multiple?: boolean;
  label?: string;
  className?: string;
}

export default function FileDropZone({
  onFilesSelected,
  accept,
  multiple = false,
  label = "Tap to upload or drag files here",
  className
}: FileDropZoneProps) {
  const [isDragging, setIsDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const inputId = useId();

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const files = Array.from(e.dataTransfer.files);
      onFilesSelected(files);
    }
  }, [onFilesSelected]);

  const handleFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const fileList = e.target.files;
    console.log("[FileDropZone] onChange fired, files:", fileList?.length ?? 0);
    if (fileList && fileList.length > 0) {
      const files = Array.from(fileList);
      console.log("[FileDropZone] passing files to handler:", files.map(f => `${f.name} (${f.type})`));
      onFilesSelected(files);
      // Reset so the same file can be re-selected
      e.target.value = "";
    }
  }, [onFilesSelected]);

  return (
    <label
      htmlFor={inputId}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          inputRef.current?.click();
        }
      }}
      aria-label={label}
      data-testid="file-drop-zone"
      className={cn(
        "relative flex flex-col items-center justify-center p-8 border-2 border-dashed rounded-2xl cursor-pointer transition-colors duration-200 min-h-[200px] select-none",
        isDragging
          ? "border-primary bg-accent/40"
          : "border-border hover:border-primary/60 hover:bg-accent/30",
        className
      )}
    >
      <input
        ref={inputRef}
        id={inputId}
        type="file"
        accept={accept}
        multiple={multiple}
        onChange={handleFileSelect}
        className="sr-only"
      />
      <div className="flex flex-col items-center gap-4 text-center pointer-events-none">
        <div
          className="p-4 rounded-full text-primary"
          style={{ background: "linear-gradient(135deg, hsl(215 65% 96%), hsl(215 65% 90%))" }}
        >
          <UploadCloud size={32} strokeWidth={1.5} />
        </div>
        <div>
          <p className="text-base font-medium text-foreground">{label}</p>
          <p className="text-sm text-muted-foreground mt-1">
            {multiple ? "You can select multiple files" : "Select one file to continue"}
          </p>
          <span className="inline-flex items-center gap-1 mt-3 text-xs text-primary/70 font-medium">
            <Lock size={11} />
            Processed locally on your device
          </span>
        </div>
      </div>
    </label>
  );
}
