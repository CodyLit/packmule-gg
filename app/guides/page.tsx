import Link from "next/link";

export default function GuidesPage() {
    return (
        <main className="mx-auto w-full max-w-4xl flex-1 space-y-12 px-4 py-12">
            <header className="space-y-2 border-b border-zinc-800 pb-6">
                <Link href="/" className="text-xs text-zinc-400 hover:text-brand">
                    &larr; Back to browse
                </Link>
                <h1 className="text-3xl font-bold text-zinc-100">Guides &amp; FAQ</h1>
                <p className="text-sm text-zinc-400">
                    Tips for using downloaded gaming spreadsheets and shaing your own.
                </p>
                <nav className="flex flex-wrap gap-4 pt-2 text-sm">
                    <a href="#make-a-copy" className="text-brand hover:underline">
                        Make a Copy
                    </a>
                    <a href="#open-xlsx" className="text-brand hover:underline">
                        Open .xlsx
                    </a>
                    <a href="#patches" className="text-brand hover:underline">
                        Patches &amp; Safety
                    </a>
                    <a href="#submitting" className="text-brand hover:underline">
                        Submitting a Spreadsheet
                    </a>
                </nav>
            </header>

            <section className="space-y-8">
                <h2 className="text-2xl font-semibold text-zinc-100">
                    Using Spreadsheets (Player FAQ)
                </h2>

                <article
                    id="make-a-copy"
                    className="scroll-mt-24 space-y-2 rounded-lg border border-zinc-800 p-5"
                >
                    <h3 className="text-lg font-semibold text-zinc-100">
                        How do I edit a Google Sheet without requesting access?
                    </h3>
                    <p className="text-sm text-zinc-300">
                        Sheets shared here are view-only so noone breaks the master copy.
                        Use the{" "}
                        <strong className="text-zinc-100">
                            Make a Copy (Google Sheets)
                        </strong>{" "}
                        button on any listing page to save an editable version of your own.
                    </p>
                    <ol className="list-inside lise-decimal space-y-1 text-sm text-zinc-400">
                        <li>If you previewed the original sheet, open it in Google Sheets.</li>
                        <li>
                            Click <strong className="text-zinc-200">File</strong>, then select{" "}
                            <strong className="text-zinc-200">Make a copy</strong>,
                        </li>
                        <li>Rename it and save it to your Google Drive to start editing.</li>
                    </ol>
                </article>

                <article
                    id="open-xlsx"
                    className="scroll-mt-24 space-y-2 rounded-lg border border-zinc-800 p-5"
                >
                    <h3 className="text-lg font-semibold text-zinc-100">
                        How do I open .xlsx or .csv files without Microsoft Excel?
                    </h3>
                    <p className="text-sm text-zinc-300">
                        You do not need a paid license to use downloaded files:
                    </p>
                    <ul className="list-inside list-disc space-y-1 text-sm text-zinc-400">
                        <li>
                            <strong className="text-zinc-200">Google Sheets:</strong> Upload
                            the file to Google Drive and open it directly in your browser or on your mobile device.
                        </li>
                        <li>
                            <strong className="text-zinc-200">Excel for the Web:</strong> Free
                            with a Microsoft account.
                        </li>
                    </ul>
                </article>

                <article
                    id="patches"
                    className="scroll-mt-24 space-y-2 rounded-lg border border-zinc-800 p-5"
                >
                    <h3 className="text-lg font-semibold text-zinc-100">
                        Patches, formula cells, and outdated sheets
                    </h3>
                    <ul className="list-inside list-disc space-y-1 text-sm text-zinc-400">
                        <li>
                            <strong className="text-zinc-200">Patch / Ruleset badge:</strong>{" "}
                            Shows which version or edition of the game the sheets targets.
                        </li>
                        <li>
                            <strong className="text-zinc-200">Protect formula cells:</strong>{" "}
                            Only type in input or checkbox cells. If you accidentally overwrite
                            a formula, just press Undo (Ctrl + Z / Cmd + Z).
                        </li>
                        <li>
                            <strong className="text-zinc-200">Outdated warnings:</strong>{" "}
                            You may want to double-check some formulas if a listing displays an Outdated banner.
                        </li>
                    </ul>
                </article>
            </section>

            <section id="submitting" className="scroll-mt-24 space-y-6">
                <h2 className="text-2xl font-semibold text-zinc-100">
                    Submitting a Spreadsheet
                </h2>

                <div className="space-y-2 rounded-lg border border-zinc-800 p-5">
                    <h3 className="text-lg font-semibold text-zinc-100">
                        Before you submit
                    </h3>
                    <ul className="list-inside list-disc space-y-1 text-sm tex-zinc-400">
                        <li>
                            Set Google Sheets sharing to{" "}
                            <strong className="text=zinc-200">
                                Anyone with the link can view
                            </strong>{" "}
                            so players can copy it cleanly.
                        </li>
                        <li>
                            Give worksheet tabs clear names (for example:{" "}
                            <em>Start Here</em>, <em>Tracker</em>, <em>Data</em>) so uploaded tab previews remain easy to scan.
                        </li>
                        <li>
                            Fill in the Patch / Edition field so players know immediately if your sheet matches their desired patch / edition.
                        </li>
                    </ul>
                    <p className="pt-2 text-sm">
                        Ready to share?{" "}
                        <Link href="/upload" className="text-brand hover:underline">
                                Upload a spreadsheet
                        </Link>
                    </p>
                </div>
            </section>
        </main>
    );
}