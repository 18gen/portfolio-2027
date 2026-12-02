import Image from "next/image";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { buttonVariants } from "@/components/ui/button";

import { BRAND_ICONS } from "./brand-icons";
import type { Profile } from "./profile";

/** A compact row on narrow screens; a column (with a larger photo) from lg up. */
export function ProfileHeader({ profile }: { profile: Profile }) {
  return (
    <header className="flex flex-col gap-3 lg:gap-5">
      <div className="flex min-w-0 items-center gap-3 lg:flex-col lg:items-start lg:gap-5">
        <Avatar className="size-10 after:border-white/15 lg:size-24">
          {profile.photo ? (
            <Image
              src={profile.photo}
              alt=""
              fill
              sizes="(min-width: 1024px) 96px, 40px"
              loading="eager"
              className="rounded-full object-cover"
            />
          ) : (
            <AvatarFallback className="bg-white/10 text-[13px] font-medium tracking-wide text-foreground">
              {profile.initials}
            </AvatarFallback>
          )}
        </Avatar>
        <div className="min-w-0">
          <h1 className="text-[15px] leading-tight font-medium lg:text-lg">{profile.name}</h1>
          <p className="mt-0.5 text-[13px] leading-snug text-muted-foreground lg:mt-1.5 lg:text-sm lg:leading-relaxed">
            {profile.headline}
          </p>
        </div>
      </div>

      <nav aria-label="Social links" className="-ml-2 flex items-center">
        {profile.links.map(({ network, label, href }) => {
          const Icon = BRAND_ICONS[network];
          return (
            <a
              key={network}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={label}
              title={label}
              className={buttonVariants({ variant: "quiet", size: "icon-lg" })}
            >
              <Icon className="size-[18px]" />
            </a>
          );
        })}
      </nav>
    </header>
  );
}
