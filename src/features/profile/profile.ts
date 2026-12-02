export type SocialNetwork = "instagram" | "linkedin" | "github" | "facebook";

interface SocialLink {
  network: SocialNetwork;
  label: string;
  href: string;
}

export interface Profile {
  name: string;
  initials: string;
  headline: string;
  /** Square image in /public; the initials are shown without it. */
  photo?: string;
  links: readonly SocialLink[];
}

export const PROFILE: Profile = {
  name: "Gen Ichihashi",
  initials: "GI",
  headline: "Computer Science, University of Waterloo · Medicine, Hamamatsu from 2027",
  photo: "/profile.jpg",
  links: [
    { network: "instagram", label: "Instagram", href: "https://www.instagram.com/ichigen3215" },
    { network: "linkedin", label: "LinkedIn", href: "https://www.linkedin.com/in/gen-ichihashi/" },
    { network: "github", label: "GitHub", href: "https://github.com/18gen" },
    { network: "facebook", label: "Facebook", href: "https://www.facebook.com/ichihashigen" },
  ],
};
