"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { BriefcaseBusiness, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface AuthFormProps {
  mode: "login" | "register";
}

export function AuthForm({ mode }: AuthFormProps) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isRegister = mode === "register";

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      const endpoint = isRegister ? "/api/auth/register" : "/api/auth/login";
      const payload = isRegister ? { name, email, password } : { email, password };

      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await response.json();
      if (!response.ok) {
        setError(data.error || "Authentication failed.");
        setIsSubmitting(false);
        return;
      }

      router.push("/");
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
      setIsSubmitting(false);
    }
  }

  function fillDemoCredentials() {
    setEmail("admin@minicrm.local");
    setPassword("Password123!");
    setError(null);
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-neutral-50 px-4 py-12">
      <div className="w-full max-w-md space-y-6">
        <div className="flex flex-col items-center text-center">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-neutral-200 bg-white shadow-xs">
            <BriefcaseBusiness className="h-5 w-5 text-neutral-800" />
          </div>
          <h1 className="mt-3 text-xl font-semibold tracking-tight text-neutral-900">
            Mini CRM
          </h1>
          <p className="mt-1 text-sm text-neutral-500">
            Small-business customer & lead workspace
          </p>
        </div>

        <Card className="border-neutral-200 bg-white shadow-xs">
          <CardHeader>
            <CardTitle className="text-lg text-neutral-900">
              {isRegister ? "Create an account" : "Sign in to your account"}
            </CardTitle>
            <CardDescription className="text-neutral-500">
              {isRegister
                ? "Enter your details to start managing customers and leads."
                : "Enter your email and password to access the dashboard."}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              {isRegister && (
                <div className="space-y-1.5">
                  <Label htmlFor="name">Full Name</Label>
                  <Input
                    id="name"
                    type="text"
                    placeholder="Alex Morgan"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    disabled={isSubmitting}
                  />
                </div>
              )}

              <div className="space-y-1.5">
                <Label htmlFor="email">Email Address</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="name@company.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  disabled={isSubmitting}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  type="password"
                  placeholder={isRegister ? "Minimum 8 characters" : "••••••••"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  minLength={isRegister ? 8 : 1}
                  disabled={isSubmitting}
                />
              </div>

              {error && (
                <div
                  role="alert"
                  className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
                >
                  {error}
                </div>
              )}

              <Button
                type="submit"
                className="w-full"
                size="lg"
                disabled={isSubmitting}
              >
                {isSubmitting && (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                )}
                {isRegister ? "Create Account" : "Sign In"}
              </Button>
            </form>

            {!isRegister && (
              <div className="mt-4 rounded-md border border-neutral-200 bg-neutral-50 p-3 text-xs text-neutral-600">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="font-medium text-neutral-800">
                      Demo Credentials
                    </p>
                    <p className="mt-0.5">
                      Email: <code className="font-mono">admin@minicrm.local</code>
                    </p>
                    <p>
                      Password: <code className="font-mono">Password123!</code>
                    </p>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={fillDemoCredentials}
                  >
                    Use Demo
                  </Button>
                </div>
              </div>
            )}

            <p className="mt-4 text-center text-sm text-neutral-600">
              {isRegister ? (
                <>
                  Already have an account?{" "}
                  <Link
                    href="/login"
                    className="font-medium text-neutral-900 underline underline-offset-4"
                  >
                    Sign in
                  </Link>
                </>
              ) : (
                <>
                  Need an account?{" "}
                  <Link
                    href="/register"
                    className="font-medium text-neutral-900 underline underline-offset-4"
                  >
                    Create one
                  </Link>
                </>
              )}
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
