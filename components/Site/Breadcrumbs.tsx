import Link from "next/link";

export default function Breadcrumbs({ items }: { items: { name: string; href: string }[] }) {
  return (
    <nav
      aria-label="Breadcrumb"
      className="mb-8 flex justify-center font-mono text-[11px] uppercase tracking-[0.16em] text-rm-ink-muted"
    >
      <ol className="flex flex-wrap items-center justify-center gap-2">
        {items.map((item, i) => {
          const last = i === items.length - 1;
          return (
            <li key={item.href} className="flex items-center gap-2">
              {last ? (
                <span aria-current="page" className="text-rm-ink-secondary">
                  {item.name}
                </span>
              ) : (
                <Link href={item.href} className="transition-colors hover:text-rm-ink">
                  {item.name}
                </Link>
              )}
              {!last && (
                <span aria-hidden="true" className="text-rm-ink-faint">
                  /
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
