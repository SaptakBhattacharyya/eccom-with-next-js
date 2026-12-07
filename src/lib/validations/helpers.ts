import type { ZodError } from "zod";

export function formatZodFieldErrors(
  error: ZodError,
): Record<string, string[] | undefined> {
  const fieldErrors: Record<string, string[] | undefined> = {};
  for (const issue of error.issues) {
    const key = issue.path[0] ? String(issue.path[0]) : "_form";
    const list = fieldErrors[key] ?? [];
    list.push(issue.message);
    fieldErrors[key] = list;
  }
  return fieldErrors;
}
