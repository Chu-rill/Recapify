import { create } from "zustand";
import { devtools, persist } from "zustand/middleware";
import { User, Document, Summary, Audio, AllSummaryResponse } from "../types";
import { authService } from "../services/auth";
import { audioService } from "../services/audio";

interface AuthState {
  user: User | null;
  isLoading: boolean;
  error: string | null;
  isAuthenticated: boolean;
  loginWithGoogle: () => Promise<void>;
  handleGoogleCallback: (token: string) => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  signup: (
    username: string,
    email: string,
    password: string,
    phone?: string
  ) => Promise<void>;
  validateOTP: (email: string, OTP: string) => Promise<void>;
  resendOTP: (email: string) => Promise<void>;
  logout: () => void;
  fetchUser: () => Promise<void>;
  deleteAccount: () => Promise<void>;
}

export const useAuthStore = create<AuthState>()(
  devtools(
    persist(
      (set) => ({
        user: null,
        isLoading: false,
        error: null,
        isAuthenticated: authService.isAuthenticated(),

        login: async (email, password) => {
          set({ isLoading: true, error: null });
          try {
            const response = await authService.login(email, password);
            set({
              user: response.data,
              isAuthenticated: true,
              isLoading: false,
            });
          } catch (error) {
            const message =
              error instanceof Error ? error.message : "We couldn't log you in";
            set({ error: message, isLoading: false });
            throw error;
          }
        },

        loginWithGoogle: async () => {
          set({ isLoading: true, error: null });
          try {
            await authService.loginWithGoogle();
            // Note: This function redirects to Google and doesn't return user data
            // The actual authentication happens in the callback
          } catch (error) {
            const message =
              error instanceof Error ? error.message : "We couldn't log you in with Google";
            set({ error: message, isLoading: false });
            throw error;
          }
        },

        handleGoogleCallback: async (token: string) => {
          set({ isLoading: true, error: null });
          try {
            localStorage.setItem("token", token);

            set({
              isAuthenticated: true,
              isLoading: false,
            });

            await useAuthStore.getState().fetchUser();
          } catch (error) {
            const message =
              error instanceof Error
                ? error.message
                : "Google authentication failed";
            set({ error: message, isLoading: false });
            // Crucially, remove the token if there was an error in handling it
            localStorage.removeItem("token");
            throw error;
          }
        },

        signup: async (username, email, password, phone) => {
          set({ isLoading: true, error: null });
          try {
            const response = await authService.signup(
              username,
              email,
              password,
              phone
            );
            set({
              user: response.data,
              isAuthenticated: false,
              isLoading: false,
            });
          } catch (error) {
            const message =
              error instanceof Error ? error.message : "Signup failed";
            set({ error: message, isLoading: false });
            throw error;
          }
        },

        validateOTP: async (email, OTP) => {
          set({ isLoading: true, error: null });
          try {
            const response = await authService.validateOTP(email, OTP);
            set({
              user: response.data,
              isAuthenticated: true,
              isLoading: false,
            });
          } catch (error) {
            const message =
              error instanceof Error ? error.message : "OTP validation failed";
            set({ error: message, isLoading: false });
            throw error;
          }
        },

        resendOTP: async (email) => {
          set({ isLoading: true, error: null });
          try {
            await authService.resendOTP(email);
            set({ isLoading: false });
          } catch (error) {
            const message =
              error instanceof Error ? error.message : "Resend OTP failed";
            set({ error: message, isLoading: false });
            throw error;
          }
        },

        logout: () => {
          authService.logout();
          set({ user: null, isAuthenticated: false });
        },

        fetchUser: async () => {
          if (!authService.isAuthenticated()) {
            set({ user: null, isAuthenticated: false });
            return;
          }

          set({ isLoading: true, error: null });
          try {
            const response = await authService.getCurrentUser();
            set({
              user: response.data,
              isAuthenticated: true,
              isLoading: false,
            });
          } catch (error) {
            const message =
              error instanceof Error ? error.message : "Failed to fetch user";
            set({ error: message, isLoading: false });
            authService.logout();
            set({ user: null, isAuthenticated: false });
          }
        },

        deleteAccount: async () => {
          set({ isLoading: true, error: null });
          try {
            await authService.deleteAccount();
            set({
              user: null,
              isAuthenticated: false,
              isLoading: false,
            });
          } catch (error) {
            const message =
              error instanceof Error
                ? error.message
                : "Failed to delete account";
            set({ error: message, isLoading: false });
            throw error;
          }
        },
      }),
      {
        name: "auth-storage",
        partialize: (state) => ({
          user: state.user,
          isAuthenticated: state.isAuthenticated,
        }),
      }
    )
  )
);

