import Link from "next/link";
import { Coffee, QrCode, UtensilsCrossed, Smartphone, Monitor } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function HomePage() {
  return (
    <div className="min-h-dvh bg-gradient-to-b from-amber-50 via-white to-stone-50">
      <header className="safe-top sticky top-0 z-20 border-b border-stone-200/60 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
          <div className="flex items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-600 text-white">
              <Coffee className="h-5 w-5" />
            </div>
            <span className="text-xl font-bold text-stone-900">MenuQR</span>
          </div>
          <div className="flex items-center gap-2">
            <Link href="/login">
              <Button variant="ghost" size="sm">
                Log in
              </Button>
            </Link>
            <Link href="/register">
              <Button size="sm">Start free</Button>
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 pb-16 pt-10">
        <section className="text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-700 sm:text-sm">
            Menus · POS · QR codes
          </p>
          <h1 className="mx-auto mt-4 max-w-3xl text-4xl font-bold tracking-tight text-stone-900 sm:text-6xl">
            Run your cafe from your phone
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-base text-stone-600 sm:text-lg">
            Register on mobile, build your menu, take orders on POS, and print a
            branded QR code. Customers scan and see only your clean menu.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
            <Link href="/register" className="w-full sm:w-auto">
              <Button size="lg" className="w-full sm:w-auto">
                Register your business
              </Button>
            </Link>
            <Link href="/login" className="w-full sm:w-auto">
              <Button size="lg" variant="secondary" className="w-full sm:w-auto">
                Admin login
              </Button>
            </Link>
          </div>
        </section>

        <section className="mt-16 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <FeatureCard
            icon={<UtensilsCrossed className="h-6 w-6" />}
            title="Menu + images"
            description="Add categories, items, photos. Updates sync to POS instantly."
          />
          <FeatureCard
            icon={<Monitor className="h-6 w-6" />}
            title="Built-in POS"
            description="Take orders on phone or tablet. Tap items, checkout, done."
          />
          <FeatureCard
            icon={<QrCode className="h-6 w-6" />}
            title="Branded QR"
            description="QR code with your logo. URL like /coffee-bars/aurora"
          />
          <FeatureCard
            icon={<Smartphone className="h-6 w-6" />}
            title="Clean customer menu"
            description="Scan QR → beautiful mobile menu. No clutter, just food."
          />
        </section>

        <section className="mt-16 rounded-3xl bg-stone-900 px-6 py-10 text-center text-white sm:px-10">
          <h2 className="text-2xl font-bold sm:text-3xl">
            Your link looks like this
          </h2>
          <p className="mt-4 font-mono text-amber-300">
            menuqr.app/coffee-bars/aurora
          </p>
          <p className="mt-2 text-sm text-stone-400">or short: menuqr.app/aurora</p>
        </section>
      </main>

      <footer className="border-t border-stone-200 py-8 text-center text-sm text-stone-500">
        MenuQR — for restaurants, coffee bars & cafes
      </footer>
    </div>
  );
}

function FeatureCard({
  icon,
  title,
  description,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
}) {
  return (
    <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
      <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
        {icon}
      </div>
      <h3 className="font-semibold text-stone-900">{title}</h3>
      <p className="mt-2 text-sm leading-relaxed text-stone-600">
        {description}
      </p>
    </div>
  );
}
