// Public Sanity settings. The project ID and dataset are not secrets, so they
// can be committed. Only the write token (used by scripts) is secret.
export const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID ?? "osagmjbj";
export const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET ?? "production";
export const apiVersion = "2025-02-19";