interface DocumentState {
  documents: Document[];
  currentDocument: Document | null;
  currentSummary: Summary | null;
  /** True only while the first fetch runs and nothing is on screen yet. */
  isLoading: boolean;
  /** True while a background refresh runs; existing content stays visible. */
  isRefreshing: boolean;
  /** Set once a fetch has succeeded, so later fetches never blank the list. */
  hasLoaded: boolean;
  isUploading: boolean;
  /** Id of the document whose delete request is in flight. */
  deletingId: string | null;
  /** Ids of documents with a summary request in flight (after upload or on retry). */
  retryingIds: string[];
  /** Message from the last failed list fetch, cleared on success. */
  loadError: string | null;
  error: string | null;
  uploadProgress: number;
  fetchDocuments: () => Promise<Document[]>;
  uploadDocument: (file: File) => Promise<Document>;
  retrySummary: (documentId: string) => Promise<void>;
  fetchSummary: (documentId: string) => Promise<Summary>;
  deleteDocument: (documentId: string) => Promise<void>;
  resetState: () => void;
}

const setDocumentStatus = (
  documents: Document[],
  documentId: string,
  processingStatus: Document["processingStatus"]
) =>
  documents.map((doc) =>
    doc.id === documentId ? { ...doc, processingStatus } : doc
  );

