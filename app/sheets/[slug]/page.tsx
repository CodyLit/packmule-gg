import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { games, spreadsheets, sheetVersions } from "@/db/schema";

type SheetPageProps = {
    params: Promise<{ slug: string }>;
};

function formatFileSize(bytes: number | null): string | null {
    if (!bytes || bytes <= 0) return null;
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function formatDate(date: Date): string {
    return date.toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
    });
}

async function SheetDetail({ params }: SheetPageProps) {
    const{ slug } = await params;

    const [sheet] = await db
        .select({
            id: spreadsheets.id,
            title: spreadsheets.title,
            slug: spreadsheets.slug,
            description: spreadsheets.description,
            sourceType: spreadsheets.sourceType,
            externalUrl: spreadsheets.externalUrl,
            storagePath: spreadsheets.storagePath,
            currentPatch: spreadsheets.currentPatch,
            tags: spreadsheets.tags,
            downloadCount: spreadsheets.downloadCount,
            isFlaggedOutdated: spreadsheets.isFlaggedOutdated,
            createdAt: spreadsheets.createdAt,
            updatedAt: spreadsheets.updatedAt,
            gameName: games.name,
            gameSlug: games.slug,
        })
        .from(spreadsheets)
        .innerJoin(games, eq(spreadsheets.gameId, games.id))
        .where(eq(spreadsheets.slug, slug));

    if (!sheet) notFound();

    const versions = await db
        .select()
        .from(sheetVersions)
        .where(eq(sheetVersions.spreadsheetId, sheet.id))
        .orderBy(desc(sheetVersions.createdAt));

    const latestVersion = versions[0] ?? null;
    const isGoogleSheet = sheet.sourceType === "google_sheets";
    const fileSize = formatFileSize(latestVersion?.fileSizeBytes ?? null); 
    const safeGoogleUrl = sheet.externalUrl?.startsWith(
        "https://docs.google.com/spreadsheets/"
    )
        ? sheet.externalUrl
        : null;

    return (
        <div className="space-y-8">
            <nav className="flex flex-wrap items-center gap-2 text-xs text-zinc-400">
                <Link href="/" className="transition hover:text-brand">
                    All games
                </Link>
                <span className="text-zinc-600">/</span>
                <Link
                    href={`/games/${sheet.gameSlug}`}
                    className="transition hover:text-brand"
                >
                    {sheet.gameName}
                </Link>
                <span className="text-zinc-600">/</span>
                <span className="truncate text-zinc-200">{sheet.title}</span>
            </nav>

            {sheet.isFlaggedOutdated && (
                <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-sm text-amber-200">
                    This spreadsheet has been flagged as potentially outdated. Double-check the formulas and data before relying on it.
                </div>
            )}

            <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
                <div className="space-y-8 lg:col-span-2">
                    <div className="space-y-4">
                        <div className="flex flex-wrap items-center gap-2 text-xs">
                            <Link
                                href={`/games/${sheet.gameSlug}`}
                                className="rounded-full border border-brand/40 bg-brand/10 px-2.5 py-0.5 font-medium text-brand transition hover:border-brand"
                            >
                                {sheet.gameName}
                            </Link>
                            <span className="rounded-full border border-zinc-700 bg-zinc-900 px-2.5 py-0.5 text-zinc-300">
                                {isGoogleSheet ? "Google Sheets" : "Uploaded File"}
                            </span>
                            <span
                                className={`rounded-full border px-2.5 py-0.5 ${
                                    sheet.isFlaggedOutdated
                                    ? "border-amber-500/40 bg-amber-500/10 text-amber-300"
                                    : "border-zinc-700 bg-zinc-900 text-zinc-300"
                                }`}
                            >
                                {sheet.currentPatch ?? "No patch listed"}
                            </span>
                        </div>

                        <h1 className="text-3xl font-bold tracking-tight text-zinc-100 sm:text-4xl">
                            {sheet.title}
                        </h1>

                        {sheet.description ? (
                            <p className="text-base leading-relaxed text-zinc-300">
                                {sheet.description}
                            </p>
                        ) : (
                            <p className="text-sm italic text-zinc-500">
                                No description provided.
                            </p>
                        )}

                        {sheet.tags.length > 0 && (
                            <div className="flex flex-wrap gap-2 pt-1">
                                {sheet.tags.map((tag) => (
                                    <Link
                                        key={tag}
                                        href={`/games/${sheet.gameSlug}?tag=${encodeURIComponent(tag)}`}
                                        className="rounded-md bg-zinc-800/90 px-2.5 py-1 text-xs text-zinc-300 transition hover:bg-zinc-800 hover:text-brand"
                                    >
                                        {tag}
                                    </Link>
                                ))}
                            </div>
                        )}
                    </div>

                    <section className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-5">
                        <h2 className="text-lg font-semibold text-zinc-100">
                            Included Worksheet Tabs
                        </h2>
                        {latestVersion && latestVersion.sheetTabs.length > 0 ? (
                            <div className="mt-4 flex flex-wrap gap-2">
                                {latestVersion.sheetTabs.map((tab) => (
                                    <span
                                        key={tab}
                                        className="rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-1.5 font-mono text-xs text-zinc-200"
                                    >
                                        {tab}
                                    </span>
                                ))}
                            </div>
                        ) : (
                            <p className="mt-2 text-sm text-zinc-400">
                                {isGoogleSheet
                                    ? "Automatic tab extraction isn't available for external Google Sheets links yet. Preview the original sheet on the right to inspect its tabs."
                                    : "No worksheet tab names were captured for this upload."}
                            </p>
                        )}
                    </section>

                    <section className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-5">
                        <h2 className="text-lg font-semibold text-zinc-100">
                            Version History
                        </h2>
                        {versions.length === 0 ? (
                            <p className="mt-2 text-sm text-zinc-400">
                                No version notes recorded yet.
                            </p>
                        ) : (
                            <ul className="mt-4 divide-y divide-zinc-800">
                                {versions.map((version, index) => {
                                    const versionSize = formatFileSize(version.fileSizeBytes);
                                    return (
                                        <li key={version.id} className="py-3 first:pt-0 last:pb-0">
                                            <div className="flex flex-wrap items-center justify-between gap-2">
                                                <div className="flex items-center gap-2">
                                                    <span className="font-mono text-sm font-semibold text-zinc-100">
                                                        {version.versionLabel}
                                                    </span>
                                                    {index === 0 && (
                                                        <span className="rounded-full border border-brand/40 bg-brand/10 px-2 py-0.5 text-[11px] font-medium text-brand">
                                                            Latest
                                                        </span>
                                                    )}
                                                </div>
                                                <span className="text-xs text-zinc-400">
                                                    {formatDate(version.createdAt)}
                                                    {versionSize ? ` · ${versionSize}` : ""}
                                                </span>
                                            </div>
                                            {version.changelog && (
                                                <p className="mt-1.5 text-sm text-zinc-400">
                                                    {version.changelog}
                                                </p>
                                            )}
                                        </li>
                                    );
                                })}
                            </ul>
                        )}
                    </section>
                </div>

                <aside className="lg:col-span-1">
                    <div className="sticky top-24 space-y-5 rounded-xl border border-zinc-800 bg-zinc-900/70 p-5">
                        <div className="space-y-3">
                            <a
                                href={`/sheets/${sheet.slug}/download`}
                                target={isGoogleSheet ? "_blank" : undefined}
                                rel={isGoogleSheet ? "noopener noreferrer" : undefined}
                                className="flex w-full items-center justify-center rounded-lg bg-brand px-4 py-2.5 text-sm font-semibold text-zinc-950 transition duration-150 hover:scale-[1.015] hover:bg-brand-hover motion-reduce:transition-none"
                            >
                                {isGoogleSheet ? "Make a Copy (Google Sheets)" : "Download File"}
                            </a>

                            {isGoogleSheet && safeGoogleUrl && (
                                <a
                                    href={safeGoogleUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="flex w-full items-center justify-center rounded-lg border border-zinc-700 bg-zinc-950 px-4 py-2 text-sm font-medium text-zinc-200 transition duration-150 hover:border-brand/60 hover:text-brand"
                                >
                                    View Original Sheet
                                </a>
                            )}

                            <p className="text-center text-xs text-zinc-400">
                                First time using a sheet?{" "}
                                <Link
                                    href={
                                        isGoogleSheet
                                            ? "/guides#make-a-copy"
                                            : "/guides#open-xlsx"
                                    }
                                    className="text-brand hover:text-brand-hover hover:underline"
                                >
                                    Quick Guide
                                </Link>
                            </p>
                        </div>

                        <dl className="divide-y divide-zinc-800 border-t border-zinc-800 pt-2 text-sm">
                            <div className="flex items-center justify-between py-2.5">
                                <dt className="text-zinc-400">
                                    {isGoogleSheet ? "Copies" : "Downloads"}
                                </dt>
                                <dd className="font-semibold text-zinc-100">
                                    {sheet.downloadCount}
                                </dd>
                            </div>
                            <div className="flex items-center justify-between py-2.5">
                                <dt className="text-zinc-400">Version</dt>
                                <dd className="font-mono text-zinc-100">
                                    {latestVersion?.versionLabel ?? "-"}
                                </dd>
                            </div>
                            <div className="flex items-center justify-between py-2.5">
                                <dt className="text-zinc-400">Game Patch</dt>
                                <dd className="text-zinc-100">
                                    {sheet.currentPatch ?? "Not Listed"}
                                </dd>
                            </div>
                            {fileSize && (
                                <div className="flex items-center justify-between py-2.5">
                                    <dt className="text-zinc-400">File Size</dt>
                                    <dd className="text-zinc-100">{fileSize}</dd>
                                </div>
                            )}
                            <div className="flex items-center justify-between py-2.5">
                                <dt className="text-zinc-400">Updated</dt>
                                <dd className="text-zinc-100">{formatDate(sheet.updatedAt)}</dd>
                            </div>
                        </dl>
                    </div>
                </aside>
            </div>
        </div>
    );
}

function SheetDetailSkeleton() {
    return (
        <div
            className="animate-pulse space-y-8"
            aria-label="Loading spreadsheet details"
        >
            <div className="h-4 w-56 rounded bg-zinc-900" />
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
                <div className="space-y-6 lg:col-span-2">
                    <div className="h-10 w-3/4 rounded bg-zinc-900" />
                    <div className="h-20 rounded-xl bg-zinc-900" />
                    <div className="h-32 rounded-xl bg-zinc-900" />
                </div>
                <div className="h-72 rounded-xl bg-zinc-900" />
            </div>
        </div>
    );
}

export default function SheetPage({ params }: SheetPageProps) {
    return (
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-12">
            <Suspense fallback={<SheetDetailSkeleton />}>
                <SheetDetail params={params} />
            </Suspense>
        </main>
    );
}