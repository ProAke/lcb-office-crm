/* eslint-disable @next/next/no-img-element -- Hero media is selected from local assets or an allowlisted promotion image. */
import type { ReactNode } from "react";

type PublicHeroImage = "people" | "workshop";
const LOCAL_HERO: Record<PublicHeroImage, string> = {
  people: "/images/member-benefits.png",
  workshop: "/images/service-login.jpg",
};

type Props = {
  title: string;
  description: string;
  eyebrow?: string;
  image?: PublicHeroImage | string;
  children?: ReactNode;
};

export default function PublicPageHero({ title, description, eyebrow = "LAEM CHABANG INTER AUTO TIRE", image = "people", children }: Props) {
  const src = image === "people" || image === "workshop" ? LOCAL_HERO[image] : image;
  return <section aria-labelledby="public-page-hero-title" className="relative isolate flex min-h-[clamp(24rem,58vh,42rem)] w-full items-center overflow-hidden bg-[#102033] text-white sm:min-h-[clamp(27rem,62vh,44rem)]">
    <img src={src} alt="" aria-hidden="true" fetchPriority="high" className="absolute inset-0 -z-20 h-full w-full object-cover object-center" />
    <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgba(5,18,31,.94)_0%,rgba(5,18,31,.76)_44%,rgba(5,18,31,.20)_100%)]" />
    <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-t from-[#071727]/40 via-transparent to-[#071727]/10" />
    <div className="mx-auto w-full max-w-7xl px-5 py-16 sm:px-8 sm:py-20 lg:px-12">
      <div className="max-w-3xl border-l-4 border-[#f6bf53] pl-5 sm:pl-8">
        <p className="text-[10px] font-bold uppercase tracking-[.24em] text-[#f6bf53] sm:text-xs">{eyebrow}</p>
        <h1 id="public-page-hero-title" className="mt-3 max-w-3xl text-3xl font-bold leading-tight sm:text-5xl sm:leading-[1.12] lg:text-6xl">{title}</h1>
        <p className="mt-5 max-w-2xl text-sm leading-7 text-white/85 sm:text-base sm:leading-8">{description}</p>
        {children && <div className="mt-7 flex flex-wrap gap-3">{children}</div>}
      </div>
    </div>
  </section>;
}
