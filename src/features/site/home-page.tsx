import { AskAi } from "@/features/ai/components/ask-ai";
import { JsonLd } from "@/features/ai/components/json-ld";
import { profileJsonLd } from "@/features/ai/json-ld";
import { InteractiveBio } from "@/features/bio/components/interactive-bio";
import { LanguageSwitch } from "@/features/i18n/language-switch";
import { localePath, type Locale } from "@/features/i18n/locale";
import { MESSAGES } from "@/features/i18n/messages";
import { PROFILE } from "@/features/profile/profile";
import { ProfileHeader } from "@/features/profile/profile-header";
import { ArticleList } from "@/features/sections/components/article-list";
import { ExperienceList } from "@/features/sections/components/experience-list";
import { SectionTabs } from "@/features/sections/components/section-tabs";
import { WorkList } from "@/features/sections/components/work-list";
import { ARTICLES, EXPERIENCE, WORK } from "@/features/sections/content";
import { cn } from "@/lib/utils";

import { siteUrl } from "./site";

const FOOT_LINK = "rounded-sm transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-hot";

export function HomePage({ locale }: { locale: Locale }) {
  const t = MESSAGES[locale];
  const aiPath = localePath(locale, "/ai");

  return (
    <main
      className={cn(
        "grid min-h-dvh grid-rows-[auto_1fr]",
        "px-[max(var(--page-x),calc((100%_-_1200px)/2))] pt-[clamp(24px,3vw,40px)] pb-[clamp(24px,2.6vw,36px)]",
        "lg:grid-cols-[clamp(280px,25vw,320px)_minmax(0,1fr)] lg:grid-rows-1 lg:gap-x-[clamp(48px,6vw,112px)] lg:pt-(--page-top)",
      )}
    >
      <JsonLd data={profileJsonLd(locale)} />
      {/*
        Below lg the name stays at the top of the window and the tab row stops under it. A sticky element
        cannot leave its parent, so this copy spans the whole grid column, drawn exactly over the profile's
        own name (photo 80px + gap 16px, less its own 8px top padding), which is then made invisible.
        It reaches both edges of the window in solid black, so iPhone Safari paints its status bar black
        too: Safari never draws sticky content above the window's top edge, and otherwise shows the page
        scrolling behind the clock.
      */}
      <p
        aria-hidden
        className={cn(
          "sticky top-0 z-30 col-start-1 row-span-full mt-22 self-start lg:hidden",
          "mx-[calc(-1*var(--page-x))] bg-background px-(--page-x) py-2",
          "text-[22px] leading-7 font-medium tracking-[-0.01em]",
        )}
      >
        {PROFILE.name[locale]}
      </p>
      {/* Placed by hand: the name above shares their column, so automatic placement would push them aside. */}
      <aside className="col-start-1 row-start-1 lg:sticky lg:top-(--page-top) lg:self-start">
        <ProfileHeader
          profile={PROFILE}
          locale={locale}
          nameClassName="max-lg:opacity-0"
          // On phones the tab row has no room for it.
          trailing={
            <div className="-mr-2 sm:hidden">
              <LanguageSwitch locale={locale} />
            </div>
          }
        >
          <div className="flex flex-col items-start gap-2.5">
            <AskAi
              copy={{
                button: t.askAi.button,
                chatgpt: t.askAi.chatgpt,
                claude: t.askAi.claude,
                copied: t.askAi.copied,
                copyFailed: t.askAi.copyFailed,
                open: t.askAi.open,
              }}
              prompt={t.askAi.prompt(siteUrl(aiPath))}
              profileHref={aiPath}
            />
            <p className="font-mono text-[13px] leading-[18px] text-muted-foreground lg:text-xs">
              {t.askAi.footnote}:{" "}
              <a href={aiPath} className={FOOT_LINK}>
                /ai
              </a>
              {" · "}
              <a href="/llms.txt" className={FOOT_LINK}>
                /llms.txt
              </a>
            </p>
          </div>
        </ProfileHeader>
      </aside>
      <SectionTabs
        label={t.sections.label}
        aside={
          <div className="-mr-2 hidden sm:block">
            <LanguageSwitch locale={locale} />
          </div>
        }
        className="col-start-1 row-start-2 min-w-0 pt-[clamp(40px,8vw,96px)] lg:col-start-2 lg:row-start-1 lg:pt-0"
        sections={[
          { id: "biography", label: t.sections.biography, content: <InteractiveBio copy={t.bio} /> },
          { id: "experience", label: t.sections.experience, content: <ExperienceList experience={EXPERIENCE} locale={locale} /> },
          { id: "work", label: t.sections.work, content: <WorkList entries={WORK} locale={locale} /> },
          { id: "articles", label: t.sections.articles, content: <ArticleList entries={ARTICLES} locale={locale} /> },
        ]}
      />
    </main>
  );
}
