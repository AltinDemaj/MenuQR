"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  UtensilsCrossed,
  QrCode,
  LogOut,
  Monitor,
  Settings,
  Coffee,
} from "lucide-react";
import { cn } from "@/lib/utils";
import Image from "next/image";

const links = [
  { href: "/admin", label: "Home", icon: LayoutDashboard },
  { href: "/admin/menu", label: "Menu", icon: UtensilsCrossed },
  { href: "/admin/pos", label: "POS", icon: Monitor },
  { href: "/admin/qr", label: "QR", icon: QrCode },
  { href: "/admin/settings", label: "Settings", icon: Settings },
];

export function AdminShell({
  businessName,
  logoPath,
  children,
}: {
  businessName: string;
  logoPath?: string | null;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  return (
    <div className="flex min-h-dvh flex-col bg-stone-50 md:flex-row">
      <aside className="hidden w-64 flex-col border-r border-stone-200 bg-white md:flex">
        <BrandHeader businessName={businessName} logoPath={logoPath} />
        <DesktopNav pathname={pathname} />
        <div className="mt-auto border-t border-stone-200 p-4">
          <button
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-stone-600 hover:bg-stone-50"
          >
            <LogOut className="h-4 w-4" />
            Log out
          </button>
        </div>
      </aside>

      <div className="flex min-h-dvh flex-1 flex-col">
        <header className="safe-top sticky top-0 z-30 flex items-center justify-between border-b border-stone-200 bg-white/95 px-4 py-3 backdrop-blur md:hidden">
          <BrandHeader businessName={businessName} logoPath={logoPath} compact />
          <button
            onClick={handleLogout}
            className="rounded-lg p-2 text-stone-500 hover:bg-stone-100"
            aria-label="Log out"
          >
            <LogOut className="h-5 w-5" />
          </button>
        </header>

        <main className="flex-1 overflow-auto px-4 py-4 pb-24 md:px-8 md:py-8 md:pb-8">
          <div className="mx-auto max-w-6xl">{children}</div>
        </main>

        <nav className="safe-bottom fixed inset-x-0 bottom-0 z-40 border-t border-stone-200 bg-white/95 backdrop-blur md:hidden">
          <div className="grid grid-cols-5">
            {links.map(({ href, label, icon: Icon }) => {
              const active =
                pathname === href ||
                (href !== "/admin" && pathname.startsWith(href));
              return (
                <Link
                  key={href}
                  href={href}
                  className={cn(
                    "flex flex-col items-center gap-1 py-2 text-[10px] font-medium",
                    active ? "text-amber-700" : "text-stone-500"
                  )}
                >
                  <Icon className={cn("h-5 w-5", active && "text-amber-600")} />
                  {label}
                </Link>
              );
            })}
          </div>
        </nav>
      </div>
    </div>
  );
}

function BrandHeader({
  businessName,
  logoPath,
  compact,
}: {
  businessName: string;
  logoPath?: string | null;
  compact?: boolean;
}) {
  return (
    <div
      className={cn(
        "flex items-center gap-3",
        compact ? "px-0 py-0" : "border-b border-stone-200 px-6 py-5"
      )}
    >
      <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-xl bg-amber-100">
        {logoPath ? (
          <Image src={logoPath} alt="" fill className="object-cover" />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-amber-700">
            <Coffee className="h-5 w-5" />
          </div>
        )}
      </div>
      <div className="min-w-0">
        {!compact && (
          <p className="text-xs font-medium uppercase tracking-wide text-stone-400">
            MenuQR
          </p>
        )}
        <p className="truncate text-sm font-semibold text-stone-900">
          {businessName}
        </p>
      </div>
    </div>
  );
}

function DesktopNav({ pathname }: { pathname: string }) {
  return (
    <nav className="flex-1 space-y-1 p-4">
      {links.map(({ href, label, icon: Icon }) => {
        const active =
          pathname === href ||
          (href !== "/admin" && pathname.startsWith(href));
        return (
          <Link
            key={href}
            href={href}
            className={cn(
              "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
              active
                ? "bg-amber-50 text-amber-800"
                : "text-stone-600 hover:bg-stone-50 hover:text-stone-900"
            )}
          >
            <Icon className="h-4 w-4" />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
