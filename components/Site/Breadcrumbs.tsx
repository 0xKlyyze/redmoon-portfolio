import Link from "next/link";

export default function Breadcrumbs({ items }: { items: { name: string; href: string }[] }) {
  return (
    <nav aria-label="Breadcrumb" className="mb-8 flex justify-center text-[12.5px] text-ink-tertiary">
      <ol className="flex flex-wrap items-center justify-center gap-1.5">
        {items.map((item, i) => {
          const last = i === items.length - 1;
          return (
            <li key={item.href} className="flex items-center gap-1.5">
              {last ? (
                <span aria-current="page" className="text-ink-secondary">
                  {item.name}
                </span>
              ) : (
                <Link href={item.href} className="transition-colors hover:text-ink-primary">
                  {item.name}
                </Link>
              )}
              {!last && (
                <span aria-hidden="true" className="text-ink-faint">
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
