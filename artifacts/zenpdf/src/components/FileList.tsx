import { FileText, GripVertical, Trash2 } from "lucide-react";
import { formatFileSize } from "@/lib/pdf-utils";
import { Reorder } from "framer-motion";
import { cn } from "@/lib/utils";

interface FileItem {
  id: string;
  file: File;
  previewUrl?: string;
}

interface FileListProps {
  items: FileItem[];
  onReorder?: (items: FileItem[]) => void;
  onRemove: (id: string) => void;
  showThumbnails?: boolean;
}

export default function FileList({ items, onReorder, onRemove, showThumbnails = false }: FileListProps) {
  
  if (onReorder) {
    return (
      <Reorder.Group axis="y" values={items} onReorder={onReorder} className="flex flex-col gap-3">
        {items.map((item) => (
          <Reorder.Item 
            key={item.id} 
            value={item}
            className="flex items-center gap-3 p-3 bg-card border border-border rounded-xl cursor-grab active:cursor-grabbing select-none"
            style={{ boxShadow: '0 1px 2px rgba(30,35,48,0.06)' }}
          >
            <div
              className="text-muted-foreground/60 flex-shrink-0 p-1"
              style={{ touchAction: 'none' }}
              data-testid="drag-handle"
            >
              <GripVertical size={20} />
            </div>
            
            {showThumbnails && item.previewUrl ? (
              <div className="w-12 h-12 rounded bg-muted overflow-hidden flex-shrink-0 border border-border">
                <img src={item.previewUrl} alt="thumbnail" className="w-full h-full object-cover" />
              </div>
            ) : (
              <div
                className="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 text-primary"
                style={{ background: 'linear-gradient(135deg, hsl(215 65% 94%), hsl(215 65% 88%))' }}
              >
                <FileText size={20} />
              </div>
            )}
            
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-foreground truncate">{item.file.name}</p>
              <p className="text-xs text-muted-foreground">{formatFileSize(item.file.size)}</p>
            </div>
            
            <button 
              onClick={(e) => { e.stopPropagation(); onRemove(item.id); }}
              className={cn(
                "p-2 text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-lg transition-colors",
                "min-w-[36px] min-h-[36px] flex items-center justify-center"
              )}
              aria-label="Remove file"
              data-testid={`remove-file-${item.id}`}
            >
              <Trash2 size={18} />
            </button>
          </Reorder.Item>
        ))}
      </Reorder.Group>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      {items.map((item) => (
        <div
          key={item.id}
          className="flex items-center gap-3 p-3 bg-card border border-border rounded-xl"
          style={{ boxShadow: '0 1px 2px rgba(30,35,48,0.06)' }}
        >
          {showThumbnails && item.previewUrl ? (
            <div className="w-12 h-12 rounded bg-muted overflow-hidden flex-shrink-0 border border-border">
              <img src={item.previewUrl} alt="thumbnail" className="w-full h-full object-cover" />
            </div>
          ) : (
            <div
              className="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 text-primary"
              style={{ background: 'linear-gradient(135deg, hsl(215 65% 94%), hsl(215 65% 88%))' }}
            >
              <FileText size={20} />
            </div>
          )}
          
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-foreground truncate">{item.file.name}</p>
            <p className="text-xs text-muted-foreground">{formatFileSize(item.file.size)}</p>
          </div>
          
          <button 
            onClick={() => onRemove(item.id)}
            className={cn(
              "p-2 text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-lg transition-colors",
              "min-w-[36px] min-h-[36px] flex items-center justify-center"
            )}
            aria-label="Remove file"
            data-testid={`remove-file-${item.id}`}
          >
            <Trash2 size={18} />
          </button>
        </div>
      ))}
    </div>
  );
}
