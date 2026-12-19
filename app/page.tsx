import { Suspense } from "react";
import Link from "next/link";
import { asc, desc, eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { games, spreadsheets } from "@/db/schema";

async function DirectoryContent() {
    const [gameRows, recentSheets] = await Promise.all([
        db
            .select({
                id: games.id,
                name: games.name,
                slug: games.slug,
                sheetCount: sql<number>`count(${spreadsheets.id})::int`,
            })
            .from(games)
            .leftJoin(spreadsheets, eq(games.id, spreadsheets.gameId))
            .groupBy(games.id)
            .orderBy(asc(games.name)),
        db
            .select({
                id: spreadsheets.id,
                title: spreadsheets.title,
                slug: spreadsheets.slug,
                description: spreadsheets.description,
                sourceType: spreadsheets.sourceType,
                currentPatch: spreadsheets.currentPatch,
                tags: spreadsheets.tags,
                downloadCount: spreadsheets.downloadCount,
                isFlaggedOutdated: spreadsheets.isFlaggedOutdated,
                gameName: games.name,
                gameSlug: games.slug,
            })
            .from(spreadsheets)
            .innerJoin(games, eq(spreadsheets.gameId, games.id))
            .orderBy(desc(spreadsheets.createdAt))
            .limit(6)
    ]);

    return (
        <div className="space-y-14">
            <section>
                <div className="mb-5">
                    <h2 className="text-x1 font-semibold tracking-tight text-zinc-100">
                        Browse by Game
                    </h2>
                    <p className="mt-1 text-sm text-zinc-400">
                        Pick a community to explore trackers, calculators, and checklists.
                    </p>
                </div>

                {gameRows.length === 0 ? (
                    <p className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-6 text-sm text-zinc-400">
                        No games added yet.
                    </p>
                ) : (
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        {gameRows.map((game) => (
                            <Link
                                key={game.id}
                                href={`/games/${game.slug}`}
                                className="group rounded-xl border border-zinc-800 bg-zinc-900/70 p-5 transition duration-150 hover:scale-[1.015] hover:border-brand/70 hover:bg-zinc-900 motion-reduce:transition-none"
                            >
                                <div className="flex items-start justify between gap-3">
                                    <h3 className="text-lg font-semibold text-zinc-100 transition group-hover:text-brand">
                                        {game.name}
                                    </h3>
                                    <span className="shrink-0 rounded-full border border-zinc-700 bg-zinc-950 px-2.5 py-0.5 text-xs font-medium text-zinc-300">
                                        {game.sheetCount} {game.sheetCount === 1 ? "sheet" : "sheets"}
                                    </span>
                                </div>
                                <p className="shrink-0 rounded-full border border-zinc-700 bg-zinc-950 px-2.5 py-0.5 text-xs font-medium text-zinc-300">
                                    View directory &rarr;
                                </p>
                            </Link>
                        ))}
                    </div>
                )}
            </section>

            <section>
                <div className="mb-5">
                    <h2 className="text-xl font-semibold tracking-tight text-zinc-100">
                        Recently Added
                    </h2>
                    <p className="mt-1 text-sm text-zinc-400">
                        New spreadsheets and templates uploaded by the community.
                    </p>
                </div>

                {recentSheets.length === 0 ? (
                    <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-6 text-sm text-zinc-400">
                        No spreadsheets uploaded yet.{" "}
                        <Link
                            href="/upload"
                            className="text-brand hover:text-brand-hover hover:underline"
                        >
                            Be the first to share one.
                        </Link>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                        {recentSheets.map((sheet) => (
                            <Link
                                key={sheet.id}
                                href={`/sheets/${sheet.slug}`}
                                className="group flex flex-col rounded-xl border border-zinc-800 bg-zinc-900/70 p-5 transition duration-150 hover:scale-[1.015] hover:border-brand/70 hover:bg-zinc-900 motion-reduce:transition-none"
                            >
                                <div className="flex-1">
                                    <div className="flex items-center justify-between gap-2 text-xs">
                                        <span className="font-medium text-brand">
                                            {sheet.gameName}
                                        </span>
                                        <span className="rounded border border-zinc-700 bg-zinc-950 px-2 py-0.5 text-zinc-400">
                                            {sheet.sourceType === "google_sheets"
                                                ? "Google Sheets"
                                                : "File"}
                                        </span>
                                    </div>

                                    <h3 className="mt-2.5 text-base font-semibold leading-snug text-zinc-100 transition group-hover:text-brand">
                                        {sheet.title}
                                    </h3>

                                    {sheet.description && (
                                        <p className="mt-2 line-clamp-2 text-sm text-zinc-400">
                                            {sheet.description}
                                        </p>
                                    )}

                                    {sheet.tags.length > 0 && (
                                        <div className="mt-3 flex flex-wrap gap-1.5">
                                            {sheet.tags.slice(0, 3).map((tag) => (
                                                <span
                                                    key={tag}
                                                    className="rounded-md bg-zinc-800 px-2 py-0.5 text-xs text-zinc-300"
                                                >
                                                    {tag}
                                                </span>
                                            ))}
                                        </div>
                                    )}
                                </div>

                                <div className="mt-4 flex items-center justify-between gap-2 border-t border-zinc-800/80 pt-3 text-xs text-zinc-400">
                                    <span className={sheet.isFlaggedOutdated ? "text-amber-300" : ""}>
                                        {sheet.isFlaggedOutdated
                                            ? "Flagged outdated"
                                            : (sheet.currentPatch ?? "No patch listed")}
                                    </span>
                                </div>
                            </Link>
                        ))}
                    </div>
                )}
            </section>
        </div>
    );
}

function DirectorySkeleton() {
    return (
        <div 
            className="animate-plus space-y-12"
            aria-label="Loading spreadsheet directory"
        >
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <div className="h-24 rounded-xl bg-zinc-900" />
                <div className="h-24 rounded-xl bg-zinc-900" />
                <div className="h-24 rounded-xl bg-zinc-900" />
            </div>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                <div className="h-44 roudned-xl bg-zinc-900" />
                <div className="h-44 rounded-xl bg-zinc-900" />
                <div className="h-44 rounded-xl bg-zinc-900" />
            </div>
        </div>
    );
}

export default function HomePage () {
    return (
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-12">
            <section className="mb-14 max-w-2xl">
                <h1 className="text-4xl font-bold tracking-tight text-zinc-100 sm:text-5xl">
                    Gaming spreadsheets,{" "}
                    <span className="text-brand">actually organized.</span>
                </h1>
                <p className="mt-4 text-base leading-relaxed text-zinc-400">
                    Discover, preview, and share patch-verified trackers, calculators, and checklists without digging through buried Discord pins or dead links.
                </p>
                <div className="mt-6 flex flex-wrap gap-3">
                    <Link
                        href="/upload"
                        className="rounded-lg bg-brand px-4 py-2.5 text-sm font-semibold text-zinc-950 transition duration-150 hover:scale-[1.015] hover:bg-brand-hover motion-reduce:transition-none"
                    >
                        + Upload a Sheet
                    </Link>
                    <Link
                        href="/guides"
                        className="rounded-lg border border-zinc-700 bg-zinc-900 px-4 py-2.5 text-sm font-medium text-zinc-200 transition duration-150 hover:border-brand/60 hover:text-brand motion-reduce:transition-none"
                    >
                        Read the Guides
                    </Link>
                </div>
            </section>

            <Suspense fallback={<DirectorySkeleton />}>
                <DirectoryContent />
            </Suspense>
        </main>
    )
}