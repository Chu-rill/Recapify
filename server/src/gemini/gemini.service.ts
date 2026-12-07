import { Injectable, Logger } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { GoogleGenAI } from "@google/genai";

@Injectable()
export class GeminiService {
  private readonly logger = new Logger(GeminiService.name);
  private ai: GoogleGenAI;

  constructor(private configService: ConfigService) {
    const apiKey = this.configService.get<string>("GOOGLE_API_KEY");
    if (!apiKey) {
      throw new Error("GOOGLE_API_KEY is not defined in environment variables");
    }
    this.ai = new GoogleGenAI({ apiKey });
  }

  async generateContent(prompt: string): Promise<any> {
    let model = "gemini-2.5-flash";
    try {
      const response = await this.ai.models.generateContent({
        model,
        contents: prompt,
      });
      return response;
    } catch (error) {
      throw new Error(`Failed to generate content: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  // MIME types supported by Gemini File API
  private readonly SUPPORTED_MIME_TYPES = new Set([
    "application/pdf",
    "text/plain",
    "text/html",
    "text/css",
    "text/javascript",
    "text/x-typescript",
    "text/csv",
    "text/markdown",
    "text/x-python",
    "application/rtf",
    "text/rtf",
    "image/png",
    "image/jpeg",
    "image/webp",
    "image/heic",
    "image/heif",
    "audio/aac",
    "audio/flac",
    "audio/mp3",
    "audio/m4a",
    "audio/mpeg",
    "audio/mpga",
    "audio/mp4",
    "audio/opus",
    "audio/pcm",
    "audio/wav",
    "audio/webm",
    "video/mp4",
    "video/mpeg",
    "video/mov",
    "video/avi",
    "video/x-flv",
    "video/mpg",
    "video/webm",
    "video/wmv",
    "video/3gpp",
  ]);

  /**
   * Extract retry delay in ms from a Gemini 429 error message.
   * Falls back to the provided default if parsing fails.
   */
  private extractRetryDelayMs(
    errorMessage: string,
    defaultMs: number,
  ): number {
    const match = errorMessage.match(/"retryDelay"\s*:\s*"(\d+(?:\.\d+)?)s"/);
    if (match) {
      return Math.ceil(parseFloat(match[1]) * 1000);
    }
    return defaultMs;
  }

  /**
   * Returns true if the error is a Gemini rate-limit (429) error.
   */
  private isRateLimitError(error: any): boolean {
    return (
      error?.message?.includes("429") ||
      error?.message?.includes("RESOURCE_EXHAUSTED")
    );
  }

  /**
   * Generate content from a file URL (PDF, DOC, etc.)
   * First uploads file to Gemini File API, then processes it.
   * Retries up to MAX_RETRIES times on 429 rate-limit errors.
   */
  async generateContentFromFileUrl(
    fileUrl: string,
    prompt?: string,
  ): Promise<any> {
    const model = "gemini-2.5-flash";
    const MAX_RETRIES = 3;

    try {
      this.logger.log(`Fetching file from URL: ${fileUrl}`);

      // Step 1: Download the file from Supabase URL
      const response = await fetch(fileUrl);
      if (!response.ok) {
        throw new Error(
          `Failed to fetch file from storage: ${response.status} ${response.statusText}`,
        );
      }

      // Use the actual Content-Type from the response headers (most reliable source)
      const rawContentType = response.headers.get("content-type") || "";
      const responseContentType = rawContentType.split(";")[0].trim();

      // Validate the fetched content is not an HTML error page
      if (
        responseContentType === "text/html" ||
        responseContentType === "application/xhtml+xml"
      ) {
        throw new Error(
          `File URL returned an HTML page instead of a file (content-type: ${responseContentType}). ` +
            `The file may no longer exist in storage or the storage bucket may not be publicly accessible.`,
        );
      }

      // Determine MIME type: prefer response Content-Type, fall back to URL-based inference
      const mimeType =
        responseContentType && responseContentType !== "application/octet-stream"
          ? responseContentType
          : this.getMimeTypeFromUrl(fileUrl);

      // Validate that the MIME type is supported by Gemini File API
      if (!this.SUPPORTED_MIME_TYPES.has(mimeType)) {
        throw new Error(
          `Unsupported file type: ${mimeType}. ` +
            `Gemini File API supports PDF, plain text, images, audio, and video files. ` +
            `DOC and DOCX formats are not supported — please convert to PDF first.`,
        );
      }

      const fileBuffer = Buffer.from(await response.arrayBuffer());

      // Extract a clean display name (strip query parameters)
      const rawDisplayName = fileUrl.split("/").pop() || "document.pdf";
      const displayName = rawDisplayName.split("?")[0] || "document.pdf";

      this.logger.log(
        `Downloaded file: ${displayName}, MIME type: ${mimeType} (${Math.round(fileBuffer.length / 1024)} KB)`,
      );

      // Step 2: Upload file to Gemini File API
      this.logger.log(`Uploading file to Gemini File API...`);

      // Create a Blob from the buffer
      const blob = new Blob([fileBuffer], { type: mimeType });

      const uploadResult = await this.ai.files.upload({
        file: blob,
        config: {
          displayName: displayName,
          mimeType: mimeType,
        },
      });

      this.logger.log(`File uploaded to Gemini: ${uploadResult.uri}`);

      // Step 3: Wait for file to be processed (if needed)
      if (!uploadResult.name) {
        throw new Error("Failed to get file name from upload result");
      }

      let fileInfo = uploadResult;
      const geminiFileName = uploadResult.name;

      while (fileInfo.state === "PROCESSING") {
        this.logger.log("Waiting for Gemini to process file...");
        await new Promise((resolve) => setTimeout(resolve, 1000));
        fileInfo = await this.ai.files.get({ name: geminiFileName });
      }

      if (fileInfo.state === "FAILED") {
        throw new Error("Gemini failed to process the file");
      }

      this.logger.log(`File ready for processing. State: ${fileInfo.state}`);

      // Step 4: Generate content using the uploaded file (with retry on 429)
      const contents = [
        {
          role: "user",
          parts: [
            {
              fileData: {
                mimeType: fileInfo.mimeType,
                fileUri: fileInfo.uri,
              },
            },
            {
              text:
                prompt ||
                `
                Please create a comprehensive summary of this document.

                Provide:
                1. A concise overall summary
                2. Key points and insights (as bullet points starting with -)
                3. Important details to remember
              `,
            },
          ],
        },
      ];

      let geminiResponse: any;
      let attempt = 0;
      while (true) {
        try {
          geminiResponse = await this.ai.models.generateContent({
            model,
            contents,
          });
          break;
        } catch (genError) {
          if (this.isRateLimitError(genError) && attempt < MAX_RETRIES) {
            attempt++;
            const MIN_RETRY_DELAY_MS = 5_000;
            const delayMs = Math.max(
              this.extractRetryDelayMs(genError instanceof Error ? genError.message : String(genError), 30_000 * attempt),
              MIN_RETRY_DELAY_MS,
            );
            this.logger.warn(
              `Gemini rate-limited (attempt ${attempt}/${MAX_RETRIES}). ` +
                `Retrying in ${delayMs}ms…`,
            );
            await new Promise((resolve) => setTimeout(resolve, delayMs));
          } else {
            throw genError;
          }
        }
      }

      this.logger.log(`Successfully generated content from file`);

      // Step 5: Clean up - delete file from Gemini after processing
      try {
        await this.ai.files.delete({ name: geminiFileName });
        this.logger.log(`Cleaned up file from Gemini: ${geminiFileName}`);
      } catch (deleteError) {
        this.logger.warn(
          `Failed to delete file from Gemini: ${deleteError instanceof Error ? deleteError.message : String(deleteError)}`,
        );
      }

      return geminiResponse;
    } catch (error) {
      const err = error instanceof Error ? error : new Error(String(error));
      this.logger.error(
        `Failed to generate content from file URL: ${err.message}`,
        err.stack,
      );
      throw new Error(`Failed to generate content from file: ${err.message}`);
    }
  }

  /**
   * Determine MIME type from file URL (fallback when Content-Type header is unavailable)
   */
  private getMimeTypeFromUrl(url: string): string {
    // Strip query parameters before extracting extension
    const urlWithoutQuery = url.split("?")[0];
    const extension = urlWithoutQuery.split(".").pop()?.toLowerCase();

    const mimeTypes: Record<string, string> = {
      pdf: "application/pdf",
      txt: "text/plain",
      csv: "text/csv",
      md: "text/markdown",
      rtf: "text/rtf",
      png: "image/png",
      jpg: "image/jpeg",
      jpeg: "image/jpeg",
      webp: "image/webp",
      mp3: "audio/mp3",
      wav: "audio/wav",
      mp4: "video/mp4",
    };

    return mimeTypes[extension || ""] || "application/pdf";
  }
}
