export const API_BASE =
  process.env.NEXT_PUBLIC_API_BASE?.replace(/\/$/, "") ||
  "https://authin-backend.onrender.com";

export const MAX_PDF_BYTES = 5 * 1024 * 1024; // 5 MB
