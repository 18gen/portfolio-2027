import type { Localized } from "@/features/i18n/locale";

export type SocialNetwork = "instagram" | "linkedin" | "github" | "facebook";

interface SocialLink {
  network: SocialNetwork;
  label: string;
  href: string;
}

/** Facts about Gen, in one place, in English and Japanese. */
export interface Profile {
  name: Localized;
  /** Reading of the Japanese name. */
  nameKana: string;
  initials: string;
  headline: Localized;
  /** Two or three sentences: the page description and the first thing an assistant should say. */
  summary: Localized;
  /** Square image in /public; the initials are shown without it. */
  photo?: string;
  links: readonly SocialLink[];
}

export const PROFILE: Profile = {
  name: { en: "Gen Ichihashi", ja: "市橋源" },
  nameKana: "いちはし げん",
  initials: "GI",
  headline: {
    en: "Computer Science, University of Waterloo · Medicine, Hamamatsu from 2027",
    ja: "ウォータールー大学 コンピュータサイエンス · 2027年から浜松医科大学 医学科",
  },
  summary: {
    en: "Gen Ichihashi studies computer science at the University of Waterloo and starts medicine at Hamamatsu University School of Medicine in April 2027, working where medicine, engineering and farming meet.",
    ja: "市橋源（いちはし げん）。ウォータールー大学でコンピュータサイエンスを学び、2027年4月から浜松医科大学医学科に進みます。医療・工学・農業が交わるところに取り組んでいます。",
  },
  photo: "/profile.jpg",
  links: [
    { network: "instagram", label: "Instagram", href: "https://www.instagram.com/ichigen3215" },
    { network: "linkedin", label: "LinkedIn", href: "https://www.linkedin.com/in/gen-ichihashi/" },
    { network: "github", label: "GitHub", href: "https://github.com/18gen" },
    { network: "facebook", label: "Facebook", href: "https://www.facebook.com/ichihashigen" },
  ],
};
