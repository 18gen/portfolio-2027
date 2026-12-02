import { InteractiveBio } from "@/features/bio/components/interactive-bio";
import { PROFILE } from "@/features/profile/profile";
import { ProfileHeader } from "@/features/profile/profile-header";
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
      <InteractiveBio />
    </main>
  );
}
