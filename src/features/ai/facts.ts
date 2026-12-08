import type { Locale } from "@/features/i18n/locale";
import { PROFILE } from "@/features/profile/profile";

/** Every way the name is written, the given language's first. */
export function namesFor(locale: Locale): string[] {
  const first = PROFILE.name[locale];
  return [first, ...[PROFILE.name.en, PROFILE.name.ja, PROFILE.nameKana].filter((name) => name !== first)];
}
