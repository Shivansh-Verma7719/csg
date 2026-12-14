import type { SheetRow } from "../models";

interface Worksheet {
  "!ref"?: string;
  "!cols"?: { wch: number }[];
}

interface Workbook {
  SheetNames: string[];
  Sheets: Record<string, Worksheet>;
}

declare const XLSX: {
  read(data: ArrayBuffer, options: { type: "array" }): Workbook;
  writeFile(workbook: Workbook, filename: string): void;
  utils: {
    book_new(): Workbook;
    book_append_sheet(workbook: Workbook, worksheet: Worksheet, name: string): void;
    aoa_to_sheet(rows: SheetRow[]): Worksheet;
    decode_range(range: string): { s: { r: number } };
    sheet_to_json(
      sheet: Worksheet,
      options: { header: 1; raw: boolean; defval?: string; blankrows?: boolean },
    ): SheetRow[];
  };
};

export = XLSX;
