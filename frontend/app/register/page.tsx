"use client";

import { useState } from "react";
import { apiRequest } from "@/lib/api";
import Link from "next/link";

interface AuthResponse {
  id: string;
  email: string;
  roles: string[];
}

export default function RegisterPage() {
  const [email, setEmail] = useState("");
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
          password,
          confirmPassword,
        }),
      });

      const authenticatedUser = await apiRequest<AuthResponse>("/api/auth/me");

      setUser(authenticatedUser);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to create your account.",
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
            Create your account
          </h1>

          <p className="mt-3 text-sm text-[#172536]/60">
            Join the editorial workspace.
          </p>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-[#172536]/10 p-8">
          <form onSubmit={handleRegister} className="space-y-5">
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
                minLength={8}
                autoComplete="new-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className="w-full rounded-lg border border-[#172536]/20 px-4 py-3 text-sm outline-none focus:border-[#B58B45]"
                placeholder="Create a password"
              />

              <p className="mt-2 text-xs text-[#172536]/50">
                At least 8 characters, including uppercase, lowercase and a
                number.
              </p>
            </div>

            <div>
              <label
                htmlFor="confirmPassword"
                className="block text-sm font-medium text-[#172536] mb-2"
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
                className="w-full rounded-lg border border-[#172536]/20 px-4 py-3 text-sm outline-none focus:border-[#B58B45]"
                placeholder="Confirm your password"
              />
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
              {loading ? "Creating account..." : "Create account"}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-[#77766F]">
            Already have an account?{" "}
            <Link
              href="/login"
              className="font-semibold text-[#B58B45] hover:underline"
            >
              Sign in
            </Link>
          </p>

          {user && (
            <div className="mt-6 rounded-lg border border-green-200 bg-green-50 p-4">
              <p className="text-sm font-semibold text-green-800">
                Account created successfully
              </p>
              <p className="mt-2 text-sm text-green-700">{user.email}</p>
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
