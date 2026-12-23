/**
 * Психофитнес: приём ответов с живой страницы (fitnes.js) и список пройденных кругов для пути.
 *
 * Отдельный проект Apps Script, привязанный к таблице «Психофитнес» (Расширения → Apps Script в самой таблице).
 *   doPost — дописывает строку: время, ник, круг, шаг, вопрос, ответ. Ответы видит только владелец таблицы.
 *   doGet  — отдаёт наружу ТОЛЬКО ники-псевдонимы и даты пройденных кругов: {"done": {"Кончита": ["2026-12-23"]}}.
 * Установка: apps_script/README.md, раздел «Психофитнес».
 */
var PF = { SHEET: 'Ответы', TZ: 'Europe/Moscow', HEAD: ['время', 'ник', 'круг', 'шаг', 'вопрос', 'ответ'] };

function pfSheet_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet(), sh = ss.getSheetByName(PF.SHEET);
  if (!sh) { sh = ss.insertSheet(PF.SHEET); sh.appendRow(PF.HEAD); sh.setFrozenRows(1); }
  return sh;
}

function pfClip_(v, n) { return String(v == null ? '' : v).replace(/^[=+\-@]/, "'$&").slice(0, n); }

function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    var r = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    // ник — псевдоним с сайта (одно-два слова кириллицей); остальное обрезаем, формулы не пускаем
    if (!/^[А-ЯЁа-яё][А-ЯЁа-яё -]{1,30}$/.test(r.nick || '')) throw new Error('ник');
    lock.waitLock(10000);
    pfSheet_().appendRow([new Date(), pfClip_(r.nick, 32), pfClip_(r.id, 20), pfClip_(r.node, 8), pfClip_(r.q, 400), pfClip_(r.a, 2000)]);
    return ContentService.createTextOutput('ok');
  } catch (err) {
    return ContentService.createTextOutput('error');
  } finally {
    try { lock.releaseLock(); } catch (x) {}
  }
}

function doGet() {
  var rows = pfSheet_().getDataRange().getValues().slice(1), done = {};
  rows.forEach(function (r) {
    if (String(r[3]) !== 'done' || !(r[0] instanceof Date)) return;
    var n = String(r[1]), d = Utilities.formatDate(r[0], PF.TZ, 'yyyy-MM-dd');
    (done[n] = done[n] || []).indexOf(d) < 0 && done[n].push(d);
  });
  return ContentService.createTextOutput(JSON.stringify({ done: done })).setMimeType(ContentService.MimeType.JSON);
}
