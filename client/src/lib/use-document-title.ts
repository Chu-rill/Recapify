import { useEffect } from "react";

/** Names the browser tab, history entry and screen-reader page announcement for each route. */
export function useDocumentTitle(title?: string | null) {
  useEffect(() => {
    document.title = title ? `${title} · Recapify` : "Recapify";
  }, [title]);
}
