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
        "grid min-h-dvh grid-rows-[auto_1fr] [--page-top:clamp(48px,12vh,140px)]",
        "px-[max(clamp(24px,6vw,96px),calc((100%_-_1200px)/2))] pt-[clamp(24px,3vw,40px)] pb-[clamp(24px,2.6vw,36px)]",
        "lg:grid-cols-[clamp(220px,22vw,300px)_minmax(0,1fr)] lg:grid-rows-1 lg:gap-x-[clamp(48px,6vw,112px)] lg:pt-(--page-top)",
      )}
    >
      <JsonLd data={profileJsonLd(locale)} />
      <aside className="lg:sticky lg:top-(--page-top) lg:self-start">
        <ProfileHeader
          profile={PROFILE}
          locale={locale}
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
            <p className="font-mono text-xs leading-[18px] text-muted-foreground">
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
        className="min-w-0 pt-[clamp(40px,8vw,96px)] lg:pt-0"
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
