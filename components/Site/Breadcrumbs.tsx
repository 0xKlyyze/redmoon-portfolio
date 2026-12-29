import Link from "next/link";

export default function Breadcrumbs({ items }: { items: { name: string; href: string }[] }) {
  return (
    <nav aria-label="Breadcrumb" className="mb-8 text-xs text-chalk-quiet">
      <ol className="flex flex-wrap items-center justify-center gap-2">
        {items.map((item, i) => {
          const last = i === items.length - 1;
          return (
            <li key={item.href} className="flex items-center gap-2">
              {last ? (
                <span aria-current="page" className="text-chalk-muted">
                  {item.name}
                </span>
              ) : (
                <Link href={item.href} className="hover:text-chalk transition-colors">
                  {item.name}
                </Link>
              )}
              {!last && (
                <span aria-hidden="true" className="text-chalk-quiet/50">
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
