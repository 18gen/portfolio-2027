import type { Locale } from "@/features/i18n/locale";
import { MESSAGES } from "@/features/i18n/messages";
import { PROFILE } from "@/features/profile/profile";

export interface Fact {
  label: string;
  value: string;
}

/** The name as written in a language, with the reading for Japanese. */
export function nameIn(locale: Locale): string {
  return locale === "ja" ? `${PROFILE.name.ja}（${PROFILE.nameKana}）` : PROFILE.name.en;
}

/** Every way the name is written, the given language's first. */
export function namesFor(locale: Locale): string[] {
  const first = PROFILE.name[locale];
  return [first, ...[PROFILE.name.en, PROFILE.name.ja, PROFILE.nameKana].filter((name) => name !== first)];
}

/** The short list of facts at the top of the /ai page and llms.txt. */
export function profileFacts(locale: Locale): Fact[] {
  const labels = MESSAGES[locale].aiPage.factLabels;
  const otherName = locale === "ja" ? PROFILE.name.en : `${PROFILE.name.ja} (${PROFILE.nameKana})`;
  return [
    { label: labels.name, value: nameIn(locale) },
    { label: labels.otherName, value: otherName },
    ...PROFILE.status.map((item) => ({ label: item.label[locale], value: item.value[locale] })),
    { label: labels.interests, value: PROFILE.interests[locale].join(locale === "ja" ? "、" : ", ") },
  ];
}
