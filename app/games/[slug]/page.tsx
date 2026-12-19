import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { games, spreadsheets } from "@/db/schema";

type GamePageProps = {
    params: Promise<{ slug: string }>;
    searchParams: Promise<{
        q?: string | string[];
        tag?: string | string[];
    }>;
};

async function GameDirectory({ params, searchParams }: GamePageProps) {
    const { slug } = await params;
    const { q, tag } = await searchParams;

    const rawQ = Array.isArray(q) ? q[0] : q;
    const rawTag = Array.isArray(tag) ? tag[0] : tag;
    const queryText = (rawQ ?? "").trim();
    const query = queryText.toLowerCase();
    const activeTag = (rawTag ?? "").trim();

    const [game] = await db
        .select()
        .from(games)
        .where(eq(games.slug, slug));

    if (!game) notFound();

    const allSheets = await db
        .select()
        .from(spreadsheets)
        .where(eq(spreadsheets.gameId, game.id))
        .orderBy(desc(spreadsheets.createdAt));

    const allTags = Array.from(
        new Set(allSheets.flatMap((sheet) => sheet.tags))
    ).sort((a, b) => a.localeCompare(b));

    const filteredSheets = allSheets.filter((sheet) => {
        const matchesTag = !activeTag || sheet.tags.includes(activeTag);
        const matchesQuery = 
            !query ||
            sheet.title.toLowerCase().includes(query) ||
            (sheet.description?.toLowerCase().includes(query) ?? false) ||
            (sheet.currentPatch?.toLowerCase().includes(query));

        return matchesTag && matchesQuery;
    });

    function buildTagHref(nextTag?: string) {
        const sp = new URLSearchParams();
        if (queryText) sp.set("q", queryText);
        if(nextTag) sp.set("tag", nextTag);
        const qs = sp.toString();
        return qs ? `/games/${game.slug}?${qs}` : `/games/${game.slug}`;
    }

    return (
        <div className="space-y-8">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                <div>
                    <Link
                        href="/"
                        className="text-xs font-medium text-zinc-400 transition hover:text-brand"
                    >
                        &larr; All games
                    </Link>
                    <h1 className="mt-2 text-3xl font-bold tracking-tight text-zinc-100 sm:text-4xl">
                        {game.name}
                    </h1>
                    <p className="mt-1 text-sm text-zinc-400">
                        Showing {filteredSheets.length} of {allSheets.length}{" "}
                        {allSheets.length === 1 ? "spreadsheet" : "spreadsheets"}
                    </p>
                </div>

                <Link
                    href="/upload"
                    className="inline-flex w-fit items-center rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-zinc-950 transition diration-150 hover:scale-[1.015] hover:bg-brand-hover motion:transition-none"
                >
                    + Upload for {game.name}
                </Link>
            </div>

            <div className="space-y-4">
                <form
                    method="GET"
                    action={`/games/${game.slug}`}
                    className="flex gap-2"
                >
                    {activeTag && <input type="hidden" name="tag" value={activeTag} />}
                        <input
                            key={queryText}
                            type="search"
                            name="q"
                            defaultValue={queryText}
                            placeholder={`Search ${game.name} titles, patches, or tags...`}
                            className="w-full roudned-lg border border-zinc-700 bg=zinc-900 px-3.5 py-2 text-sm text-zinc-100 placeholder:text-zinc-500 outline-none transition duration-150 hover:border-brand/70 hover:ring-1 hover:ring-brand/30 focus:border-brand focus:ring-2 focus:ring-brand/40 motion-reduce:transition-none"
                        />

                        <button
                            type="submit"
                            className="shrink-0 rounded-lg border border-zinc-700 bg-zinc-900 px-4 py-2 text-sm font-medium text-zinc-200 transition duration-150 hover:border-brand/70 hover:text-brand"
                        >
                            Search
                        </button>
                        {(queryText || activeTag) && (
                            <Link
                                href={`/games/${game.slug}`}
                                className="shrink-0 rounded-lg border border-zinc-800 px-3 py-2 text-sm font-medium text-zinc-400 transition duration-150 hover:border-zinc-700 hover:text-zinc-200"
                            >
                                Clear
                            </Link>
                        )}
                </form>

                {allTags.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                        <Link
                            href={buildTagHref(undefined)}
                            className={`rounded-full border px-3 py-1 text-xs font-medium transition duration-150 ${
                                !activeTag
                                ? "border-brand bg-brand/10 text-brand"
                                : "border-zinc-800 bg-zinc-900 text-zinc-400 hover:border-brand/60 hover:text-zinc-200"
                            }`}
                        >
                            All tags
                        </Link>
                        {allTags.map((t) => (
                            <Link
                                key={t}
                                href={buildTagHref(t)}
                                className={`rounded-full border px-3 py-1 text-xs font-medium transition duration-150 ${
                                    activeTag === t
                                        ? "border-brand bg-brand/10 text-brand"
                                        : "border-zinc-800 bg-zinc-900 text-zinc-400 hover:border-brand/60 hover:text-zinc-200"
                                }`}
                            >
                                {t}
                            </Link>
                        ))}
                    </div>
                )}
            </div>

            {filteredSheets.length === 0 ? (
                <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-8 text-center">
                    <p className="text-sm text-zinc-400">
                        {allSheets.length === 0
                        ? `No spreadsheets uploaded for ${game.name} yet.`
                        : "No spreadsheets match your current search or tag filter."}
                    </p>
                    {allSheets.length === 0 ? (
                        <Link
                            href="/upload"
                            className="mt-3 inline-block text-sm font-medium text-brand hover:text-brand-hover hover:underline"
                        >
                            Be the first to share one &rarr;
                        </Link>
                    ) : (
                        <Link
                            href={`/games/${game.slug}`}
                            className="mt-3 inline-block text-sm font-medium text-brand hover:text-brand-hover hover:underline"
                        >
                            Reset filters
                        </Link>
                    )}
                </div>
            ) : (
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {filteredSheets.map((sheet) => (
                        <Link
                            key={sheet.id}
                            href={`/sheets/${sheet.slug}`}
                            className="group flex flex-col rounded-xl border border-zinc-800 gr-zinc-900/70 p-5 transition duration-150 hover:scale-[1.015] hover:border-brand/70 hover:bg-zinc-900 motion-reduce:transition-none"
                        >
                            <div className="flex-1">
                                <div className="flex items-center justify-between gap-2 text-xs">
                                    <span className="rounded border border-zinc-700 bg-zinc-950 px-2 py-0.5 text-zinc-300">
                                        {sheet.sourceType === "google_sheets"
                                        ? "Google Sheets"
                                        : "File"}
                                    </span>
                                    <span
                                        className={
                                            sheet.isFlaggedOutdated
                                                ? "font-medium text-amber-300"
                                                : "text-zinc-400"
                                        }
                                    >
                                        {sheet.isFlaggedOutdated
                                            ? "Flagged outdated"
                                            : (sheet.currentPatch ?? "No patch listed")}
                                    </span>
                                </div>

                                <h2 className="mt-3 text-base font-semibold leading-snug text-sinc-100 transition group-hover:text-brand">
                                    {sheet.title}
                                </h2>

                                {sheet.description && (
                                    <p className="mt-2 line-clamp-2 text-sm text-zinc-400">
                                        {sheet.description}
                                    </p>
                                )}

                                {sheet.tags.length > 0 && (
                                    <div className="mt-3 flex flex-wrap gap-1.5">
                                        {sheet.tags.slice(0, 4).map((t) => (
                                            <span
                                                key={t}
                                                className="rounded-md bg-sinc-800 px-2 py-0.5 text-xs text-zinc-300"
                                            >
                                                {t}
                                            </span>
                                        ))}
                                    </div>
                                )}
                            </div>

                            <div className="mt-4 flex items-center justify-between gap-2 border-t border-zinc-800/80 pt-3 text-xs text-zinc-400">
                                <span>
                                    {sheet.downloadCount}{" "}
                                    {sheet.downloadCount === 1 ? "download" : "downloads"}
                                </span>
                                <span className="font-medium text-zonc-500 transition group-hover:text-brand">
                                    View sheet &rarr;
                                </span>
                            </div>
                        </Link>
                    ))}
                </div>
            )}
        </div>
    );
}

function GameDirectorySkeleton() {
    return (
        <div
            className="animate-pulse space-y-8"
            aria-label="Loading game directory"
        >
            <div className="space-y-3">
                <div className="h-4 w-24 rounded bg-zinc-900" />
                <div className="h-9 w-56 rounded bg-zinc-900" />
                <div className="h-4 w-44 rounded bg-zinc-900" />
            </div>
            <div className="h-10 rounded-lg bg-zinc-900" />
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                <div className="h-44 rounded-xl bg-zinc-900" />
                <div className="h-44 rounded-xl bg-zinc-900" />
                <div className="h-44 rounded-xl bg-zinc-900" />
            </div>
        </div>
    );
}

export default function GamePage({ params, searchParams }: GamePageProps) {
    return (
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-12">
            <Suspense fallback={<GameDirectorySkeleton />}>
                <GameDirectory params={params} searchParams={searchParams} />
            </Suspense>
        </main>
    );
}