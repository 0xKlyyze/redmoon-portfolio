import Link from "next/link";

export default function Breadcrumbs({ items }: { items: { name: string; href: string }[] }) {
  return (
    <nav aria-label="Breadcrumb" className="mb-8 font-mono text-xs text-ink-muted">
      <ol className="flex flex-wrap items-center gap-2">
        {items.map((item, i) => {
          const last = i === items.length - 1;
          return (
            <li key={item.href} className="flex items-center gap-2">
              {last ? (
                <span aria-current="page" className="text-ink-secondary">
                  {item.name}
                </span>
              ) : (
                <Link
                  href={item.href}
                  className="hover:text-ink transition-colors duration-160 ease-optical"
                >
                  {item.name}
                </Link>
              )}
              {!last && (
                <span aria-hidden="true" className="opacity-45">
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
