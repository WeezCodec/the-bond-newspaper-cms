
"use client";

import { useState } from "react";
import { apiRequest } from "@/lib/api";
import Link from "next/link";

interface AuthResponse {
  id: string;
  email: string;
  fullname: string;
  roles: string[];
}

export default function RegisterPage() {
  const [email, setEmail] = useState("");
  const [fullname, setFullname] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [user, setUser] = useState<AuthResponse | null>(null);

  const handleRegister = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setError("");
    setUser(null);

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      await apiRequest<AuthResponse>("/api/auth/register", {
        method: "POST",
        body: JSON.stringify({
          email,
          fullname,
          password,
          confirmPassword,
        }),
      });

      const authenticatedUser = await apiRequest<AuthResponse>(
        "/api/auth/me",
      );

      setUser(authenticatedUser);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to create your account.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="grid min-h-dvh bg-[#F5F3EE] lg:grid-cols-2">
      {/* Brand panel */}
      <section className="relative hidden min-h-dvh flex-col justify-between overflow-hidden bg-[#172536] p-12 text-white lg:flex xl:p-16">
        <div className="absolute -right-32 top-1/4 h-96 w-96 rounded-full border border-white/10" />
        <div className="absolute -right-16 top-[30%] h-64 w-64 rounded-full border border-[#B58B45]/30" />
        <div className="absolute -bottom-40 -left-24 h-96 w-96 rounded-full bg-[#B58B45]/10 blur-3xl" />

        <div className="relative z-10">
          <Link href="/" className="inline-block">
            <span className="font-serif text-3xl font-bold tracking-[0.12em]">
              THE BOND
            </span>
          </Link>

          <p className="mt-2 text-xs uppercase tracking-[0.25em] text-white/50">
            Independent Digital Journalism
          </p>
        </div>

        <div className="relative z-10 max-w-xl py-16">
          <span className="text-xs font-semibold uppercase tracking-[0.25em] text-[#B58B45]">
            Join the newsroom
          </span>

          <h1 className="mt-7 font-serif text-5xl font-bold leading-[1.15] xl:text-6xl">
            Every story has a voice.
            <span className="mt-2 block text-[#D5B77F]">
              Make yours matter.
            </span>
          </h1>

          <p className="mt-8 max-w-md text-base leading-8 text-white/65">
            Become part of a digital journalism workspace built to support
            thoughtful reporting, meaningful stories and responsible publishing.
          </p>

          <div className="mt-12 flex items-center gap-4">
            <span className="h-px w-12 bg-[#B58B45]" />
            <span className="text-xs uppercase tracking-[0.2em] text-white/50">
              The BOND Newspaper CMS
            </span>
          </div>
        </div>

        <div className="relative z-10 flex items-center justify-between border-t border-white/10 pt-6 text-xs text-white/40">
          <span>Independent voices. Informed perspectives.</span>

          <Link href="/" className="transition hover:text-[#D5B77F]">
            Visit website →
          </Link>
        </div>
      </section>

      {/* Registration panel */}
      <section className="flex min-h-dvh flex-col">
        <div className="flex items-center justify-between px-6 py-6 sm:px-10 lg:justify-end lg:px-14">
          <Link
            href="/"
            className="font-serif text-xl font-bold tracking-[0.12em] text-[#172536] lg:hidden"
          >
            THE BOND
          </Link>

          <Link
            href="/"
            className="text-sm font-medium text-[#697582] transition hover:text-[#B58B45]"
          >
            ← Back to website
          </Link>
        </div>

        <div className="flex flex-1 items-center justify-center px-6 py-10 sm:px-12">
          <div className="w-full max-w-md">
            <div className="mb-9">
              <span className="text-xs font-bold uppercase tracking-[0.22em] text-[#B58B45]">
                Get started
              </span>

              <h2 className="mt-4 font-serif text-4xl font-bold tracking-tight text-[#172536] sm:text-5xl">
                Create an account
              </h2>

              <p className="mt-4 text-sm leading-7 text-[#697582]">
                Set up your account and join the BOND editorial workspace.
              </p>
            </div>

            <form onSubmit={handleRegister} className="space-y-5">
              <div>
                <label
                  htmlFor="email"
                  className="mb-2 block text-sm font-semibold text-[#172536]"
                >
                  Email address
                </label>

                <input
                  id="email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-lg border border-[#DED9CF] bg-[#FFFEFB] px-4 py-3.5 text-sm text-[#172536] outline-none transition placeholder:text-[#A0A5AA] hover:border-[#B8B1A5] focus:border-[#B58B45] focus:ring-2 focus:ring-[#B58B45]/10"
                />
              </div>

              <div>
                <label
                  htmlFor="fullname"
                  className="mb-2 block text-sm font-semibold text-[#172536]"
                >
                  Full Name
                </label>

                <input
                  id="fullname"
                  type="fullname"
                  required
                  autoComplete="fullname"
                  value={fullname}
                  onChange={(event) => setFullname(event.target.value)}
                  placeholder="John Doe"
                  className="w-full rounded-lg border border-[#DED9CF] bg-[#FFFEFB] px-4 py-3.5 text-sm text-[#172536] outline-none transition placeholder:text-[#A0A5AA] hover:border-[#B8B1A5] focus:border-[#B58B45] focus:ring-2 focus:ring-[#B58B45]/10"
                />
              </div>

              <div>
                <label
                  htmlFor="password"
                  className="mb-2 block text-sm font-semibold text-[#172536]"
                >
                  Password
                </label>

                <input
                  id="password"
                  type="password"
                  required
                  minLength={8}
                  autoComplete="new-password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="Create a password"
                  className="w-full rounded-lg border border-[#DED9CF] bg-[#FFFEFB] px-4 py-3.5 text-sm text-[#172536] outline-none transition placeholder:text-[#A0A5AA] hover:border-[#B8B1A5] focus:border-[#B58B45] focus:ring-2 focus:ring-[#B58B45]/10"
                />

                <p className="mt-2 text-xs leading-5 text-[#697582]">
                  At least 8 characters, including uppercase, lowercase and a
                  number.
                </p>
              </div>

              <div>
                <label
                  htmlFor="confirmPassword"
                  className="mb-2 block text-sm font-semibold text-[#172536]"
                >
                  Confirm password
                </label>

                <input
                  id="confirmPassword"
                  type="password"
                  required
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(event) => setConfirmPassword(event.target.value)}
                  placeholder="Confirm your password"
                  className="w-full rounded-lg border border-[#DED9CF] bg-[#FFFEFB] px-4 py-3.5 text-sm text-[#172536] outline-none transition placeholder:text-[#A0A5AA] hover:border-[#B8B1A5] focus:border-[#B58B45] focus:ring-2 focus:ring-[#B58B45]/10"
                />
              </div>

              {error && (
                <div
                  role="alert"
                  className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm leading-6 text-red-700"
                >
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center gap-3 rounded-lg bg-[#172536] px-5 py-4 text-sm font-semibold text-white transition hover:bg-[#263B52] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B58B45] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? "Creating account..." : "Create your account"}
                {!loading && <span aria-hidden="true">→</span>}
              </button>
            </form>

            {user && (
              <div className="mt-6 rounded-lg border border-green-200 bg-green-50 p-4">
                <p className="text-sm font-semibold text-green-800">
                  Account created successfully
                </p>

                <p className="mt-2 text-sm text-green-700">
                  {user.email}
                </p>

                <p className="mt-1 text-sm text-green-700">
                  Role: {user.roles.join(", ")}
                </p>

                <Link
                  href="/login"
                  className="mt-3 inline-block text-sm font-semibold text-green-800 underline"
                >
                  Continue to sign in
                </Link>
              </div>
            )}

            <div className="my-8 flex items-center gap-4">
              <div className="h-px flex-1 bg-[#DED9CF]" />
              <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#A0A5AA]">
                Already registered?
              </span>
              <div className="h-px flex-1 bg-[#DED9CF]" />
            </div>

            <Link
              href="/login"
              className="flex w-full items-center justify-center rounded-lg border border-[#172536]/20 bg-transparent px-5 py-3.5 text-sm font-semibold text-[#172536] transition hover:border-[#B58B45] hover:bg-[#FFFEFB]"
            >
              Sign in to your account
            </Link>

            <p className="mt-10 text-center text-xs leading-6 text-[#9A9B98]">
              Create your account to access The BOND Newspaper CMS.
            </p>
          </div>
        </div>

        <footer className="border-t border-[#DED9CF] px-6 py-5 text-center text-xs text-[#9A9B98] sm:px-10">
          © The BOND. All rights reserved.
        </footer>
      </section>
    </main>
  );
}
