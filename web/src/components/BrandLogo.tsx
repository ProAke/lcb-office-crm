/* eslint-disable @next/next/no-img-element -- Use the user-provided hosted logo directly; avoid a server-side image proxy dependency. */
import type { ImgHTMLAttributes } from "react";

export const BRAND_LOGO_URL = "https://www.cockpit.co.th/assets/examples/Logo_Cockpit-Left-V2.png";

export default function BrandLogo({ className = "", ...props }: ImgHTMLAttributes<HTMLImageElement>) {
  return <img
    src={BRAND_LOGO_URL}
    alt="Cockpit"
    width={210}
    height={58}
    loading="eager"
    decoding="async"
    className={`h-9 w-36 object-contain object-left sm:h-10 sm:w-44 ${className}`}
    {...props}
  />;
}
