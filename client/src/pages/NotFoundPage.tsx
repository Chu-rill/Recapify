import { useDocumentTitle } from "@/lib/use-document-title";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { useAuthStore } from "@/lib/store";
import { Cover } from "@/components/documents/Cover";

export default function NotFoundPage() {
  useDocumentTitle("Page not found");
  const navigate = useNavigate();
  const { isAuthenticated } = useAuthStore();

  return (
    <div className="container py-16 md:py-24">
      <div className="flex max-w-2xl flex-col gap-8 sm:flex-row sm:items-start">
        <Cover state="failed" className="h-[140px] w-[100px]" />
        <div>
          <h1 className="text-page font-semibold">
            This edition doesn't exist
          </h1>
          <p className="mt-4 max-w-[48ch] text-lead text-muted-foreground">
            The page you're looking for isn't here (error 404). It may have
            been moved or deleted.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild size="lg">
              <Link to={isAuthenticated ? "/dashboard" : "/"}>
                {isAuthenticated ? "Back to your library" : "Back to home"}
              </Link>
            </Button>
            <Button size="lg" variant="outline" onClick={() => navigate(-1)}>
              Go back
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
