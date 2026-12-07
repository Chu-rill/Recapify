import { useState, useRef, useEffect } from "react";
import { Slider } from "@/components/ui/slider";
import { Button } from "@/components/ui/button";
import {
  Play,
  Pause,
  Volume2,
  VolumeX,
  RotateCcw,
  RotateCw,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { formatTime } from "@/lib/format";

interface AudioPlayerProps {
  src: string;
  title?: string;
  className?: string;
  /** Start playing as soon as it mounts (the user just pressed play). */
  autoPlay?: boolean;
  /** Drop the volume controls; the device volume covers it. */
  compact?: boolean;
}

export function AudioPlayer({
  src,
  title,
  className,
  autoPlay = false,
  compact = false,
}: AudioPlayerProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  // While a finger or pointer is on the seek bar, show the target time but
  // only seek on release, so a vertical swipe that starts on the bar scrolls
  // the page without jumping the recap.
  const [scrubTime, setScrubTime] = useState<number | null>(null);
  const [volume, setVolume] = useState(0.8);
  const [isMuted, setIsMuted] = useState(false);

  const audioRef = useRef<HTMLAudioElement>(null);

  // Handle play/pause
  const togglePlay = () => {
    if (isPlaying) {
      audioRef.current?.pause();
    } else {
      void audioRef.current?.play();
    }
    setIsPlaying(!isPlaying);
  };

  // Handle seeking
  const handleSeek = (value: number[]) => {
    if (audioRef.current) {
      audioRef.current.currentTime = value[0];
      setCurrentTime(value[0]);
    }
  };

  // Handle volume change
  const handleVolumeChange = (value: number[]) => {
    if (audioRef.current) {
      const newVolume = value[0];
      setVolume(newVolume);
      audioRef.current.volume = newVolume;
      setIsMuted(newVolume === 0);
    }
  };

  // Toggle mute
  const toggleMute = () => {
    if (audioRef.current) {
      if (isMuted) {
        audioRef.current.volume = volume;
      } else {
        audioRef.current.volume = 0;
      }
      setIsMuted(!isMuted);
    }
  };

  // Skip forward/backward
  const skip = (seconds: number) => {
    if (audioRef.current) {
      audioRef.current.currentTime += seconds;
    }
  };

  useEffect(() => {
    if (!autoPlay || !audioRef.current) return;
    audioRef.current
      .play()
      .then(() => setIsPlaying(true))
      .catch(() => setIsPlaying(false));
  }, [autoPlay]);

  // Update current time
  useEffect(() => {
    const audio = audioRef.current;

    const updateTime = () => {
      if (audio) {
        setCurrentTime(audio.currentTime);
      }
    };

    const handleAudioEnd = () => {
      setIsPlaying(false);
      setCurrentTime(0);
    };

    const handleLoadedMetadata = () => {
      if (audio) {
        setDuration(audio.duration);
      }
    };

    audio?.addEventListener("timeupdate", updateTime);
    audio?.addEventListener("ended", handleAudioEnd);
    audio?.addEventListener("loadedmetadata", handleLoadedMetadata);

    return () => {
      audio?.removeEventListener("timeupdate", updateTime);
      audio?.removeEventListener("ended", handleAudioEnd);
      audio?.removeEventListener("loadedmetadata", handleLoadedMetadata);
    };
  }, []);

  return (
    <div
      className={cn(
        "w-full overflow-hidden border border-foreground bg-card",
        className
      )}
    >
      {/* The listen band: this edition can be heard. */}
      <div className="band-listen h-2" aria-hidden />
      <div className="p-4">
      <audio ref={audioRef} src={src} preload="metadata" />

      {title && (
        <div className="mb-3 truncate font-semibold">{title}</div>
      )}

      <div className="flex items-center justify-between mb-3">
        <span className="w-10 text-sm text-muted-foreground tabular-nums">
          {formatTime(scrubTime ?? currentTime)}
        </span>
        <Slider
          value={[scrubTime ?? currentTime]}
          max={duration || 100}
          step={0.1}
          onValueChange={(value) => setScrubTime(value[0])}
          onValueCommit={(value) => {
            handleSeek(value);
            setScrubTime(null);
          }}
          // The browser took the gesture as a scroll: drop the preview.
          onPointerCancel={() => setScrubTime(null)}
          className="mx-3 w-full"
          aria-label="Seek"
        />
        <span className="w-10 text-right text-sm text-muted-foreground tabular-nums">
          {formatTime(duration)}
        </span>
      </div>

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="icon"
            onClick={() => skip(-10)}
            aria-label="Back 10 seconds"
          >
            <span className="relative grid place-items-center" aria-hidden>
              <RotateCcw className="h-6 w-6" strokeWidth={1.5} />
              <span className="absolute text-[8px] font-bold leading-none tabular-nums">10</span>
            </span>
          </Button>

          <Button
            size="icon"
            onClick={togglePlay}
            aria-label={isPlaying ? "Pause" : "Play"}
            className="h-11 w-11 rounded-full bg-listen text-listen-ink hover:bg-listen/90"
          >
            {isPlaying ? (
              <Pause className="h-5 w-5" />
            ) : (
              <Play className="h-5 w-5" />
            )}
          </Button>

          <Button
            variant="outline"
            size="icon"
            onClick={() => skip(10)}
            aria-label="Forward 10 seconds"
          >
            <span className="relative grid place-items-center" aria-hidden>
              <RotateCw className="h-6 w-6" strokeWidth={1.5} />
              <span className="absolute text-[8px] font-bold leading-none tabular-nums">10</span>
            </span>
          </Button>
        </div>

        {!compact && (
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="icon"
            onClick={toggleMute}
            aria-label={isMuted ? "Unmute" : "Mute"}
          >
            {isMuted ? (
              <VolumeX className="h-4 w-4" />
            ) : (
              <Volume2 className="h-4 w-4" />
            )}
          </Button>

          <Slider
            value={[isMuted ? 0 : volume]}
            max={1}
            step={0.01}
            onValueChange={handleVolumeChange}
            className="w-24"
            aria-label="Volume"
          />
        </div>
        )}
      </div>
      </div>
    </div>
  );
}
