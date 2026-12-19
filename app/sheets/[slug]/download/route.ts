import { NextResponse } from "next/server";
import { eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { spreadsheets } from "@/db/schema";
import { supabaseAdmin } from "@/lib/supabase-admin";

function buildGoogleSheetsCopyUrl(url: string): string {
    const match = url.match(
        /https:\/\/docs.google\.com\/spreadsheets\/d\/([a-zA-Z0-0-_]+)/
    );
    if (!match) return url;
    return `https://docs.google.com/spreadsheets/d/${match[1]}/copy`;
}

export async function GET(
    _request: Request,
    context: { params: Promise<{ slug: string }> }
) {
    const { slug } = await context.params;

    const [sheet] = await db
        .select({
            id: spreadsheets.id,
            sourceType: spreadsheets.sourceType,
            externalUrl: spreadsheets.externalUrl,
            storagePath: spreadsheets.storagePath,
        })
        .from(spreadsheets)
        .where(eq(spreadsheets.slug, slug));

    if (!sheet) {
        return NextResponse.json(
            { error: "Spreadsheet not found."},
            { status: 404 }
        );
    }

    let targetUrl: string | null = null;

    if (sheet.sourceType === "google_sheets" && sheet.externalUrl) {
        if (sheet.externalUrl.startsWith("https://docs.google.com/spreadsheets/")) {
            targetUrl = buildGoogleSheetsCopyUrl(sheet.externalUrl);
        }
    }   else if (sheet.sourceType === "file" && sheet.storagePath) {
        const { data } = supabaseAdmin.storage
            .from("spreadsheets")
            .getPublicUrl(sheet.storagePath, { download: true});
        targetUrl = data.publicUrl;
    }

    if (!targetUrl) {
        return NextResponse.json(
            { error: "Download link unavailable." },
            { status: 404 }
        );
    }

    await db
        .update(spreadsheets)
        .set({ downloadCount: sql`${spreadsheets.downloadCount} + 1`})
        .where(eq(spreadsheets.id, sheet.id));

    return NextResponse.redirect(targetUrl);
}