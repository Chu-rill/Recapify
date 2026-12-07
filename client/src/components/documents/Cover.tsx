import { cn } from "@/lib/utils";

/**
 * A miniature pocket-edition cover. The bands carry the document's state by form:
 *  ready     – solid orange bands (a summary to read)
 *  listen    – orange top, green bottom (an audio recap exists too)
 *  summarizing – striped bands, still printing
 *  waiting   – empty outlined bands, queued
 *  failed    – blank cover struck through
 *  blank     – an unprinted cover, inviting the first edition
 */
export type CoverState =
  | "ready"
  | "listen"
  | "summarizing"
  | "waiting"
  | "failed"
  | "blank";

interface CoverProps {
  state: CoverState;
  size?: "sm" | "md" | "lg";
  /** Play the one authored moment: the band fills in solid. */
  justCompleted?: boolean;
  className?: string;
}

const SIZES = {
  sm: "h-[52px] w-[38px]",
  md: "h-[62px] w-[46px]",
  lg: "h-[96px] w-[70px]",
};

export function Cover({
  state,
  size = "md",
  justCompleted = false,
  className,
}: CoverProps) {
  const top =
    state === "summarizing"
      ? "band-striped"
      : state === "ready" || state === "listen"
        ? "band-solid"
        : "";
  const bottom =
    state === "listen"
      ? "band-listen"
      : state === "summarizing"
        ? "band-striped"
        : state === "ready"
          ? "band-solid"
          : "";
  const hollow = state === "waiting" || state === "blank";

  return (
    <span
      aria-hidden
      className={cn(
        "relative flex flex-shrink-0 flex-col overflow-hidden border border-foreground bg-card",
        hollow && "border-dashed",
        SIZES[size],
        className
      )}
    >
      <span
        className={cn(
          "h-[30%]",
          top,
          justCompleted && "band-fill",
          hollow && "border-b border-dashed border-foreground/60"
        )}
      />
      <span className="flex flex-1 flex-col justify-center gap-[3px] px-[18%]">
        {/* Title rules: the cover's printed title, abstracted. */}
        <span className="h-px w-full bg-foreground/70" />
        <span className="h-px w-2/3 bg-foreground/40" />
      </span>
      <span
        className={cn(
          "h-[30%]",
          bottom,
          justCompleted && "band-fill",
          hollow && "border-t border-dashed border-foreground/60"
        )}
      />
      {state === "failed" && (
        <span className="absolute inset-0 bg-[linear-gradient(to_top_right,transparent_calc(50%-1px),hsl(var(--destructive))_calc(50%-1px)_calc(50%+1px),transparent_calc(50%+1px))]" />
      )}
    </span>
  );
}
