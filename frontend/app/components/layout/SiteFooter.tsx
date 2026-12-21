
import Link from "next/link";

export default function SiteFooter() {
    return (
        <footer className="mt-auto border-t border-[#DED9CF] bg-[#172536] text-[#F5F3EE]">
            <div className="mx-auto max-w-7xl px-5 py-12 sm:px-8 sm:py-16">
                <div className="grid gap-10 md:grid-cols-3">
                    {/* Brand */}
                    <div>
                        <Link
                            href="/"
                            className="inline-block font-serif text-4xl font-bold tracking-[-0.06em] text-white"
                        >
                            THE BOND
                        </Link>

                        <p className="mt-4 max-w-sm text-sm leading-7 text-[#C2C8CE]">
                            Independent journalism. Thoughtful reporting. Stories that
                            matter.
                        </p>
                    </div>

                    {/* Explore */}
                    <div>
                        <h2 className="text-xs font-semibold uppercase tracking-[0.2em] text-[#B58B45]">
                            Explore
                        </h2>

                        <ul className="mt-5 space-y-3 text-sm text-[#E1E5E8]">
                            <li>
                                <Link href="/" className="transition hover:text-[#B58B45]">
                                    Home
                                </Link>
                            </li>
                            <li>
                                <Link
                                    href="/#publications"
                                    className="transition hover:text-[#B58B45]"
                                >
                                    Latest Stories
                                </Link>
                            </li>
                        </ul>
                    </div>

                    {/* Account */}
                    <div>
                        <h2 className="text-xs font-semibold uppercase tracking-[0.2em] text-[#B58B45]">
                            Your Account
                        </h2>

                        <ul className="mt-5 space-y-3 text-sm text-[#E1E5E8]">
                            <li>
                                <Link
                                    href="/login"
                                    className="transition hover:text-[#B58B45]"
                                >
                                    Sign in
                                </Link>
                            </li>
                            <li>
                                <Link
                                    href="/register"
                                    className="transition hover:text-[#B58B45]"
                                >
                                    Create an account
                                </Link>
                            </li>
                        </ul>
                    </div>
                </div>

                {/* Copyright */}
                <div className="mt-12 flex flex-col gap-3 border-t border-white/15 pt-6 text-xs text-[#AEB7C0] sm:flex-row sm:items-center sm:justify-between">
                    <p>© The BOND. All rights reserved.</p>
                    <p>Independent voices. Informed perspectives.</p>
                </div>
            </div>
        </footer>
    );
}
