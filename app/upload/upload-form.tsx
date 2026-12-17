"use client";

import { useActionState, useState } from "react";
import { uploadSpreadsheet, type UploadState } from "@/app/actions/upload-sheet";

type GameOption = {
    id: number;
    name: string;
};

const initialState: UploadState = {};

export function UploadForm({ games }: { games: GameOption[] }) {
    const [sourceType, setSourceType] = useState<"file" | "google_sheets">("file");
    const [state, formAction, isPending] = useActionState(
        uploadSpreadsheet,
        initialState
    );

    return (
        <form action={formAction} className="space-y-5">
            <input type="hidden" name="sourceType" value={sourceType} />

            <div>
                <label htmlFor="gameId" className="block text-sm font-medium mb-1">
                    Game *
                </label>
                <select
                    id="gameId"
                    name="gameId"
                    required
                    defaultValue=""
                    className="w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm"
                >
                    <option value="" disabled>
                        Select a game...
                    </option>
                    {games.map((game) => (
                        <option key={game.id} value={game.id}>
                            {game.name}
                        </option>
                    ))}
                </select>
            </div>

            <div>
                <span className="block text-sm font-medium mb-2">Source Type *</span>
                <div className="grid grid-cols-2 gap-2">
                    <button
                        type="button"
                        onClick={() => setSourceType("file")}
                        className={`rounded-lg border px-3 py-2 text-sm font-medium transition ${
                            sourceType === "file"
                                ? "border-emerald-500 bg-emerald-500/10 text-emerald-300"
                                : "border-zinc-700 bg-zinc-900 text-zinc-400"
                        }`}
                    >
                        Upload File (.xlsx / .csv)
                    </button>
                    <button
                        type="button"
                        onClick={() => setSourceType("google_sheets")}
                        className={`rounded-lg border px=3 py=2 text=sm font=medium transition ${
                            sourceType === "google_sheets"
                                ? "border-emerald-500 bg-emerald-500/10 text-emerald-300"
                                : "border-zinc-700 bg-zinc-900 text-zinc-400"
                        }`}
                    >
                        Google Sheets Link
                    </button>
                </div>
            </div>

            {sourceType === "file" ? (
                <div>
                    <label htmlFor="file" className="block text-sm font-medium mb-1">
                        Spreadsheet File (.xlsx, .xls, .csv - max 10 MB) *
                    </label>
                    <input
                        id="file"
                        name="file"
                        type="file"
                        accept=".xlsx,.xls,.csv"
                        required
                        className="w-full cursor-pointer rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-zinc-300 transition hover:border-emerald-500/60 file:mr-3 file:cursor-pointer file:rounded-md file:border-0 file:bg-zinc-800 file:px-3 file:py-1.5 file:text-xs file:font-medium file:text-zinc-200 hover:file:bg-zinc-700"
                    />
                </div>
            ) : (
                <div>
                    <label htmlFor="externalUrl" className="block text-sm font-medium mb-1">
                        Public Google Sheets URL *
                    </label>
                    <input 
                        id="externalUrl"
                        name="externalUrl"
                        type="url"
                        placeholder="https://docs.google.com/spreadsheets/d/..."
                        required
                        className="w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm"
                    />
                </div>
            )}     

                <div>
                    <label htmlFor="title" className="block text-sm font-medium mb-1">
                        Sheet Title *
                    </label>
                    <input
                        id="title"
                        name="title"
                        type="text"
                        placeholder="e.g., Pokémon HOME Living Dex Tracker"
                        required
                        className="w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm"
                    />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                        <label htmlFor="currentPatch" className="block text-sm font-medium mb-1">
                            Game Patch / Regulation
                        </label>
                        <input
                            id="currentPatch"
                            name="currentPatch"
                            type="text"
                            placeholder="e.g., HOME 3.2.2 / Reg H"
                            className="w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm"
                        />
                    </div>
                    <div>
                        <label htmlFor="versionLabel" className="block text-sm font-medium mb-1">
                            Sheet Version
                        </label>
                        <input
                            id="versionLabel"
                            name="versionLabel"
                            type="text"
                            defaultValue="v1.0"
                            className="w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm"
                        />
                    </div>
                </div>

                    <div>
                        <label htmlFor="tags" className="block text-sm font-medium mb-1">
                            Tags (comma-separated)
                        </label>
                        <input
                            id="tags"
                            name="tags"
                            type="text"
                            placeholder="living-dex, checklist, shiny-hunting"
                            className="w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm"
                        />
                    </div>

                    <div>
                        <label htmlFor="description" className="block text-sm font-medium mb-1">
                            Description
                        </label>
                        <textarea
                            id="description"
                            name="description"
                            rows={3}
                            placeholder="What does this sheet track or calculate?"
                            className="w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm"
                            />
                    </div>

                    <div>
                        <label htmlFor="changelog" className="block text-sm font-medium mb-1">
                            Version Notes
                        </label>
                        <input
                            id="changelog"
                            name="changelog"
                            type="text"
                            defaultValue="Initial upload"
                            className="w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm"
                        />
                    </div>

                    {state.error && (
                        <p className="rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-2 text-sm text-red-300">
                            {state.error}
                        </p>
                    )}

                    {state.success && (
                        <p className="rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-3 py-2 text-sm text-emerald-300">
                            Spreadsheet uploaded and saved!
                        </p>
                    )}

                    <button
                        type="submit"
                        disabled={isPending}
                        className="w-full rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-500 disabled:opacity-50"
                    >
                        {isPending ? "Uploading & Inspecting Tabs..." : "Publish Spreadsheet"}
                    </button>
        </form>
    );
}