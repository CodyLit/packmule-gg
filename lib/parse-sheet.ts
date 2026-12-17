import * as XLSX from "xlsx";

export function extractSheetTabs(buffer: Buffer): string[] {
    const workbook = XLSX.read(buffer, {
        type: "buffer",
        bookSheets: true,
    });

    if (!workbook.SheetNames || workbook.SheetNames.length === 0) {
        throw new Error("Spreadsheet contains no readable worksheet tabs.");
    }

    return workbook.SheetNames;
}