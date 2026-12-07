# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

A general, mixed audience: anyone with long documents they need to get through (papers, reports, notes, chapters). No single profession or level is assumed, so language stays plain and neutral.

They use Recapify in two situations, equally:

- **At a desk:** uploading documents and reading the summaries on a laptop.
- **On the go:** on a phone, listening to audio recaps or skimming a summary.

## Product Purpose

Recapify turns a long document into a short written summary with key points, and can turn that summary into an audio recap.

A user's first success is **reading the summary** of their own document. Listening is the second step, discovered after the first summary is ready.

## Positioning

**Summaries you can listen to.** Recapify's audio recap is what sets it apart from other AI summarizers. Reading is the entry point; listening is the distinguishing feature.

## Operating Context

- **Input:** PDF, Word (DOC/DOCX) or plain text, up to 50MB, one file per upload.
- **Summarizing:** starts automatically after upload.
  - Status moves through PENDING, PROCESSING, COMPLETED or FAILED.
  - When the summarizer is rate-limited, the document goes back to PENDING and the user must retry.
- **Each summary has:** a short summary, a full summary, and a list of key points.
- **Audio:** an audio recap is generated on request from a document's page, one per summary, and can be played or downloaded.
- **Accounts:** email and password with OTP verification, or Google sign-in.

## Capabilities and Constraints

- **Stack:** React + Vite + Tailwind with shadcn/ui on the client; NestJS + Prisma + PostgreSQL on the server; Google Gemini for summaries; Cloudinary for storage.
- **Not yet decided or surfaced:** the schema has subscription, usage-log and voice-profile models, but no plans, pricing, quotas or voice choice appear in the UI. Future work must not invent pricing, limits or voice options.
- **Terminology:** documents, summaries and key points are established. "Audio summary" and "audio recap" are both in use; settling on one term is an open copy decision.

## Brand Commitments

- **Fixed:** the name **Recapify**.
- **Open:** the logo (currently a stock file icon), colours, typography and default theme are all open to redesign.

## Evidence on Hand

- **Not available:** testimonials, customer names, usage numbers, benchmarks or press. Do not fabricate them.
- **Not stated:** summary speed or accuracy figures. Avoid timing or quality claims unless the user confirms them.

## Product Principles

1. **The summary is the product.** Every screen should get a person closer to reading, or hearing, the summary of their own document.
2. **Listening is the difference.** Make the audio recap easy to find and pleasant to use, without forcing it before the first summary is read.
3. **Honest status.** Show what is actually happening (summarizing, waiting, failed) and always offer the next step.
4. **Works in both hands.** A desk-sized reading session and a one-handed phone listen are equally first-class.