export const useDocumentStore = create<DocumentState>()(
  devtools((set, get) => ({
    documents: [],
    currentDocument: null,
    currentSummary: null,
    isLoading: false,
    isRefreshing: false,
    hasLoaded: false,
    isUploading: false,
    deletingId: null,
    retryingIds: [],
    loadError: null,
    error: null,
    uploadProgress: 0,

    fetchDocuments: async () => {
      // A refresh with content already on screen must never replace it with a spinner.
      const background = get().hasLoaded;
      set(background ? { isRefreshing: true } : { isLoading: true, loadError: null });
      try {
        const response = await import("../services/documents").then((module) =>
          module.documentService.getAllDocuments()
        );

        const retrying = get().retryingIds;
        const fetched = Array.isArray(response.data.data)
          ? response.data.data
          : [];
        // A retry in flight stays "processing" even if the server hasn't caught up yet.
        const documents = fetched.map((doc) =>
          retrying.includes(doc.id)
            ? { ...doc, processingStatus: "PROCESSING" as const }
            : doc
        );
        set({
          documents,
          isLoading: false,
          isRefreshing: false,
          hasLoaded: true,
          loadError: null,
        });

        return documents;
      } catch (error) {
        const message =
          error instanceof Error ? error.message : "Failed to fetch documents";
        set({
          isLoading: false,
          isRefreshing: false,
          // A failed background refresh keeps the list; only a failed first load is shown.
          loadError: background ? get().loadError : message,
          error: message,
        });
        throw error;
      }
    },

    uploadDocument: async (file: File) => {
      set({ isUploading: true, error: null, uploadProgress: 0 });
      let document: Document;
      try {
        const response = await import("../services/documents").then(
          (module) =>
            module.documentService.uploadDocument(file, (progress) =>
              set({ uploadProgress: progress })
            )
        );
        // We start summarizing right away, whatever status the upload reports.
        document = { ...response.data, processingStatus: "PROCESSING" };
      } catch (error) {
        const message =
          error instanceof Error ? error.message : "Failed to upload document";
        set({ error: message, isUploading: false, uploadProgress: 0 });
        throw error;
      }

      // Newest first, so it lands in view; summarizing continues in the background.
      set({
        documents: [
          document,
          ...get().documents.filter((doc) => doc.id !== document.id),
        ],
        currentDocument: document,
        isUploading: false,
        uploadProgress: 0,
        hasLoaded: true,
        retryingIds: [...get().retryingIds, document.id],
      });

      import("../services/summary")
        .then((module) => module.summaryService.createSummary(document.id))
        .then((summary) => {
          set({ currentSummary: summary });
        })
        .catch((summaryError) => {
          const message =
            summaryError instanceof Error
              ? summaryError.message
              : "Failed to generate summary";
          set({
            error: message,
            documents: setDocumentStatus(get().documents, document.id, "FAILED"),
          });
        })
        .finally(() => {
          set({
            retryingIds: get().retryingIds.filter((id) => id !== document.id),
          });
          get().fetchDocuments().catch(() => undefined);
        });

      return document;
    },

    retrySummary: async (documentId: string) => {
      const previous = get().documents.find((doc) => doc.id === documentId)
        ?.processingStatus;
      set({
        retryingIds: [...get().retryingIds, documentId],
        documents: setDocumentStatus(get().documents, documentId, "PROCESSING"),
      });
      try {
        await useSummaryStore.getState().generateSummary(documentId);
      } catch (error) {
        set({
          documents: setDocumentStatus(
            get().documents,
            documentId,
            previous ?? "FAILED"
          ),
        });
        throw error;
      } finally {
        set({
          retryingIds: get().retryingIds.filter((id) => id !== documentId),
        });
        get().fetchDocuments().catch(() => undefined);
      }
    },

    fetchSummary: async (documentId: string) => {
      set({ error: null });
      try {
        const { data: summary } = await import("../services/documents").then(
          (module) => module.documentService.getSummary(documentId)
        );

        set({ currentSummary: summary });
        return summary;
      } catch (error) {
        const message =
          error instanceof Error ? error.message : "Failed to fetch summary";
        set({ error: message });
        throw error;
      }
    },

    deleteDocument: async (documentId: string) => {
      set({ deletingId: documentId, error: null });
      try {
        await import("../services/documents").then((module) =>
          module.documentService.deleteDocument(documentId)
        );

        set({
          documents: get().documents.filter((doc) => doc.id !== documentId),
          deletingId: null,
          // Clear current document and summary if they match the deleted document
          currentDocument:
            get().currentDocument?.id === documentId
              ? null
              : get().currentDocument,
          currentSummary:
            get().currentSummary?.documentId === documentId
              ? null
              : get().currentSummary,
        });
        // Its recaps were deleted server-side too.
        useAudioStore.setState({
          audioList: useAudioStore
            .getState()
            .audioList.filter((audio) => audio.documentId !== documentId),
        });
      } catch (error) {
        const message =
          error instanceof Error ? error.message : "Failed to delete document";
        set({ error: message, deletingId: null });
        throw error;
      }
    },

    resetState: () => {
      set({
        documents: [],
        currentDocument: null,
        currentSummary: null,
        isLoading: false,
        isRefreshing: false,
        hasLoaded: false,
        isUploading: false,
        deletingId: null,
        retryingIds: [],
        loadError: null,
        error: null,
        uploadProgress: 0,
      });
    },
  }))
);

interface AudioState {
  audioList: Audio[];
  currentAudio: Audio | null;
  isLoading: boolean;
  /** True only while the first list fetch runs. */
  isListLoading: boolean;
  hasLoaded: boolean;
  loadError: string | null;
  /** Id of the recap whose delete request is in flight. */
  deletingId: string | null;
  error: string | null;
  fetchAudioList: () => Promise<Audio[]>;
  generateAudio: (summaryId: string) => Promise<Audio>;
  fetchAudio: (audioId: string) => Promise<Audio>;
  deleteAudio: (audioId: string) => Promise<void>;
  resetState: () => void;
}

