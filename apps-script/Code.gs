const SHEET_NAME = "Summary 20 Dec 2026";

function doGet(e) {
  const format = (e && e.parameter && e.parameter.format) || "";
  if (format === "json") {
    const payload = getDashboardData();
    return ContentService
      .createTextOutput(JSON.stringify(payload))
      .setMimeType(ContentService.MimeType.JSON);
  }

  return HtmlService.createHtmlOutputFromFile("Index")
    .setTitle("Lokasi OB LM Staging")
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

function getDashboardData() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) {
    throw new Error("Sheet '" + SHEET_NAME + "' tidak ditemukan.");
  }

  const lastRow = sheet.getLastRow();
  if (lastRow < 2) {
    return {
      updatedAt: Utilities.formatDate(new Date(), Session.getScriptTimeZone(), "dd/MM/yyyy HH:mm:ss"),
      sourceLabel: SHEET_NAME,
      rows: []
    };
  }

  const values = sheet.getRange(2, 1, lastRow - 1, 8).getValues();
  const rows = [];

  for (let i = 0; i < values.length; i++) {
    const r = values[i];
    const sortCode = String(r[0] || "").trim();
    const namaHub = String(r[1] || "").trim();
    const station = String(r[2] || "").trim();
    const stagingTrip = String(r[3] || "").trim();
    const dock = String(r[4] || "").trim();
    const secondary = String(r[5] || "").trim();
    const catatan = String(r[6] || "").trim();
    const obsStaging = String(r[7] || "").trim();

    if (!sortCode && !namaHub && !obsStaging) continue;

    const qrUrl = obsStaging
      ? "https://api.qrserver.com/v1/create-qr-code/?size=260x260&margin=10&data=" +
        encodeURIComponent(obsStaging)
      : "";

    rows.push({
      sortCode,
      namaHub,
      station,
      stagingTrip,
      dock,
      secondary,
      catatan,
      obsStaging,
      qrUrl
    });
  }

  return {
    updatedAt: Utilities.formatDate(new Date(), Session.getScriptTimeZone(), "dd/MM/yyyy HH:mm:ss"),
    sourceLabel: SHEET_NAME,
    rows
  };
}

function buatQRCodeObsStaging() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) return;
  const lastRow = sheet.getLastRow();
  if (lastRow < 3) return;

  const startRow = 3;
  const numRows = lastRow - startRow + 1;
  const obsValues = sheet.getRange(startRow, 8, numRows, 1).getValues();

  const formulas = obsValues.map((row, index) => {
    const rowNum = startRow + index;
    const cellValue = row[0].toString().trim();
    if (cellValue !== "") {
      return [`=IMAGE("https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=" & ENCODEURL(H${rowNum}))`];
    }
    return [""];
  });

  sheet.getRange("I2").setValue("QR Code");
  sheet.getRange(startRow, 9, numRows, 1).setFormulas(formulas);
  sheet.setColumnWidth(9, 100);
  sheet.setRowHeights(startRow, numRows, 100);
}
