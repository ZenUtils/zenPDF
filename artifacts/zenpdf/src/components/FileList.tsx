import { FileText, GripVertical, Trash2 } from "lucide-react";
import { formatFileSize } from "@/lib/pdf-utils";
import { Reorder, useDragControls } from "framer-motion";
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

interface SortableItemProps {
  item: FileItem;
  onRemove: (id: string) => void;
  showThumbnails: boolean;
}

/**
 * One draggable row — drag only initiates from the grip handle,
 * so users can scroll through a long list without accidentally reordering.
 */
function SortableItem({ item, onRemove, showThumbnails }: SortableItemProps) {
  const controls = useDragControls();

  return (
    <Reorder.Item
      value={item}
      dragControls={controls}
      dragListener={false}
      className="flex items-center gap-3 p-3 bg-card border border-border rounded-xl select-none"
      style={{ boxShadow: "0 1px 2px rgba(30,35,48,0.06)" }}
    >
      {/* ── Drag handle — only surface that starts reorder ── */}
      <div
        className={cn(
          "flex-shrink-0 p-2 rounded-lg",
          "text-muted-foreground/50 hover:text-muted-foreground",
          "hover:bg-accent/60 transition-colors",
          "cursor-grab active:cursor-grabbing",
          "touch-none", // prevent scroll capture while holding the handle
        )}
        onPointerDown={(e) => controls.start(e)}
        data-testid="drag-handle"
        aria-label="Drag to reorder"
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
          style={{ background: "linear-gradient(135deg, hsl(215 65% 94%), hsl(215 65% 88%))" }}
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
          "min-w-[36px] min-h-[36px] flex items-center justify-center",
        )}
        aria-label="Remove file"
        data-testid={`remove-file-${item.id}`}
      >
        <Trash2 size={18} />
      </button>
    </Reorder.Item>
  );
}

export default function FileList({
  items,
  onReorder,
  onRemove,
  showThumbnails = false,
}: FileListProps) {
  if (onReorder) {
    return (
      <Reorder.Group axis="y" values={items} onReorder={onReorder} className="flex flex-col gap-3">
        {items.map((item) => (
          <SortableItem
            key={item.id}
            item={item}
            onRemove={onRemove}
            showThumbnails={showThumbnails}
          />
        ))}
      </Reorder.Group>
    );
  }

  // Non-reorderable variant (no drag controls needed)
  return (
    <div className="flex flex-col gap-3">
      {items.map((item) => (
        <div
          key={item.id}
          className="flex items-center gap-3 p-3 bg-card border border-border rounded-xl"
          style={{ boxShadow: "0 1px 2px rgba(30,35,48,0.06)" }}
        >
          {showThumbnails && item.previewUrl ? (
            <div className="w-12 h-12 rounded bg-muted overflow-hidden flex-shrink-0 border border-border">
              <img src={item.previewUrl} alt="thumbnail" className="w-full h-full object-cover" />
            </div>
          ) : (
            <div
              className="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 text-primary"
              style={{ background: "linear-gradient(135deg, hsl(215 65% 94%), hsl(215 65% 88%))" }}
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
              "min-w-[36px] min-h-[36px] flex items-center justify-center",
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
