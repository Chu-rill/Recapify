import { useState } from "react";
import { useDropzone } from "react-dropzone";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useDocumentStore } from "@/lib/store";
import { Loader2 } from "lucide-react";
import { Cover } from "@/components/documents/Cover";
import { cn } from "@/lib/utils";
import {
  FILE_SIZE_LIMITS,
  SUPPORTED_FILE_TYPES,
  formatFileSize,
} from "@/services/documents";

interface UploadDocumentFormProps {
  onUploadSuccess?: () => void;
  /**
   * Below lg, collapse to one row so a returning reader's library leads the page.
   * The full panel returns from lg up, and always on first run.
   */
  compact?: boolean;
}

export default function UploadDocumentForm({
  onUploadSuccess,
  compact = false,
}: UploadDocumentFormProps) {
  const { uploadDocument, isUploading } = useDocumentStore();
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const onDrop = async (acceptedFiles: File[]) => {
    if (acceptedFiles.length === 0) return;

    const file = acceptedFiles[0];
    setSelectedFile(file);

    try {
      await uploadDocument(file);
      onUploadSuccess?.();
      toast.success(`${file.name} uploaded`, {
        description: "Summarizing now. It will appear in your list when ready.",
      });
      setSelectedFile(null);
    } catch (error) {
      console.error("Upload error:", error);
      const errorMessage =
        error instanceof Error
          ? error.message
          : "We couldn't upload that file. Please try again.";
      toast.error(errorMessage);
      setSelectedFile(null);
    }
  };

  const { getRootProps, getInputProps, open, isDragActive, isDragReject } =
    useDropzone({
      onDrop,
      accept: SUPPORTED_FILE_TYPES,
      maxFiles: 1,
      maxSize: FILE_SIZE_LIMITS.MAX_FILE_SIZE,
      disabled: isUploading,
      onDropRejected: (fileRejections) => {
        const rejection = fileRejections[0];
        if (rejection.errors[0].code === "file-too-large") {
          toast.error(
            `That file is over ${formatFileSize(FILE_SIZE_LIMITS.MAX_FILE_SIZE)}. Choose a smaller file.`
          );
        } else if (rejection.errors[0].code === "file-invalid-type") {
          toast.error("We can't read that file type. Use a PDF, Word or plain text file.");
        } else {
          toast.error(rejection.errors[0].message);
        }
      },
    });

  const maxSizeMB = FILE_SIZE_LIMITS.MAX_FILE_SIZE / (1024 * 1024);

  return (
    <div
      {...getRootProps()}
      aria-label="Add a document: drop a file here, or press Enter to choose one"
      aria-busy={isUploading}
      className={cn(
        compact
          ? "flex-row items-center gap-4 px-4 py-3.5 text-left lg:flex-col lg:gap-0 lg:px-6 lg:py-8 lg:text-center"
          : "flex-col items-center px-6 py-8 text-center",
        "flex cursor-pointer border-2 bg-card transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-background",
        isDragReject
          ? "border-destructive"
          : isDragActive
            ? "border-edition bg-edition/10"
            : isUploading
              ? "cursor-progress border-foreground/40"
              : "border-foreground hover:bg-accent/40"
      )}
    >
      <input {...getInputProps({ id: "file-upload" })} />

      <Cover
        state={isUploading ? "summarizing" : isDragReject ? "failed" : "blank"}
        size="lg"
        className={cn(
          // The narrowest phones give the cover's width to the prompt.
          compact && "h-[52px] w-[38px] max-[359px]:hidden lg:h-[96px] lg:w-[70px]",
          isDragActive && !isDragReject && "border-edition"
        )}
      />

      <div
        className={
          compact
            ? "min-w-0 flex-1 lg:mt-5 lg:min-h-[3.25rem] lg:flex-none"
            : "mt-5 min-h-[3.25rem]"
        }
        aria-live="polite"
      >
        {isUploading ? (
          <>
            <p className="text-entry font-semibold">Uploading…</p>
            {selectedFile && (
              <p className="mt-0.5 max-w-[16rem] truncate text-meta text-muted-foreground">
                {selectedFile.name} · {formatFileSize(selectedFile.size)}
              </p>
            )}
          </>
        ) : isDragReject ? (
          <>
            <p className="text-entry font-semibold text-destructive">
              We can't read that file type
            </p>
            <p className="mt-0.5 text-meta text-muted-foreground">
              Use a PDF, Word or plain text file.
            </p>
          </>
        ) : isDragActive ? (
          <>
            <p className="text-entry font-semibold">Drop it to start a new edition</p>
            <p className="mt-0.5 text-meta text-muted-foreground">
              We'll summarize it right away.
            </p>
          </>
        ) : (
          <>
            <p className="text-entry font-semibold">
              {compact ? (
                <>
                  <span className="lg:hidden">Add a PDF, Word or text file</span>
                  <span className="hidden lg:inline">Drop a PDF, Word or text file</span>
                </>
              ) : (
                "Drop a PDF, Word or text file"
              )}
            </p>
            <p className="mt-0.5 text-meta text-muted-foreground">
              Up to {maxSizeMB}MB
            </p>
          </>
        )}
      </div>

      <Button
        type="button"
        className={
          compact ? "shrink-0 lg:mt-5 lg:min-w-[9rem]" : "mt-5 min-w-[9rem]"
        }
        onClick={(event) => {
          // The zone itself also opens the picker; don't open it twice.
          event.stopPropagation();
          open();
        }}
        disabled={isUploading}
      >
        {isUploading ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden />
            Uploading
          </>
        ) : (
          "Choose a file"
        )}
      </Button>
    </div>
  );
}
