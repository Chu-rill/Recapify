import { useState } from "react";
import { breakable } from "@/lib/breakable";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import { Document } from "@/types";
import { useAudioStore, useDocumentStore } from "@/lib/store";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Trash2, Loader2, RefreshCw, Headphones } from "lucide-react";
import { Cover, type CoverState } from "@/components/documents/Cover";
import { formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";

interface DocumentsListProps {
  documents: Document[];
  /** Documents whose summary just finished: their covers fill in once. */
  justCompletedIds?: Set<string>;
}

/** Short, recognisable file type: "PDF", "DOCX", "TXT". */
const fileTypeLabel = (doc: Document) => {
  const ext = doc.fileName?.split(".").pop();
  if (ext && ext.length <= 5 && ext !== doc.fileName) return ext.toUpperCase();
  const fromMime = doc.fileType?.split("/").pop();
  return fromMime && fromMime.length <= 5 ? fromMime.toUpperCase() : null;
};

export default function DocumentsList({
  documents,
  justCompletedIds,
}: DocumentsListProps) {
  const { deleteDocument, deletingId, retrySummary, retryingIds } =
    useDocumentStore();
  const audioList = useAudioStore((state) => state.audioList);
  const documentsWithAudio = new Set(audioList.map((a) => a.documentId));
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [documentToDelete, setDocumentToDelete] = useState<string | null>(null);

  const handleDeleteClick = (documentId: string) => {
    setDocumentToDelete(documentId);
    setDeleteDialogOpen(true);
  };

  const documentToDeleteName = documents.find(
    (d) => d.id === documentToDelete
  )?.fileName;

  const isDeletingTarget =
    documentToDelete !== null && deletingId === documentToDelete;

  const confirmDelete = async (event: React.MouseEvent) => {
    // Keep the dialog open until the request settles, so progress and failure stay visible.
    event.preventDefault();
    if (!documentToDelete) return;

    try {
      await deleteDocument(documentToDelete);
      toast.success("Document deleted");
      setDeleteDialogOpen(false);
      setDocumentToDelete(null);
    } catch (error) {
      toast.error("We couldn't delete the document. Please try again.");
    }
  };

  const handleDialogOpenChange = (open: boolean) => {
    if (isDeletingTarget) return;
    setDeleteDialogOpen(open);
    if (!open) setDocumentToDelete(null);
  };

  const generateAudio = useAudioStore((state) => state.generateAudio);
  const [makingAudioId, setMakingAudioId] = useState<string | null>(null);

  const handleMakeAudio = async (documentId: string, summaryId: string) => {
    setMakingAudioId(documentId);
    try {
      await generateAudio(summaryId);
      toast.success("Your audio recap is ready", {
        description: "Its cover now carries the green band.",
      });
    } catch (error) {
      toast.error("We couldn't make the audio recap.", {
        description: "Please try again in a moment.",
      });
    } finally {
      setMakingAudioId(null);
    }
  };

  const handleRetrySummary = async (documentId: string) => {
    // Success is announced by the dashboard when the status flips to ready.
    try {
      await retrySummary(documentId);
    } catch (error) {
      toast.error("We couldn't summarize it this time.", {
        description:
          error instanceof Error && /rate limit/i.test(error.message)
            ? "The summarizer is busy. Wait a minute, then try again."
            : "Please try again in a moment.",
      });
    }
  };

  if (!documents || documents.length === 0) return null;

  // Series numbers follow upload order, so No. 1 is always the first edition.
  const byUpload = [...documents].sort(
    (a, b) =>
      new Date(a.uploadedAt).getTime() - new Date(b.uploadedAt).getTime()
  );
  const seriesNo = new Map(byUpload.map((doc, i) => [doc.id, i + 1]));
  // The library reads as a run of editions: newest on top, No. 1 at the end.
  const ordered = byUpload.reverse();

  return (
    <>
      <ul className="border-t-2 border-foreground">
        {ordered.map((document) => {
          const status = document.processingStatus?.toUpperCase();
          const isProcessing = status === "PROCESSING";
          // Queued but not running (e.g. the summarizer was rate-limited): needs a nudge.
          const isWaiting = !isProcessing && (status === "PENDING" || !status);
          const isFailed = status === "FAILED";
          const isOpenable = !isProcessing && !isWaiting;
          const isDeleting = deletingId === document.id;
          const isRetrying = retryingIds.includes(document.id);
          const name = document.fileName || "Unnamed document";
          const type = fileTypeLabel(document);
          const excerpt =
            status === "COMPLETED" ? document.summary?.shortSummary?.trim() : "";
          const hasAudio = documentsWithAudio.has(document.id);
          const cover: CoverState = isProcessing
            ? "summarizing"
            : isWaiting
              ? "waiting"
              : isFailed
                ? "failed"
                : hasAudio
                  ? "listen"
                  : "ready";

          return (
            <li
              key={document.id}
              className={cn(
                "relative grid grid-cols-[auto_1fr_auto] items-start gap-x-4 border-b py-4 sm:grid-cols-[3rem_auto_1fr_auto] sm:gap-x-5",
                isOpenable &&
                  "transition-colors hover:bg-card focus-within:bg-card"
              )}
            >
              <span className="hidden pt-1 text-meta text-muted-foreground tabular-nums sm:block">
                No.&nbsp;{seriesNo.get(document.id)}
              </span>

              <Cover
                state={cover}
                justCompleted={justCompletedIds?.has(document.id)}
              />

              <div className="min-w-0">
                {!isOpenable ? (
                  <p className="line-clamp-2 text-entry font-semibold break-words" title={name}>
                    {breakable(name)}
                  </p>
                ) : (
                  // Stretched link: the whole row opens the document.
                  <Link
                    to={`/documents/${document.id}`}
                    title={name}
                    className="line-clamp-2 text-entry font-semibold break-words decoration-2 hover:underline after:absolute after:inset-0 focus-visible:outline-none focus-visible:after:ring-2 focus-visible:after:ring-inset focus-visible:after:ring-ring"
                  >
                    {breakable(name)}
                  </Link>
                )}
                {/* Each item carries its own leading dot; the row clips the dot of any
                    item that starts a line, so a wrapped line never opens with "·". */}
                <p className="mt-0.5 overflow-hidden text-meta text-muted-foreground tabular-nums">
                  <span className="-ml-[1.25em] flex flex-wrap [&>span]:whitespace-nowrap [&>span]:before:inline-block [&>span]:before:w-[1.25em] [&>span]:before:text-center [&>span]:before:content-['·']">
                    <span className="sm:hidden">No.&nbsp;{seriesNo.get(document.id)}</span>
                    {type && <span>{type}</span>}
                    <span>{formatDate(document.uploadedAt)}</span>
                    {/* Status: its own line on phones, inline from sm up. */}
                    <span className="basis-full sm:basis-auto">
                      {isProcessing ? (
                        <span className="font-semibold text-edition-text">Summarizing…</span>
                      ) : isWaiting ? (
                        <span className="font-semibold text-foreground">Waiting to summarize</span>
                      ) : isFailed ? (
                        <span className="font-semibold text-destructive">Summary failed</span>
                      ) : hasAudio ? (
                        <span className="font-semibold text-listen-text">Read &amp; listen</span>
                      ) : (
                        "Ready to read"
                      )}
                    </span>
                  </span>
                </p>
                {excerpt && (
                  <p className="mt-1.5 max-w-[68ch] text-body text-foreground/80 line-clamp-2">
                    {excerpt}
                  </p>
                )}
                {/* Phones: actions sit under the text so titles and dates keep the width. */}
                <div className="relative z-10 mt-3 flex flex-wrap gap-2 empty:hidden sm:hidden">
                {cover === "ready" && document.summary?.id && (
                  <Button
                    variant="outline"
                    size="sm"
                    className="gap-1.5 border-listen text-listen-text hover:bg-listen/10 hover:text-listen-text sm:inline-flex"
                    disabled={makingAudioId === document.id}
                    onClick={() =>
                      handleMakeAudio(document.id, document.summary!.id)
                    }
                  >
                    {makingAudioId === document.id ? (
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
                    ) : (
                      <Headphones className="h-4 w-4" aria-hidden />
                    )}
                    {makingAudioId === document.id ? "Making audio" : "Make audio"}
                  </Button>
                )}
                {(isFailed || isWaiting) && (
                  <Button
                    variant="outline"
                    size="sm"
                    className="gap-1.5"
                    disabled={isRetrying}
                    onClick={() => handleRetrySummary(document.id)}
                  >
                    {isRetrying ? (
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
                    ) : (
                      <RefreshCw className="h-4 w-4" aria-hidden />
                    )}
                    Retry
                  </Button>
                )}
                </div>
              </div>

              <div className="relative z-10 flex flex-shrink-0 items-center gap-1">
                <div className="hidden items-center gap-1 sm:flex">
                {cover === "ready" && document.summary?.id && (
                  <Button
                    variant="outline"
                    size="sm"
                    className="gap-1.5 border-listen text-listen-text hover:bg-listen/10 hover:text-listen-text sm:inline-flex"
                    disabled={makingAudioId === document.id}
                    onClick={() =>
                      handleMakeAudio(document.id, document.summary!.id)
                    }
                  >
                    {makingAudioId === document.id ? (
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
                    ) : (
                      <Headphones className="h-4 w-4" aria-hidden />
                    )}
                    {makingAudioId === document.id ? "Making audio" : "Make audio"}
                  </Button>
                )}
                {(isFailed || isWaiting) && (
                  <Button
                    variant="outline"
                    size="sm"
                    className="gap-1.5"
                    disabled={isRetrying}
                    onClick={() => handleRetrySummary(document.id)}
                  >
                    {isRetrying ? (
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
                    ) : (
                      <RefreshCw className="h-4 w-4" aria-hidden />
                    )}
                    Retry
                  </Button>
                )}
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  className="text-muted-foreground hover:text-foreground"
                  aria-label={`Delete ${name}`}
                  title="Delete"
                  disabled={isDeleting}
                  onClick={() => handleDeleteClick(document.id)}
                >
                  {isDeleting ? (
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
                  ) : (
                    <Trash2 className="h-4 w-4" aria-hidden />
                  )}
                </Button>
              </div>
            </li>
          );
        })}
      </ul>

      <AlertDialog open={deleteDialogOpen} onOpenChange={handleDialogOpenChange}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              Delete {documentToDeleteName ?? "this document"}?
            </AlertDialogTitle>
            <AlertDialogDescription>
              Its summary and any audio recap go with it. This can't be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeletingTarget}>
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDelete}
              disabled={isDeletingTarget}
              className="bg-destructive hover:bg-destructive/90"
            >
              {isDeletingTarget ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Deleting…
                </>
              ) : (
                "Delete document"
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
