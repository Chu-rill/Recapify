import { Cover, type CoverState } from "@/components/documents/Cover";
import { cn } from "@/lib/utils";

const STEPS: { title: string; body: string; cover: CoverState }[] = [
  {
    cover: "blank",
    title: "Upload a document",
    body: "A PDF, Word file or plain text, up to 50MB.",
  },
  {
    cover: "ready",
    title: "Read the summary",
    body: "We write a short summary and pull out the key points.",
  },
  {
    cover: "listen",
    title: "Listen, if you like",
    body: "Turn any summary into an audio recap. A green band means it's ready to play.",
  },
];

/** The three steps, told with the covers the library itself uses. */
export function EditionSteps({ className }: { className?: string }) {
  return (
    <ol className={cn("grid gap-8 sm:grid-cols-3 sm:gap-6", className)}>
      {STEPS.map((step) => (
        <li key={step.title} className="flex gap-4 sm:flex-col sm:gap-3">
          <Cover state={step.cover} />
          <div>
            <p className="font-semibold">{step.title}</p>
            <p className="mt-0.5 max-w-[34ch] text-body text-muted-foreground">
              {step.body}
            </p>
          </div>
        </li>
      ))}
    </ol>
  );
}
