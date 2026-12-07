import { useDocumentTitle } from "@/lib/use-document-title";
import { useEffect, useState, useCallback, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { useDocumentStore, useAudioStore } from "@/lib/store";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import UploadDocumentForm from "@/components/documents/UploadDocumentForm";
import DocumentsList from "@/components/documents/DocumentsList";
import AudioList from "@/components/audio/AudioList";
import { AlertCircle, Loader2, RefreshCw } from "lucide-react";
import { Document } from "@/types";
import { cn } from "@/lib/utils";
import { EditionSteps } from "@/components/documents/EditionSteps";

// Only "PROCESSING" means work is running; "PENDING" waits for a retry.
const statusOf = (doc: Document) => doc.processingStatus?.toUpperCase() ?? "";

function FirstRun() {
  return (
    <section
      aria-labelledby="first-run-heading"
      className="border-t-2 border-foreground pt-6"
    >
      <h2
        id="first-run-heading"
        className="text-section font-semibold"
      >
        Your first edition starts here
      </h2>
      <p className="mt-2 max-w-[56ch] text-read text-muted-foreground">
        Recapify turns long documents into short summaries you can read or
        listen to. Each one joins your library as a numbered edition.
      </p>
      <EditionSteps className="mt-8" />
    </section>
  );
}

function LoadError({
  what,
  onRetry,
  isRetrying,
}: {
  what: string;
  onRetry: () => void;
  isRetrying: boolean;
}) {
  return (
    <div
      role="alert"
      className="flex flex-col items-center justify-center border-y-2 border-foreground py-12 px-6 text-center"
    >
      <AlertCircle
        className="h-6 w-6 text-destructive mb-3"
        aria-hidden
      />
      <p className="font-medium mb-1">We couldn't load your {what}.</p>
      <p className="text-body text-muted-foreground mb-4 max-w-sm">
        Check your connection and try again. Nothing you uploaded has been
        lost.
      </p>
      <Button variant="outline" onClick={onRetry} disabled={isRetrying}>
        {isRetrying ? (
          <Loader2 className="h-4 w-4 mr-2 animate-spin" aria-hidden />
        ) : (
          <RefreshCw className="h-4 w-4 mr-2" aria-hidden />
        )}
        Try again
      </Button>
    </div>
  );
}

function SectionSpinner({ label }: { label: string }) {
  return (
    <div className="flex justify-center border-t-2 border-foreground py-12" aria-busy="true">
      <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      <span className="sr-only">{label}</span>
    </div>
  );
}

function EmptyState({
  message,
  action,
  onAction,
}: {
  message: string;
  action: string;
  onAction: () => void;
}) {
  return (
    <div className="flex flex-col items-center justify-center border-t-2 border-foreground py-12 px-6 text-center">
      <p className="text-muted-foreground mb-4">{message}</p>
      <Button variant="outline" onClick={onAction}>
        {action}
      </Button>
    </div>
  );
}

export default function DashboardPage() {
  useDocumentTitle("Your library");
  const [activeTab, setActiveTab] = useState("documents");
  const navigate = useNavigate();
  const lastStatus = useRef(new Map<string, string>());
  const [justCompleted, setJustCompleted] = useState<Set<string>>(new Set());

  const {
    documents,
    isLoading: isDocumentLoading,
    loadError: documentLoadError,
    uploadProgress,
    fetchDocuments,
  } = useDocumentStore();

  const {
    audioList,
    isListLoading: isAudioLoading,
    loadError: audioLoadError,
    fetchAudioList,
  } = useAudioStore();

  const loadDocuments = useCallback(() => {
    // Failures surface as loadError in the store and render inline.
    fetchDocuments().catch(() => undefined);
  }, [fetchDocuments]);

  useEffect(() => {
    // Independent requests: neither section waits on the other.
    loadDocuments();
    fetchAudioList();
  }, [loadDocuments, fetchAudioList]);

  // Poll quietly while any summary is still being generated.
  const hasInFlightDocs = documents.some((doc) => statusOf(doc) === "PROCESSING");
  useEffect(() => {
    if (!hasInFlightDocs) return;
    const intervalId = setInterval(loadDocuments, 3000);
    return () => clearInterval(intervalId);
  }, [hasInFlightDocs, loadDocuments]);

  // Announce when a summary finishes; this is the moment the product pays off.
  useEffect(() => {
    const seen = lastStatus.current;
    for (const doc of documents) {
      const before = seen.get(doc.id);
      const now = statusOf(doc);
      const name = doc.fileName || "Your document";
      if (before === "PROCESSING" && now === "COMPLETED") {
        setJustCompleted((ids) => new Set(ids).add(doc.id));
        toast.success("Summary ready", {
          description: name,
          duration: 10000,
          action: {
            label: "Read summary",
            onClick: () => navigate(`/documents/${doc.id}`),
          },
        });
      } else if (before === "PROCESSING" && now === "FAILED") {
        toast.error(`We couldn't summarize ${name}`, {
          description: "Use Retry in your library to try again.",
        });
      } else if (before === "PROCESSING" && now === "PENDING") {
        toast(`${name} is waiting to be summarized`, {
          description: "The summarizer is busy. Use Retry in a minute.",
        });
      }
      seen.set(doc.id, now);
    }
  }, [documents, navigate]);

  const isFirstRun =
    !isDocumentLoading &&
    !isAudioLoading &&
    !documentLoadError &&
    documents.length === 0 &&
    audioList.length === 0;

  const counts = [
    documents.length > 0 &&
      `${documents.length} ${documents.length === 1 ? "document" : "documents"}`,
    audioList.length > 0 &&
      `${audioList.length} audio ${audioList.length === 1 ? "recap" : "recaps"}`,
  ].filter(Boolean);

  return (
    <>
      <div className="border-b bg-card">
        <div className="container flex flex-wrap items-baseline justify-between gap-x-8 gap-y-1 py-7 md:py-8">
          <h1 className="text-page font-semibold">
            Your library
          </h1>
          {counts.length > 0 && (
            <p className="text-read text-muted-foreground tabular-nums">
              {counts.join(" · ")}
            </p>
          )}
        </div>
      </div>

      <div className="container grid grid-cols-1 gap-10 py-8 md:py-10 lg:grid-cols-[22rem_1fr] lg:items-start lg:gap-14 xl:grid-cols-[24rem_1fr]">
        <section aria-labelledby="upload-heading" className="lg:sticky lg:top-24">
          <h2
            id="upload-heading"
            className={cn(
              "text-section font-semibold lg:flex lg:h-9 lg:items-center",
              !isFirstRun && "mb-4 lg:mb-0"
            )}
          >
            Add a document
          </h2>
          <p
            className={cn(
              "mt-0.5 text-body text-muted-foreground",
              // The compact row says the same thing below lg; keep one voice.
              isFirstRun ? "mb-4" : "sr-only lg:not-sr-only lg:mb-4"
            )}
          >
            We'll summarize it; you can listen after.
          </p>
          <UploadDocumentForm compact={!isFirstRun} />

          {uploadProgress > 0 && uploadProgress < 100 && (
            <div className="mt-4 space-y-2">
              <Progress
                value={uploadProgress}
                className="h-1.5 w-full rounded-none bg-muted [&>div]:bg-edition"
                aria-label="Upload progress"
              />
              <p className="text-center text-meta text-muted-foreground tabular-nums">
                Uploading: {uploadProgress}%
              </p>
            </div>
          )}
        </section>

        {isFirstRun ? (
          <FirstRun />
        ) : (
          <section aria-labelledby="library-heading" className="min-w-0">
            <Tabs value={activeTab} onValueChange={setActiveTab}>
              <div className="mb-4 flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
                <h2
                  id="library-heading"
                  className="text-section font-semibold"
                >
                  Editions
                </h2>
                <TabsList>
                  <TabsTrigger value="documents">
                    Documents
                    {documents.length > 0 && (
                      <span className="ml-1.5 tabular-nums opacity-70">
                        {documents.length}
                      </span>
                    )}
                  </TabsTrigger>
                  <TabsTrigger value="audio">
                    Audio recaps
                    {audioList.length > 0 && (
                      <span className="ml-1.5 tabular-nums opacity-70">
                        {audioList.length}
                      </span>
                    )}
                  </TabsTrigger>
                </TabsList>
              </div>

              <TabsContent value="documents" className="mt-0">
                {isDocumentLoading ? (
                  <SectionSpinner label="Loading your documents" />
                ) : documentLoadError && documents.length === 0 ? (
                  <LoadError
                    what="documents"
                    onRetry={loadDocuments}
                    isRetrying={isDocumentLoading}
                  />
                ) : documents.length === 0 ? (
                  <EmptyState
                    message="No documents yet. Your audio recaps are still here."
                    action="Choose a file"
                    onAction={() =>
                      document.getElementById("file-upload")?.click()
                    }
                  />
                ) : (
                  <DocumentsList
                    documents={documents}
                    justCompletedIds={justCompleted}
                  />
                )}
              </TabsContent>

              <TabsContent value="audio" className="mt-0">
                {isAudioLoading ? (
                  <SectionSpinner label="Loading your audio recaps" />
                ) : audioLoadError && audioList.length === 0 ? (
                  <LoadError
                    what="audio recaps"
                    onRetry={() => fetchAudioList()}
                    isRetrying={isAudioLoading}
                  />
                ) : audioList.length === 0 ? (
                  <EmptyState
                    message="No audio recaps yet. Open a summary and choose Make an audio recap."
                    action="Show documents"
                    onAction={() => setActiveTab("documents")}
                  />
                ) : (
                  <AudioList audioList={audioList} />
                )}
              </TabsContent>
            </Tabs>
          </section>
        )}
      </div>
    </>
  );
}
