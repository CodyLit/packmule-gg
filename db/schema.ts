import {
    pgTable,
    serial,
    text,
    integer,
    boolean,
    timestamp,
    jsonb,
} from "drizzle-orm/pg-core";

export const games = pgTable("games", {
    id: serial("id").primaryKey(),
    name: text("name").notNull(),
    slug: text("slug").notNull().unique(),
    coverUrl: text("cover_url"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const spreadsheets = pgTable("spreadsheets", {
    id: serial("id").primaryKey(),
    gameId: integer("game_id")
        .notNull()
        .references(() => games.id, { onDelete: "cascade" }),
    title: text("title").notNull(),
    slug: text("slug").notNull().unique(),
    description: text("description"),
    sourceType: text("source_type").notNull(),
    externalUrl: text("external_url"),
    storagePath: text("storage_path"),
    currentPatch: text("current_patch"),
    tags: jsonb("tags").$type<string[]>().default([]).notNull(),
    downloadCount: integer("download_count").default(0).notNull(),
    isFlaggedOutdated: boolean("is_flagged_outdated").default(false).notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const sheetVersions = pgTable("sheet_versions", {
    id: serial("id").primaryKey(),
    spreadsheetId: integer("spreadsheet_id")
        .notNull()
        .references(() => spreadsheets.id, { onDelete: "cascade" }),
    versionLabel: text("version_label").notNull(),
    changelog: text("changelog"),
    storagePath: text("storage_path"),
    fileSizeBytes: integer("file_size_bytes"),
    sheetTabs: jsonb("sheet_tabs").$type<string[]>().default([]).notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
});