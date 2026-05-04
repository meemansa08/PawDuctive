/** Shown when the pet document has no name set (legacy / incomplete data). */
export const DEFAULT_PET_DISPLAY_NAME = "Buddy";

export function resolvePetDisplayName(storedName: string | null | undefined): string {
  const t = typeof storedName === "string" ? storedName.trim() : "";
  return t.length > 0 ? t : DEFAULT_PET_DISPLAY_NAME;
}