export const useAudioStore = create<AudioState>()(
  devtools((set, get) => ({
    audioList: [],
    currentAudio: null,
    isLoading: false,
    isListLoading: false,
    hasLoaded: false,
    loadError: null,
    deletingId: null,
    error: null,

    fetchAudioList: async () => {
      const background = get().hasLoaded;
      if (!background) set({ isListLoading: true, loadError: null });
      try {
        const { data: audioList } = await audioService.getAllAudio();

        // Ensure audioList is an array even if undefined/null
        const safeAudioList = Array.isArray(audioList) ? audioList : [];
        set({
          audioList: safeAudioList,
          isListLoading: false,
          hasLoaded: true,
          loadError: null,
        });
        return safeAudioList;
      } catch (error) {
        const message =
          error instanceof Error ? error.message : "Failed to fetch audio list";
        console.error("Error fetching audio list:", error);
        // Keep whatever is on screen; only a failed first load is reported.
        set({
          isListLoading: false,
          error: message,
          loadError: background ? get().loadError : message,
        });
        return get().audioList;
      }
    },

    generateAudio: async (summaryId: string) => {
      set({ isLoading: true, error: null });
      try {
        const { data: audio } = await audioService.generateAudio(summaryId);

        // Update audio list
        const audioList = [audio, ...get().audioList];
        set({
          audioList,
          currentAudio: audio,
          isLoading: false,
        });

        return audio;
      } catch (error) {
        const message =
          error instanceof Error ? error.message : "Failed to generate audio";
        set({ error: message, isLoading: false });
        throw error;
      }
    },

    fetchAudio: async (audioId: string) => {
      set({ isLoading: true, error: null });
      try {
        const { data: audio } = await audioService.getAudio(audioId);

        set({ currentAudio: audio, isLoading: false });
        return audio;
      } catch (error) {
        const message =
          error instanceof Error ? error.message : "Failed to fetch audio";
        set({ error: message, isLoading: false });
        throw error;
      }
    },

    deleteAudio: async (audioId: string) => {
      set({ deletingId: audioId, error: null });
      try {
        await audioService.deleteAudio(audioId);

        // Update audio list
        const audioList = get().audioList.filter(
          (audio) => audio.id !== audioId
        );
        set({
          audioList,
          deletingId: null,
          // Clear current audio if it matches the deleted audio
          currentAudio:
            get().currentAudio?.id === audioId ? null : get().currentAudio,
        });
      } catch (error) {
        const message =
          error instanceof Error ? error.message : "Failed to delete audio";
        set({ error: message, deletingId: null });
        throw error;
      }
    },

    resetState: () => {
      set({
        audioList: [],
        currentAudio: null,
        isLoading: false,
        isListLoading: false,
        hasLoaded: false,
        loadError: null,
        deletingId: null,
        error: null,
      });
    },
  }))
);

interface SummaryState {
  summaryList: Summary[];
  fetchSummaryList: (documentId: string) => Promise<Summary>;
  fetchAllSummaryList: () => Promise<AllSummaryResponse>;
  generateSummary: (documentId: string) => Promise<Summary>;
  isLoading: boolean;
  error: string | null;
}

export const useSummaryStore = create<SummaryState>()(
  devtools((set, get) => ({
    summaryList: [],
    isLoading: false,
    error: null,
    fetchSummaryList: async (documentId: string) => {
      set({ isLoading: true, error: null });
      try {
        const response = await import("../services/summary").then((module) =>
          module.summaryService.getSummary(documentId)
        );

        set({
          summaryList: [...get().summaryList, response],
          isLoading: false,
        });
        return response;
      } catch (error) {
        const message =
          error instanceof Error
            ? error.message
            : "Failed to fetch summary list";
        set({ error: message, isLoading: false });
        throw error;
      }
    },
    fetchAllSummaryList: async () => {
      set({ isLoading: true, error: null });
      try {
        const response = await import("../services/summary").then((module) =>
          module.summaryService.getAllSummary()
        );

        set({ summaryList: response.data.data, isLoading: false });

        // Transform the response to match AllSummaryResponse
        return {
          status: response.data.status || "success",
          error: false,
          statusCode: response.status,
          data: response.data.data,
          message: response.data.message || "Successfully fetched summary list",
        };
      } catch (error) {
        const message =
          error instanceof Error
            ? error.message
            : "Failed to fetch all summary lists";
        set({ error: message, isLoading: false });
        throw error;
      }
    },
    generateSummary: async (documentId: string) => {
      set({ isLoading: true, error: null });
      try {
        const response = await import("../services/summary").then((module) =>
          module.summaryService.createSummary(documentId)
        );

        set({
          summaryList: [...get().summaryList, response],
          isLoading: false,
        });
        return response;
      } catch (error) {
        const message =
          error instanceof Error ? error.message : "Failed to generate summary";
        set({ error: message, isLoading: false });
        throw error;
      }
    },
  }))
);
