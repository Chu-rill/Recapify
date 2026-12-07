import { useDocumentTitle } from "@/lib/use-document-title";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { useAuthStore } from "@/lib/store";
import { Cover, type CoverState } from "@/components/documents/Cover";
import { EditionSteps } from "@/components/documents/EditionSteps";

// A sample shelf: how a library reads at a glance. Labelled as a sample on the page.
const SHELF: { no: number; title: string; state: CoverState; label: string }[] = [
  { no: 1, title: "Thinking in Systems ch1-3", state: "listen", label: "Read & listen" },
  { no: 2, title: "Q3 Board Update", state: "ready", label: "Ready to read" },
  { no: 3, title: "lecture-notes-week7", state: "summarizing", label: "Summarizing…" },
];

export default function HomePage() {
  useDocumentTitle("Summaries you can listen to");
  const { isAuthenticated } = useAuthStore();
  const primary = isAuthenticated
    ? { to: "/dashboard", label: "Go to your library" }
    : { to: "/signup", label: "Get started free" };

  return (
    <>
      <section className="border-b bg-card">
        <div className="container grid grid-cols-1 items-center gap-14 py-16 md:py-24 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
          <div>
            <h1 className="max-w-[14ch] text-display font-semibold">
              Summaries you can listen to.
            </h1>
            <p className="mt-6 max-w-[48ch] text-lead text-muted-foreground">
              Upload a PDF, Word file or plain text. Recapify writes a short
              summary with the key points, and can read it to you as an audio
              recap.
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Button asChild size="lg">
                <Link to={primary.to}>{primary.label}</Link>
              </Button>
              {!isAuthenticated && (
                <Button asChild size="lg" variant="outline">
                  <Link to="/login">Log in</Link>
                </Button>
              )}
            </div>
          </div>

          <figure aria-label="A sample library" className="min-w-0">
            <ul className="flex items-end gap-5 sm:gap-8">
              {SHELF.map((item) => (
                <li key={item.no} className="min-w-0 flex-1">
                  <Cover
                    state={item.state}
                    className="h-auto w-full max-w-[150px] aspect-[5/7]"
                  />
                  <p className="mt-3 text-meta text-muted-foreground tabular-nums">
                    No.&nbsp;{item.no}
                  </p>
                  <p className="truncate font-semibold" title={item.title}>
                    {item.title}
                  </p>
                  <p
                    className={
                      item.state === "listen"
                        ? "text-meta font-semibold text-listen-text"
                        : item.state === "summarizing"
                          ? "text-meta font-semibold text-edition-text"
                          : "text-meta text-muted-foreground"
                    }
                  >
                    {item.label}
                  </p>
                </li>
              ))}
            </ul>
            <figcaption className="mt-5 text-meta text-muted-foreground">
              A sample library. Every document becomes a numbered edition: its
              bands show whether it's ready to read and whether you can listen.
            </figcaption>
          </figure>
        </div>
      </section>

      <section aria-labelledby="how-heading" className="container py-16 md:py-24">
        <h2
          id="how-heading"
          className="border-t-2 border-foreground pt-5 text-title font-semibold"
        >
          How it works
        </h2>
        <EditionSteps className="mt-10" />
      </section>

      <section className="container">
        <div className="flex flex-col gap-6 bg-edition px-6 py-10 text-edition-ink sm:px-10 md:flex-row md:items-center md:justify-between">
          <h2 className="max-w-[22ch] text-title font-semibold">
            Start your library with the next long read.
          </h2>
          <Button
            asChild
            size="lg"
            className="shrink-0 bg-edition-ink text-edition hover:bg-edition-ink/85"
          >
            <Link to={primary.to}>{primary.label}</Link>
          </Button>
        </div>
      </section>
    </>
  );
}
