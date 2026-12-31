export const API_BASE =
  process.env.NEXT_PUBLIC_API_BASE?.replace(/\/$/, "") || "http://127.0.0.1:8000";

export const MAX_PDF_BYTES = 5 * 1024 * 1024; // 5 MB
