import { useDocumentTitle } from "@/lib/use-document-title";
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { useAuthStore, useDocumentStore, useAudioStore } from '@/lib/store';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { LogOut, Loader2 } from 'lucide-react';

export default function ProfilePage() {
  useDocumentTitle("Profile");
  const navigate = useNavigate();
  const { user, isLoading, logout, deleteAccount } = useAuthStore();
  const { resetState: resetDocumentState } = useDocumentStore();
  const { resetState: resetAudioState } = useAudioStore();
  
  const [isDeleting, setIsDeleting] = useState(false);
  
  const handleLogout = () => {
    logout();
    resetDocumentState();
    resetAudioState();
    navigate('/');
    toast.success('Logged out');
  };
  
  const handleDeleteAccount = async () => {
    setIsDeleting(true);
    try {
      await deleteAccount();
      resetDocumentState();
      resetAudioState();
      navigate('/');
      toast.success('Your account was deleted');
    } catch (error) {
      toast.error("We couldn't delete your account. Please try again.");
    } finally {
      setIsDeleting(false);
    }
  };
  
  const role = user?.role === 'admin' ? 'Administrator' : 'Member';

  return (
    <>
      <div className="border-b bg-card">
        <div className="container py-7 md:py-8">
          <h1 className="text-page font-semibold">
            {user?.username || 'Your account'}
          </h1>
        </div>
      </div>

      <div className="container py-8 md:py-10">
        <div className="max-w-3xl">
        <section aria-labelledby="account-heading">
          <h2
            id="account-heading"
            className="border-t-2 border-foreground pt-5 text-section font-semibold"
          >
            Account
          </h2>

          {isLoading ? (
            <div className="flex justify-center py-12" aria-busy="true">
              <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" aria-hidden />
              <span className="sr-only">Loading your account</span>
            </div>
          ) : (
            <dl className="mt-2 text-read">
              {[
                ['Name', user?.username],
                ['Email', user?.email],
                ...(user?.phone ? [['Phone', user.phone]] : []),
                ['Role', role],
              ].map(([label, value]) => (
                <div
                  key={label}
                  className="grid grid-cols-[7rem_1fr] gap-4 border-b py-3.5 sm:grid-cols-[10rem_1fr]"
                >
                  <dt className="text-muted-foreground">{label}</dt>
                  <dd className="min-w-0 [overflow-wrap:anywhere]">{value || '—'}</dd>
                </div>
              ))}
              <div className="grid grid-cols-[7rem_1fr] gap-4 border-b py-3.5 sm:grid-cols-[10rem_1fr]">
                <dt className="text-muted-foreground">Email status</dt>
                <dd>
                  {user?.isVerified ? (
                    <span className="font-semibold text-listen-text">Verified</span>
                  ) : (
                    <span className="font-semibold text-edition-text">Not verified yet</span>
                  )}
                </dd>
              </div>
            </dl>
          )}

          <Button variant="outline" className="mt-8 gap-2" onClick={handleLogout}>
            <LogOut className="h-4 w-4" aria-hidden />
            Log out
          </Button>
        </section>

        <section aria-labelledby="danger-heading" className="mt-16 border-t pt-5">
          <h2 id="danger-heading" className="text-entry font-semibold">
            Delete account
          </h2>
          <p className="mt-1 max-w-[60ch] text-body text-muted-foreground">
            Permanently removes your account, every document, summary and audio
            recap. This can't be undone.
          </p>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button
                variant="outline"
                className="mt-4 border-destructive text-destructive hover:bg-destructive/10 hover:text-destructive"
                disabled={isDeleting}
              >
                {isDeleting && <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden />}
                Delete account
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Delete your account?</AlertDialogTitle>
                <AlertDialogDescription>
                  Your account and everything in your library will be removed
                  permanently. This can't be undone.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction
                  onClick={handleDeleteAccount}
                  className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                >
                  Delete account
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </section>
        </div>
      </div>
    </>
  );
}
