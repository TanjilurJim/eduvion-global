"use client";

import { toast } from "sonner";
import { ArrowLeft, Eye, EyeOff } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import React, { useEffect, useState } from "react";
import { Button, Input } from "./admin-ui";
import { ThemeToggle } from "./account-menu";
import { useAdminAuth } from "./auth-context";

// Keep the sign-in screen focused on credentials and a route back to the site.
export function AdminLoginPage() {
  const { actor, isLoading, login } = useAdminAuth();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isLoading && actor) {
      router.replace("/admin");
    }
  }, [actor, isLoading, router]);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await login(email, password);
      router.replace("/admin");
    } catch (err) {
      // Keep the error beside the fields as well as announcing the failed sign-in.
      toast.error(err instanceof Error ? err.message : "Unable to sign in.");
      setError(err instanceof Error ? err.message : "Unable to sign in.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="eg-ui eg-center">
      <ThemeToggle />
      <div className="eg-login">
        <Image
          src="/landing/eduvion-global.png"
          alt="Eduvion Global"
          width={166}
          height={42}
          priority
        />
        <h1>Admin sign in</h1>
        <p>Use your Eduvion Global account.</p>
        <form onSubmit={handleSubmit} className="eg-fields">
          <label>
            Email address
            <Input
              type="email"
              required
              autoComplete="username"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </label>
          <div className="eg-password">
            <label htmlFor="password">Password</label>
            <Input
              id="password"
              type={showPassword ? "text" : "password"}
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <Button
              className="icon"
              type="button"
              aria-label={showPassword ? "Hide password" : "Show password"}
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? <EyeOff /> : <Eye />}
            </Button>
          </div>
          {error && <div role="alert">{error}</div>}
          <Button
            type="submit"
            className="primary"
            disabled={submitting || isLoading}
          >
            {submitting ? "Signing in…" : "Sign in"}
          </Button>
        </form>
        <Link href="/">
          <ArrowLeft size={16} />
          Back to website
        </Link>
      </div>
    </main>
  );
}
