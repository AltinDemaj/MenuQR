import Link from "next/link";
import { Coffee } from "lucide-react";
import { Card, CardTitle } from "@/components/ui/card";
import { LoginForm } from "@/components/forms/login-form";

export default function LoginPage() {
  return (
    <div className="safe-top flex min-h-dvh flex-col justify-center bg-gradient-to-b from-amber-50 to-stone-50 px-4 py-8">
      <div className="mx-auto w-full max-w-md">
        <div className="mb-6 text-center">
          <Link href="/" className="inline-flex items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-600 text-white">
              <Coffee className="h-5 w-5" />
            </div>
            <span className="text-xl font-bold text-stone-900">MenuQR</span>
          </Link>
        </div>

        <Card>
          <CardTitle className="mb-1">Admin login</CardTitle>
          <p className="mb-6 text-sm text-stone-500">
            Manage menu, POS, and QR from any device.
          </p>
          <LoginForm />
        </Card>
      </div>
    </div>
  );
}
