import Link from "next/link";
import Image from "next/image";
import { ORG } from "@/lib/seo/entities";
import { SCENE_ASSETS } from "@/lib/sceneAssets";

const NAV = [
  { href: "/products", label: "Products" },
  { href: "/about", label: "About" },
];

/** Server-rendered site header used by every text page. */
export default function SiteHeader() {
  return (
    <header className="border-b border-white/10">
      <div className="mx-auto flex max-w-4xl items-center justify-between gap-4 px-6 py-5 md:px-8">
        <Link href="/" className="flex items-center gap-3" aria-label={`${ORG.name} home`}>
          <Image
            src={SCENE_ASSETS.logo}
            crossOrigin="anonymous"
            alt={ORG.name}
            width={140}
            height={57}
            className="h-9 w-auto object-contain drop-shadow-[0_0_16px_rgba(255,42,42,0.45)]"
            priority
          />
        </Link>
        <nav aria-label="Primary" className="flex items-center gap-4 font-mono text-xs tracking-[0.15em] uppercase md:gap-6">
          {NAV.map((item) => (
            <Link key={item.href} href={item.href} className="text-hud-silver/80 transition-colors hover:text-white">
              {item.label}
            </Link>
          ))}
          <a
            href="/?view=3d"
            className="rounded-md border border-redmoon-crimson/40 px-3 py-1.5 text-redmoon-crimson transition-colors hover:border-redmoon-crimson hover:text-white"
          >
            3D experience
          </a>
        </nav>
      </div>
    </header>
  );
}
