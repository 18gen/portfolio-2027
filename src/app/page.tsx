import { InteractiveBio } from "@/features/bio/components/interactive-bio";
import { PROFILE } from "@/features/profile/profile";
import { ProfileHeader } from "@/features/profile/profile-header";
import { ArticleList } from "@/features/sections/components/article-list";
import { ExperienceList } from "@/features/sections/components/experience-list";
import { SectionTabs } from "@/features/sections/components/section-tabs";
import { WorkGrid } from "@/features/sections/components/work-grid";
import { ARTICLES, EXPERIENCE, WORK } from "@/features/sections/content";
import { cn } from "@/lib/utils";

export default function Home() {
  return (
    <main
      className={cn(
        "grid min-h-dvh grid-rows-[auto_1fr] [--page-top:clamp(48px,12vh,140px)]",
        "px-[max(clamp(24px,6vw,96px),calc((100%_-_1200px)/2))] pt-[clamp(24px,3vw,40px)] pb-[clamp(24px,2.6vw,36px)]",
        "lg:grid-cols-[clamp(220px,22vw,300px)_minmax(0,1fr)] lg:grid-rows-1 lg:gap-x-[clamp(48px,6vw,112px)] lg:pt-(--page-top)",
      )}
    >
      <aside className="lg:sticky lg:top-(--page-top) lg:self-start">
        <ProfileHeader profile={PROFILE} />
      </aside>
      <SectionTabs
        label="Sections"
        className="min-w-0 pt-[clamp(40px,8vw,96px)] lg:pt-0"
        sections={[
          { id: "biography", label: "Biography", content: <InteractiveBio /> },
          { id: "experience", label: "Experience", content: <ExperienceList entries={EXPERIENCE} locale="en" /> },
          { id: "work", label: "Work", content: <WorkGrid entries={WORK} locale="en" /> },
          { id: "articles", label: "Articles", content: <ArticleList entries={ARTICLES} locale="en" /> },
        ]}
      />
    </main>
  );
}
