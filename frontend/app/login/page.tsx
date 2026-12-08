"use client";

import { useState } from "react";
import { apiRequest } from "@/lib/api";
import { useRouter } from "next/navigation";
import Link from "next/link";

interface AuthResponse {
  id: string;
  email: string;
  roles: string[];
}

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const router = useRouter();

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [user, setUser] = useState<AuthResponse | null>(null);

  const handleLogin = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setLoading(true);
    setError("");
    setUser(null);

    try {
      await apiRequest<AuthResponse>("/api/auth/login", {
        method: "POST",
        body: JSON.stringify({
          email,
          password,
          rememberMe,
        }),
      });

      // Verify that the authentication cookie works.
      const authenticatedUser = await apiRequest<AuthResponse>("/api/auth/me");

      setUser(authenticatedUser);

      if (authenticatedUser.roles.includes("Admin")) {
        router.replace("/admin");
      } else if (authenticatedUser.roles.includes("Writer")) {
        router.replace("/dashboard");
      } else {
        setError("Your account does not have an authorized role.");
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to sign in. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-dvh bg-[#F5F3EE] flex items-center justify-center px-6 py-12">
      <div className="w-full max-w-md">
        <div className="text-center mb-10">
          <p className="text-sm font-semibold tracking-[0.3em] text-[#B58B45]">
            THE BOND
          </p>

          <h1 className="mt-5 text-3xl font-serif text-[#172536]">
            Welcome back
          </h1>

          <p className="mt-3 text-sm text-[#172536]/60">
            Sign in to access your newspaper workspace.
          </p>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-[#172536]/10 p-8">
          <form onSubmit={handleLogin} className="space-y-6">
            <div>
              <label
                htmlFor="email"
                className="block text-sm font-medium text-[#172536] mb-2"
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
                className="w-full rounded-lg border border-[#172536]/20 px-4 py-3 text-sm outline-none focus:border-[#B58B45]"
                placeholder="you@example.com"
              />
            </div>

            <div>
              <label
                htmlFor="password"
                className="block text-sm font-medium text-[#172536] mb-2"
              >
                Password
              </label>

              <input
                id="password"
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className="w-full rounded-lg border border-[#172536]/20 px-4 py-3 text-sm outline-none focus:border-[#B58B45]"
                placeholder="Enter your password"
              />
            </div>

            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 text-sm text-[#172536]/70">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(event) => setRememberMe(event.target.checked)}
                  className="accent-[#B58B45]"
                />
                Remember me
              </label>
            </div>

            {error && (
              <p className="text-sm text-red-600 bg-red-50 rounded-lg p-3">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-[#172536] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#24394F] disabled:opacity-60"
            >
              {loading ? "Signing in..." : "Sign in"}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-[#77766F]">
            Don&apos;t have an account?{" "}
            <Link
              href="/register"
              className="font-semibold text-[#B58B45] hover:underline"
            >
              Create one
            </Link>
          </p>

          {user && (
            <div className="mt-6 rounded-lg border border-green-200 bg-green-50 p-4">
              <p className="text-sm font-semibold text-green-800">
                Authentication successful
              </p>

              <p className="mt-2 text-sm text-green-700">
                Signed in as: {user.email}
              </p>

              <p className="mt-1 text-sm text-green-700">
                Role: {user.roles.join(", ")}
              </p>
            </div>
          )}
        </div>

        <p className="mt-8 text-center text-xs text-[#172536]/40">
          THE BOND Newspaper CMS
        </p>
      </div>
    </main>
  );
}
