/**
 * קוד ל-Google Apps Script — שומר תוצאות משחק לגיליון Google Sheets
 * ומחזיר את טבלת השיאים.
 *
 * הוראות התקנה (פעם אחת):
 * 1. היכנסי ל-https://sheets.google.com וצרי גיליון חדש בשם "Snake".
 * 2. בתפריט: Extensions  ->  Apps Script.
 * 3. מחקי את כל מה שכתוב שם, והדביקי את כל הקוד הזה.
 * 4. לחצי על Deploy  ->  New deployment.
 * 5. ליד "Select type" בחרי גלגל שיניים  ->  Web app.
 * 6. תחת "Who has access" בחרי: Anyone.
 * 7. לחצי Deploy, אשרי הרשאות (Authorize access -> בחרי חשבון -> Advanced -> Allow).
 * 8. העתיקי את ה-Web app URL שמופיע (מתחיל ב-https://script.google.com/macros/s/...).
 * 9. שלחי לי את הכתובת ואני אכניס אותה למשחק ואדחוף מחדש.
 */

function doPost(e) {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
  ensureHeader(sheet);
  var data = JSON.parse(e.postData.contents);
  sheet.appendRow([
    new Date(),
    data.name || 'אנונימי',
    Number(data.score) || 0,
    data.difficulty || '',
    data.wrap || ''
  ]);
  return ContentService
    .createTextOutput(JSON.stringify({ ok: true }))
    .setMimeType(ContentService.MimeType.JSON);
}

function doGet(e) {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
  ensureHeader(sheet);
  var values = sheet.getDataRange().getValues();
  var scores = [];
  for (var i = 1; i < values.length; i++) {
    scores.push({
      time: values[i][0],
      name: values[i][1],
      score: Number(values[i][2]) || 0,
      difficulty: values[i][3],
      wrap: values[i][4]
    });
  }
  var json = JSON.stringify({ scores: scores });

  // אם הדפדפן מבקש JSONP (callback) — עוטפים בפונקציה כדי לעקוף CORS
  var callback = e && e.parameter && e.parameter.callback;
  if (callback) {
    return ContentService
      .createTextOutput(callback + '(' + json + ')')
      .setMimeType(ContentService.MimeType.JAVASCRIPT);
  }
  return ContentService
    .createTextOutput(json)
    .setMimeType(ContentService.MimeType.JSON);
}

function ensureHeader(sheet) {
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(['תאריך', 'שם', 'ניקוד', 'רמת קושי', 'מעבר קירות']);
  }
}
