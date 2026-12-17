"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/db";
import { spreadsheets, sheetVersions } from "@/db/schema";
import { supabaseAdmin } from "@/lib/supabase-admin";
import { extractSheetTabs } from "@/lib/parse-sheet";

export type UploadState = {
    error?: string;
    success?: boolean;
};

function createSlug(title: string): string {
    const base = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
const suffix = Math.random().toString(36).substring(2, 7);
return `${base || "sheet"}-${suffix}`;
}

export async function uploadSpreadsheet(
    _prevState: UploadState,
    formData: FormData
): Promise<UploadState> {
    const gameId = Number(formData.get("gameId"));
    const title = String(formData.get("title") ?? "").trim();
    const description = String(formData.get("description") ?? "").trim() || null;
    const currentPatch = String(formData.get("currentPatch") ?? "").trim() || null;
    const versionLabel = String(formData.get("versionLabel") ?? "").trim() || "v1.0";
    const changelog = String(formData.get("changelog") ?? "").trim() || "Initial upload";
    const sourceType = String(formData.get("sourceType") ?? "file");
    const rawTags = String(formData.get("tags") ?? "");

    if (!gameId || Number.isNaN(gameId)) {
        return { error: "Please select a game." };
    }
    if (!title) {
        return { error: "Please enter a title for this spreadsheet." };
    }

    const tags = rawTags
        .split(",")
        .map((tag) => tag.trim())
        .filter(Boolean);

        let storagePath: string | null = null;
        let externalUrl: string | null = null;
        let fileSizeBytes: number | null = null;
        let sheetTabs: string[] = [];

        if (sourceType === "file") {
            const file = formData.get("file") as File | null;
            if (!file || file.size === 0) {
                return { error: "Please select an .xlsx, .xls, or .csv file to upload."};
            }
            if (file.size > 10 * 1024 * 1024) {
                return { error: "File size must be 10 MB or smaller." };
            }

            const buffer = Buffer.from(await file.arrayBuffer());

            try {
                sheetTabs = extractSheetTabs(buffer);
            }   catch {
                return { error: "Could not read worksheet tabs. Make sure the file is a valid spreadsheet."};
            }

            const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "-");
            storagePath = `${gameId}/${Date.now()}-${safeName}`;
            fileSizeBytes = file.size;

            const { error: uploadError } = await supabaseAdmin.storage
                .from("spreadsheets")
                .upload(storagePath, buffer, {
                    contentType: file.type || "application/octet-stream",
                    upsert: false,
                });

            if (uploadError) {
                return { error: "Storage upload failed. Confirm the 'spreadsheets' bucket exists." };
            }
        }   else if (sourceType === "google_sheets") {
            externalUrl = String(formData.get("externalUrl") ?? "").trim();
            if (!externalUrl.startsWith("https://docs.google.com/spreadsheets/")) {
                return { error: "Please enter a valid Google Sheets URL (https://docs.google.com/spreadsheets/...)." };
            }
        }   else {
            return { error: "Invalid submission source type." };
        }

        try {
            await db.transaction(async (tx) => {
                const [created] = await tx
                .insert(spreadsheets)
                .values({
                    gameId,
                    title,
                    slug: createSlug(title),
                    description,
                    sourceType,
                    externalUrl,
                    storagePath,
                    currentPatch,
                    tags,
                })
                .returning({ id: spreadsheets.id });

            await tx.insert(sheetVersions).values({
                spreadsheetId: created.id,
                versionLabel,
                changelog,
                storagePath,
                fileSizeBytes,
                sheetTabs,
            });
        });
    } catch {
        if (storagePath) {
            await supabaseAdmin.storage.from("spreadsheets").remove([storagePath]);
        }
        return { error: "Database save failed. Please try again." };
    }

    revalidatePath("/");
    return { success: true };
}