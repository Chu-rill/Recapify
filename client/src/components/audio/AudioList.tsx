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
import { useState } from "react";
import { toast } from "sonner";
import { Audio } from "@/types";
import { useAudioStore } from "@/lib/store";
import { Button } from "@/components/ui/button";
import { AudioPlayer } from "@/components/ui/audio-player";
import { Download, Loader2, Play, Trash2, Volume2 } from "lucide-react";
import { formatDate, formatTime } from "@/lib/format";
import { cn } from "@/lib/utils";

interface AudioListProps {
  audioList: Audio[];
}

export default function AudioList({ audioList }: AudioListProps) {
  const { deleteAudio, deletingId } = useAudioStore();
  const [activeId, setActiveId] = useState<string | null>(null);
  const active = audioList.find((audio) => audio.id === activeId) ?? null;

  const [toDelete, setToDelete] = useState<Audio | null>(null);
  const isDeletingTarget = !!toDelete && deletingId === toDelete.id;

  const confirmDelete = async () => {
    if (!toDelete) return;
    try {
      await deleteAudio(toDelete.id);
      if (toDelete.id === activeId) setActiveId(null);
      toast.success("Audio recap deleted");
      setToDelete(null);
    } catch (error) {
      toast.error("We couldn't delete the audio recap. Please try again.");
    }
  };

  const handleDownloadAudio = (audio: Audio) => {
    const link = document.createElement("a");
    link.href = audio.fileUrl;
    link.download = `${audio.title || "audio-recap"}.${audio.format || "mp3"}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (audioList.length === 0) {
    return (
      <div className="text-center py-8">
        <p className="text-muted-foreground">No audio recaps yet</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {active && (
        <AudioPlayer
          key={active.id}
          src={active.fileUrl}
          title={active.title}
          autoPlay
          compact
        />
      )}

      <ul className="border-t-2 border-foreground">
        {audioList.map((audio) => {
          const isActive = audio.id === activeId;
          const isDeleting = deletingId === audio.id;
          const meta = [
            Number.isFinite(audio.duration) && audio.duration > 0
              ? formatTime(audio.duration)
              : null,
            audio.createdAt ? formatDate(audio.createdAt) : null,
          ].filter(Boolean);

          return (
            <li
              key={audio.id}
              className={cn(
                "flex items-center gap-4 border-b py-3.5",
                isActive && "bg-card"
              )}
            >
              <Button
                variant={isActive ? "default" : "outline"}
                size="icon"
                className={cn(
                  "h-11 w-11 flex-shrink-0 rounded-full",
                  isActive
                    ? "bg-listen text-listen-ink hover:bg-listen/90"
                    : "border-listen text-listen-text hover:bg-listen/10 hover:text-listen-text"
                )}
                aria-label={
                  isActive ? `Now playing: ${audio.title}` : `Play ${audio.title}`
                }
                aria-pressed={isActive}
                onClick={() => setActiveId(audio.id)}
              >
                {isActive ? (
                  <Volume2 className="h-4 w-4" aria-hidden />
                ) : (
                  <Play className="h-4 w-4" aria-hidden />
                )}
              </Button>

              <div className="min-w-0 flex-1">
                <p className="truncate text-entry font-semibold" title={audio.title}>
                  {audio.title}
                </p>
                {meta.length > 0 && (
                  <p className="mt-0.5 text-meta text-muted-foreground tabular-nums">
                    {meta.join(" · ")}
                  </p>
                )}
              </div>

              <div className="flex flex-shrink-0 items-center gap-1">
                <Button
                  variant="ghost"
                  size="icon"
                  className="text-muted-foreground hover:text-foreground"
                  aria-label={`Download ${audio.title}`}
                  title="Download"
                  onClick={() => handleDownloadAudio(audio)}
                >
                  <Download className="h-4 w-4" aria-hidden />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="text-muted-foreground hover:text-foreground"
                  aria-label={`Delete ${audio.title}`}
                  title="Delete"
                  disabled={isDeleting}
                  onClick={() => setToDelete(audio)}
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

      <AlertDialog
        open={!!toDelete}
        onOpenChange={(open) => {
          if (!open && !isDeletingTarget) setToDelete(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              Delete {toDelete?.title || "this audio recap"}?
            </AlertDialogTitle>
            <AlertDialogDescription>
              The summary stays in your library, and you can make a new recap
              from it any time.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeletingTarget}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={(event) => {
                // Keep the dialog open until the delete settles.
                event.preventDefault();
                confirmDelete();
              }}
              disabled={isDeletingTarget}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {isDeletingTarget ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden />
                  Deleting…
                </>
              ) : (
                "Delete recap"
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
