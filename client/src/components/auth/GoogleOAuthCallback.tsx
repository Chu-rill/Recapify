import { useDocumentTitle } from "@/lib/use-document-title";
import { useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useAuthStore } from "@/lib/store";
import { toast } from "sonner";

const GoogleOAuthCallback = () => {
  useDocumentTitle("Logging you in");
  const navigate = useNavigate();
  const { handleGoogleCallback, isLoading } = useAuthStore(); // Also destructure 'user' for a potential check
  const [searchParams] = useSearchParams();

  useEffect(() => {
    const token = searchParams.get("token");

    if (token) {
      const processGoogleAuth = async () => {
        try {
          await handleGoogleCallback(token);

          toast.success("You're logged in");
          navigate("/dashboard"); // Redirect to your desired page after successful login
        } catch (error) {
          console.error("Google authentication process failed:", error); // Log the error for debugging
          toast.error("We couldn't log you in with Google. Please try again.");
          navigate("/login"); // Redirect to login page on failure
        }
      };

      processGoogleAuth();
    } else {
      toast.error("We couldn't log you in with Google. Please try again.");
      navigate("/login"); // Redirect to login if no token is present
    }
  }, [handleGoogleCallback, navigate, searchParams]); // user is not a direct dependency for useEffect, but for logic inside

  return (
    <div className="flex min-h-screen items-center justify-center">
      <p>Logging you in with Google…</p>
      {isLoading && (
        <div className="ml-2 animate-spin rounded-full h-6 w-6 border-b-2 border-muted-foreground" />
      )}
    </div>
  );
};

export default GoogleOAuthCallback;
