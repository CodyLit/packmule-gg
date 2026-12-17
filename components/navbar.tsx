import Link from "next/link";

export function Navbar() {
    return (
        <header className="sticky top-0 z-50 border-b border-zinc-800/80 bg-zinc-950/85 backdrop-blur-md">
            <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
                <Link
                    href="/"
                    className="group flex items-center gap-2.5 text-lg font-bold tracking-tight text-zinc-100"
                >
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-brand/40 bg-brand/10 text-xs font-extrabold text-brand transition duration-150 group-hover:scale-105 group-hover:border-brand motion-reduce:transition-none">
                        PM
                    </span>
                    <span>
                        packmule<span className="text-brand">.gg</span>
                    </span>
                </Link>

                <nav className="flex items-center gap-1 sm:gap-2">
                    <Link
                        href="/"
                        className="rounded-lg px-3 py-1.5 text-sm font-medium text-zinc-300 transition duration-150 hover:bg-zinc-900 hover:text-brand"
                    >
                        Browse
                    </Link>
                    <Link
                        href="/guides"
                        className="rounded-lg px-3 py-1.5 text-sm font-medium text-zinc-300 transition duration-150 hover:bg-zinc-900 hover:text-brand"
                    >
                        Guides
                    </Link>
                    <Link
                        href="/upload"
                        className="ml-1 rounded-lg bg-brand px-3.5 py-1.5 text-sm font-semibold text-zinc-950 transition duration-150 hover:scale-[1.015] hover:bg-brand-hover motion-reduce:transition-none"
                    >
                        + Upload
                    </Link>
                </nav>
            </div>
        </header>
    );
}