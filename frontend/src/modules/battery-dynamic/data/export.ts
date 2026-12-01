import ExcelJS from 'exceljs';

type Cell = string | number | undefined;

export interface ExportSheet {
  name: string;
  headers: string[];
  rows: Cell[][];
}

export async function makeBatteryExport(sheets: ExportSheet[]): Promise<Blob> {
  const workbook = new ExcelJS.Workbook();
  for (const { name, headers, rows } of sheets) {
    const sheet = workbook.addWorksheet(name, { views: [{ state: 'frozen', ySplit: 1 }] });
    sheet.columns = headers.map((header) => ({ header, width: Math.max(24, header.length + 4) }));
    sheet.getRow(1).font = { bold: true };
    sheet.addRows(rows);
  }
  return new Blob([await workbook.xlsx.writeBuffer() as BlobPart], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });
}
