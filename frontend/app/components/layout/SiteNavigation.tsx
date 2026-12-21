
"use client";

import Link from "next/link";

interface SiteNavigationProps {
    mobile?: boolean;
    onNavigate?: () => void;
}

const navigationItems = [
    { label: "Home", href: "/" },
    { label: "Latest Stories", href: "/#publications" },
];

export default function SiteNavigation({
    mobile = false,
    onNavigate,
}: SiteNavigationProps) {
    return (
        <nav
            aria-label="Main navigation"
            className={
                mobile
                    ? "flex flex-col divide-y divide-[#DED9CF]"
                    : "hidden border-y border-[#DED9CF] lg:block"
            }
        >
            <ul
                className={
                    mobile
                        ? "flex flex-col"
                        : "mx-auto flex max-w-7xl items-center justify-center gap-2 px-6"
                }
            >
                {navigationItems.map((item) => (
                    <li key={item.href}>
                        <Link
                            href={item.href}
                            onClick={onNavigate}
                            className={[
                                "block font-medium text-[#172536] transition-colors hover:text-[#B58B45]",
                                mobile
                                    ? "px-5 py-4 text-base"
                                    : "px-5 py-4 text-sm",
                            ].join(" ")}
                        >
                            {item.label}
                        </Link>
                    </li>
                ))}
            </ul>
        </nav>
    );
}
