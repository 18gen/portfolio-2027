import type { Metadata } from "next";
import Link from "next/link";

import { RootDocument } from "@/features/site/root-document";

export const metadata: Metadata = {
  title: "Not found · Gen Ichihashi",
  robots: { index: false },
};

export default function GlobalNotFound() {
  return (
    <RootDocument locale="en">
      <main className="grid min-h-dvh place-content-center gap-3 px-6 text-center">
        <h1 className="font-mono text-xs tracking-[0.28em] text-muted-foreground uppercase">404</h1>
        <p className="text-[15px]">
          This page does not exist. <span lang="ja">このページは見つかりません。</span>
        </p>
        <p className="text-sm text-muted-foreground">
          <Link href="/" className="underline-offset-4 hover:text-foreground hover:underline">
            Home
          </Link>
          {" · "}
          <Link href="/ja" lang="ja" className="underline-offset-4 hover:text-foreground hover:underline">
            ホーム
          </Link>
        </p>
      </main>
    </RootDocument>
  );
}
