
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import SiteNavigation from "./SiteNavigation";

export default function SiteHeader() {
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [today, setToday] = useState("");

    useEffect(() => {
        setToday(
            new Intl.DateTimeFormat("en-NG", {
                weekday: "long",
                day: "numeric",
                month: "long",
                year: "numeric",
                timeZone: "Africa/Lagos",
            }).format(new Date()),
        );
    }, []);

    return (
        <header className="relative z-40 border-b border-[#DED9CF] bg-[#F5F3EE]">
            {/* Top information strip */}
            <div className="border-b border-[#DED9CF]">
                <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-3 text-xs text-[#697582] sm:px-8">
                    <p className="hidden sm:block">
                        Independent journalism. Stories that matter.
                    </p>

                    <p className="ml-auto sm:ml-0">{today}</p>

                    <div className="hidden items-center gap-4 sm:flex">
                        <Link
                            href="/login"
                            className="font-medium transition-colors hover:text-[#B58B45]"
                        >
                            Sign in
                        </Link>

                        <Link
                            href="/register"
                            className="font-medium text-[#B58B45] transition-colors hover:text-[#967033]"
                        >
                            Join us
                        </Link>
                    </div>
                </div>
            </div>

            {/* Main masthead */}
            <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-5 py-5 sm:px-8 sm:py-7">
                {/* Mobile menu button */}
                <button
                    type="button"
                    aria-label={mobileMenuOpen ? "Close navigation" : "Open navigation"}
                    aria-expanded={mobileMenuOpen}
                    aria-controls="mobile-navigation"
                    onClick={() => setMobileMenuOpen((open) => !open)}
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-[#DED9CF] text-[#172536] transition hover:bg-[#ECE8E0] lg:hidden"
                >
                    {mobileMenuOpen ? (
                        <svg
                            aria-hidden="true"
                            viewBox="0 0 24 24"
                            fill="none"
                            className="h-5 w-5"
                            stroke="currentColor"
                            strokeWidth="1.8"
                        >
                            <path d="M6 6l12 12M18 6L6 18" />
                        </svg>
                    ) : (
                        <svg
                            aria-hidden="true"
                            viewBox="0 0 24 24"
                            fill="none"
                            className="h-5 w-5"
                            stroke="currentColor"
                            strokeWidth="1.8"
                        >
                            <path d="M3 6h18M3 12h18M3 18h18" />
                        </svg>
                    )}
                </button>

                {/* Newspaper identity */}
                <Link
                    href="/"
                    aria-label="The BOND homepage"
                    className="group mx-auto flex flex-col items-center lg:mx-0"
                >
                    <span className="font-serif text-4xl font-bold tracking-[-0.06em] text-[#172536] sm:text-5xl md:text-6xl">
                        THE BOND
                    </span>

                    <span className="mt-1 text-center text-[9px] font-semibold uppercase tracking-[0.3em] text-[#B58B45] sm:text-[10px]">
                        Independent Digital Journalism
                    </span>
                </Link>

                {/* Desktop membership action */}
                <div className="hidden min-w-[140px] justify-end lg:flex">
                    <Link
                        href="/register"
                        className="inline-flex items-center justify-center rounded-sm bg-[#172536] px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-[#263B52]"
                    >
                        Become a member
                    </Link>
                </div>

                {/* Mobile account shortcut */}
                <Link
                    href="/login"
                    aria-label="Sign in"
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-[#DED9CF] text-[#172536] transition hover:bg-[#ECE8E0] lg:hidden"
                >
                    <svg
                        aria-hidden="true"
                        viewBox="0 0 24 24"
                        fill="none"
                        className="h-5 w-5"
                        stroke="currentColor"
                        strokeWidth="1.8"
                    >
                        <circle cx="12" cy="8" r="4" />
                        <path d="M4 21a8 8 0 0 1 16 0" />
                    </svg>
                </Link>
            </div>

            {/* Desktop navigation */}
            <SiteNavigation />

            {/* Mobile navigation */}
            {mobileMenuOpen && (
                <div
                    id="mobile-navigation"
                    className="border-t border-[#DED9CF] bg-[#FFFEFB] lg:hidden"
                >
                    <SiteNavigation
                        mobile
                        onNavigate={() => setMobileMenuOpen(false)}
                    />

                    <div className="border-t border-[#DED9CF] px-5 py-4">
                        <Link
                            href="/register"
                            onClick={() => setMobileMenuOpen(false)}
                            className="block rounded-sm bg-[#172536] px-5 py-3 text-center text-sm font-medium text-white transition hover:bg-[#263B52]"
                        >
                            Become a member
                        </Link>
                    </div>
                </div>
            )}
        </header>
    );
}
