import { Suspense } from "react";
import { asc } from "drizzle-orm";
import { db } from "@/db";
import { games } from "@/db/schema";
import { UploadForm } from "./upload-form";

async function UploadFormWithGames() {
    const allGames = await db
        .select({
            id: games.id,
            name: games.name,
        })
        .from(games)
        .orderBy(asc(games.name));

        return <UploadForm games={allGames} />;
}

export default function UploadPage() {
    return (
        <div className="min-h-screen bg-zinc-950 text-zinc-100">
            <main className="mx-auto max-w-2xl px-4 py-12">
                <div className="mb-8">
                    <h1 className="text-2xl font-bold tracking-tight">
                        Publish a Spreadsheet
                    </h1>
                    <p className="mt-1 text-sm text-zinc-400">
                        Upload an .xlsx/.csv workbook or share a public Google Sheets link.
                    </p>
                </div>

                <Suspense
                    fallback={
                        <div 
                            className="animate-pulse space-y-5"
                            aria-label="Loading upload form"
                        >
                            <div className="h-10 rounded-lg bg-zinc-900" />
                            <div className="grid grid-cols-2 gap-2">
                                <div className="h-9 rounded-lg bg-zinc-900" />
                                <div className="h-9 rounded-lg bg-zinc-900" />
                            </div>
                            <div className="h-12 rounded-lg bg-zinc-900" />
                            <div className="h-10 rounded-lg bg-zinc-900" />
                            <div className="h-10 rounded-lg bg-zinc-800" />
                        </div>  
                    }
                >
                    <UploadFormWithGames />
                </Suspense>
            </main>
        </div>
    );
}