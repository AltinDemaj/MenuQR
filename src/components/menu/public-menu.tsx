import Image from "next/image";
import { BUSINESS_TYPE_LABELS, formatPrice } from "@/lib/utils";
import type { Business, Category, MenuItem } from "@/lib/db/schema";

type PublicMenuProps = {
  business: Business;
  categories: Category[];
  items: MenuItem[];
};

export function PublicMenu({ business, categories, items }: PublicMenuProps) {
  const accent = business.accentColor ?? "#d97706";

  return (
    <div className="min-h-dvh bg-stone-50">
      <header
        className="safe-top px-4 pb-8 pt-10 text-white"
        style={{
          background: `linear-gradient(160deg, ${accent} 0%, ${accent}dd 55%, #1c1917 100%)`,
        }}
      >
        <div className="mx-auto flex max-w-lg flex-col items-center text-center">
          <div className="relative mb-4 h-20 w-20 overflow-hidden rounded-2xl border-2 border-white/30 bg-white/10 shadow-lg">
            {business.logoPath ? (
              <Image
                src={business.logoPath}
                alt={business.name}
                fill
                className="object-cover"
                priority
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-3xl font-bold">
                {business.name.charAt(0)}
              </div>
            )}
          </div>
          <h1 className="text-3xl font-bold tracking-tight">{business.name}</h1>
          <p className="mt-1 text-sm text-white/80">
            {BUSINESS_TYPE_LABELS[business.businessType] ?? "Menu"}
          </p>
        </div>
      </header>

      <main className="mx-auto max-w-lg px-4 py-6">
        {categories.length === 0 ? (
          <p className="py-16 text-center text-stone-500">Menu coming soon.</p>
        ) : (
          <div className="space-y-10">
            {categories.map((category) => {
              const categoryItems = items.filter(
                (i) => i.categoryId === category.id
              );
              if (categoryItems.length === 0) return null;

              return (
                <section key={category.id} id={category.id}>
                  <h2
                    className="mb-4 text-xs font-bold uppercase tracking-[0.2em] text-stone-500"
                    style={{ color: accent }}
                  >
                    {category.name}
                  </h2>
                  <div className="space-y-3">
                    {categoryItems.map((item) => (
                      <article
                        key={item.id}
                        className="flex gap-3 rounded-2xl border border-stone-200/80 bg-white p-3 shadow-sm"
                      >
                        {item.imagePath ? (
                          <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl">
                            <Image
                              src={item.imagePath}
                              alt={item.name}
                              fill
                              className="object-cover"
                            />
                          </div>
                        ) : (
                          <div
                            className="flex h-20 w-20 shrink-0 items-center justify-center rounded-xl text-lg font-bold text-white"
                            style={{ backgroundColor: accent }}
                          >
                            {item.name.charAt(0)}
                          </div>
                        )}
                        <div className="flex min-w-0 flex-1 flex-col justify-center">
                          <div className="flex items-start justify-between gap-2">
                            <h3 className="font-semibold text-stone-900">
                              {item.name}
                            </h3>
                            <span
                              className="shrink-0 font-bold"
                              style={{ color: accent }}
                            >
                              {formatPrice(item.price)}
                            </span>
                          </div>
                          {item.description && (
                            <p className="mt-1 text-sm leading-relaxed text-stone-500">
                              {item.description}
                            </p>
                          )}
                        </div>
                      </article>
                    ))}
                  </div>
                </section>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
