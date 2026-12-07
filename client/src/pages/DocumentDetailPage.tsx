import { useDocumentTitle } from "@/lib/use-document-title";
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { toast } from "sonner";
import { useDocumentStore, useAudioStore } from "@/lib/store";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { AudioPlayer } from "@/components/ui/audio-player";
import { Cover, type CoverState } from "@/components/documents/Cover";
import { Loader2, ArrowLeft, Headphones, Download, Copy } from "lucide-react";
import { formatDate } from "@/lib/format";
import { breakable } from "@/lib/breakable";

export default function DocumentDetailPage() {
  const { documentId } = useParams<{ documentId: string }>();

  const {
    documents,
    currentDocument,
    currentSummary,
    fetchDocuments,
    fetchSummary,
  } = useDocumentStore();
  const {
    audioList,

    fetchAudioList,
    generateAudio,
    isLoading: isAudioLoading,
  } = useAudioStore();

  const [isGeneratingAudio, setIsGeneratingAudio] = useState(false);
  const [isLoadingSummary, setIsLoadingSummary] = useState(false);

  useEffect(() => {
    const loadDocumentData = async () => {
      if (!documentId) return;

      try {
        // Fetch documents if not already loaded
        if (documents.length === 0) {
          await fetchDocuments();
        }

        // Fetch summary for this document
   
        setIsLoadingSummary(true);
        await fetchSummary(documentId);
        setIsLoadingSummary(false);

        // Fetch audio summaries
        await fetchAudioList();
      } catch (error) {
        setIsLoadingSummary(false);
        toast.error("We couldn't load this document. Please try again.");
      }
    };

    loadDocumentData();
  }, [
    documentId,
    fetchDocuments,
    fetchSummary,
    fetchAudioList,
    documents.length,
  ]);

  const handleGenerateAudio = async () => {
    const summaryToUse = currentDoc?.summary || currentSummary;

    if (!summaryToUse) {
      toast.error("There's no summary to read aloud yet.");
      return;
    }

    setIsGeneratingAudio(true);

    try {
      await generateAudio(summaryToUse.id);
      toast.success("Your audio recap is ready");
    } catch (error) {
      console.error("Audio generation failed:", error);
      toast.error("We couldn't make the audio recap.", {
        description:
          error instanceof Error && error.message
            ? error.message
            : "Please try again in a moment.",
      });
    } finally {
      setIsGeneratingAudio(false);
    }
  };

  // Find the audio for this document
  const documentAudio = audioList.find(
    (audio) => audio.documentId === documentId
  );

  // Find document from the documents list - renamed to avoid conflict with global document
  const currentDoc =
    documents.find((doc) => doc.id === documentId) || currentDocument;
  useDocumentTitle(currentDoc?.fileName || "Document");

  const handleCopyText = (text: string) => {
    navigator.clipboard
      .writeText(text)
      .then(() => toast.success("Summary copied"))
      .catch(() => toast.error("Couldn't copy. Select the text and copy it instead."));
  };

  const handleDownloadAudio = (
    url: string,
    title: string,
    format: string = "mp3"
  ) => {
    const link = window.document.createElement("a");
    link.href = url;
    link.download = `${title || "audio-recap"}.${format}`;
    window.document.body.appendChild(link);
    link.click();
    window.document.body.removeChild(link);
  };

  const isLoading = isLoadingSummary || !currentDoc;

  // Use summary from document if available, fallback to store; an empty one counts as none.
  const candidate = currentDoc?.summary || currentSummary;
  const displaySummary =
    candidate && (candidate.shortSummary?.trim() || candidate.content?.trim())
      ? candidate
      : null;
  const status = currentDoc?.processingStatus?.toUpperCase();
  const isMakingAudio = isGeneratingAudio || isAudioLoading;
  const type = currentDoc?.fileName?.includes(".")
    ? currentDoc.fileName.split(".").pop()?.toUpperCase()
    : null;
  const cover: CoverState = documentAudio
    ? "listen"
    : displaySummary
      ? "ready"
      : status === "PROCESSING"
        ? "summarizing"
        : status === "FAILED"
          ? "failed"
          : "waiting";
  // Same series number the library shows: position in upload order.
  const seriesNo = currentDoc
    ? [...documents]
        .sort(
          (a, b) =>
            new Date(a.uploadedAt).getTime() - new Date(b.uploadedAt).getTime()
        )
        .findIndex((d) => d.id === currentDoc.id) + 1
    : 0;
  const notReadyMessage =
    status === "PROCESSING"
      ? "We're still summarizing this document. It will appear in your library when it's ready."
      : status === "FAILED"
        ? "We couldn't summarize this document. Go back to your library and use Retry."
        : status === "PENDING"
          ? "This document is waiting for the summarizer. Use Retry in your library in a minute."
          : "There's no summary for this document yet.";

  return (
    <>
      <div className="border-b bg-card">
        <div className="container py-7 md:py-8">
          <Link
            to="/dashboard"
            className="tap inline-flex items-center gap-1.5 text-body font-medium text-muted-foreground hover:text-foreground hover:underline"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden />
            Library
          </Link>

          {currentDoc && (
            <div className="mt-6 flex items-start gap-5 md:gap-6">
              <Cover state={cover} size="lg" className="hidden sm:flex" />
              <div className="min-w-0">
                <h1 className="text-page font-semibold break-words">
                  {breakable(currentDoc.fileName || "Untitled document")}
                </h1>
                <p className="mt-2 flex flex-wrap items-center gap-x-1.5 text-meta text-muted-foreground tabular-nums">
                  {seriesNo > 0 && <span>No.&nbsp;{seriesNo}</span>}
                  {seriesNo > 0 && <span aria-hidden>·</span>}
                  {type && <span>{type}</span>}
                  {type && <span aria-hidden>·</span>}
                  <span>{formatDate(currentDoc.uploadedAt || "")}</span>
                  <span aria-hidden>·</span>
                  {documentAudio ? (
                    <span className="font-semibold text-listen-text">Read &amp; listen</span>
                  ) : displaySummary ? (
                    <span>Ready to read</span>
                  ) : status === "FAILED" ? (
                    <span className="font-semibold text-destructive">Summary failed</span>
                  ) : (
                    <span className="font-semibold text-edition-text">Not ready yet</span>
                  )}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="container py-8 md:py-10">
        {isLoading ? (
          <div className="flex justify-center py-20" aria-busy="true">
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" aria-hidden />
            <span className="sr-only">Loading the summary</span>
          </div>
        ) : !displaySummary ? (
          <div className="max-w-[68ch] border-t-2 border-foreground pt-6">
            <p className="text-lead">{notReadyMessage}</p>
            <Button asChild variant="outline" className="mt-6">
              <Link to="/dashboard">Back to your library</Link>
            </Button>
          </div>
        ) : (
          // Wide screens: the summary keeps its reading measure and the audio
          // sits in a sticky rail beside it, so you can listen while you read.
          <div className="lg:grid lg:grid-cols-[minmax(0,68ch)_minmax(18rem,1fr)] lg:items-start lg:gap-14">
            <section
              aria-labelledby="listen-heading"
              className="mb-10 lg:sticky lg:top-24 lg:col-start-2 lg:row-start-1 lg:mb-0"
            >
              <h2 id="listen-heading" className="sr-only">
                Audio recap
              </h2>
              {documentAudio ? (
                <div className="space-y-3">
                  <AudioPlayer
                    src={documentAudio.fileUrl}
                    title="Audio recap"
                  />
                  <Button
                    variant="ghost"
                    size="sm"
                    className="-ml-3 gap-2 text-muted-foreground hover:text-foreground"
                    onClick={() =>
                      handleDownloadAudio(
                        documentAudio.fileUrl,
                        documentAudio.title || "audio-recap",
                        documentAudio.format || "mp3"
                      )
                    }
                  >
                    <Download className="h-4 w-4" aria-hidden />
                    Download audio
                  </Button>
                </div>
              ) : (
                <div className="border border-foreground bg-card">
                  <div
                    className={isMakingAudio ? "h-2 band-striped [--edition:var(--listen)]" : "h-2 border-b border-dashed border-foreground/60"}
                    aria-hidden
                  />
                  <div className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between lg:flex-col lg:items-start">
                    <div aria-live="polite">
                      <p className="font-semibold">
                        {isMakingAudio
                          ? "Making your audio recap…"
                          : "Rather listen?"}
                      </p>
                      <p className="mt-0.5 text-body text-muted-foreground">
                        {isMakingAudio
                          ? "You can keep reading. It will play here when it's ready."
                          : "Turn this summary into an audio recap you can play anywhere."}
                      </p>
                    </div>
                    <Button
                      onClick={handleGenerateAudio}
                      disabled={isMakingAudio}
                      className="shrink-0 gap-2 bg-listen text-listen-ink hover:bg-listen/90"
                    >
                      {isMakingAudio ? (
                        <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
                      ) : (
                        <Headphones className="h-4 w-4" aria-hidden />
                      )}
                      {isMakingAudio ? "Making audio" : "Make an audio recap"}
                    </Button>
                  </div>
                </div>
              )}
            </section>

            <article className="min-w-0 max-w-[68ch] lg:col-start-1 lg:row-start-1">
              {displaySummary.shortSummary?.trim() && (
                <>
                  <h2 className="border-t-2 border-foreground pt-5 text-section font-semibold">
                    In short
                  </h2>
                  <p className="mb-12 mt-3 text-lead">
                    {displaySummary.shortSummary}
                  </p>
                </>
              )}

              {displaySummary.keyPoints && displaySummary.keyPoints.length > 0 && (
                <>
                  <h2 className="border-t pt-5 text-section font-semibold">
                    Key points
                  </h2>
                  <ul className="mt-4 space-y-3">
                    {displaySummary.keyPoints.map((point, index) => (
                      <li key={index} className="flex gap-3.5 text-read">
                        <span
                          className="mt-[0.55em] h-2 w-2 flex-shrink-0 bg-edition"
                          aria-hidden
                        />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                  <div className="mb-12" />
                </>
              )}

              {displaySummary.content?.trim() && (
              <div className="flex items-center justify-between border-t pt-5">
                <h2 className="text-section font-semibold">
                  Full summary
                </h2>
                <Button
                  variant="ghost"
                  size="sm"
                  className="-mr-3 gap-1.5 text-muted-foreground hover:text-foreground"
                  onClick={() => handleCopyText(displaySummary.content)}
                >
                  <Copy className="h-4 w-4" aria-hidden />
                  Copy
                </Button>
              </div>
              )}
              {displaySummary.content?.trim() && (
                <p className="mt-3 whitespace-pre-line text-read">
                  {displaySummary.content}
                </p>
              )}

              {displaySummary.wasTruncated && (
                <p className="mt-8 border border-foreground/30 bg-card p-4 text-body text-muted-foreground">
                  <span className="font-semibold text-foreground">
                    Part of this document wasn't summarized.
                  </span>{" "}
                  It was too long to process whole, so some details may be
                  missing.
                </p>
              )}
            </article>
          </div>
        )}
      </div>
    </>
  );
}
