/**
 * Карта пути (karta.html): общие перестановки человечков и новые техники.
 *
 * Отдельный проект Apps Script, привязанный к таблице «Карта пути» (Расширения → Apps Script в самой таблице).
 *   doGet  — отдаёт всем: {"mv": {"Паулетта": {"from": "put", "to": "pyh"}}, "add": [{"id": "x1", "t": "Новая техника"}]}.
 *   doPost — меняет карту, только с паролем из вкладки «Настройки», ячейка B1. Пустой пароль — менять нельзя никому.
 * Установка: apps_script/README.md, раздел «Карта пути».
 */
var KR = {
  PASS: 'Настройки', MV: 'Перестановки', ADD: 'Техники', LOG: 'Журнал',
  HEAD: { 'Перестановки': ['ник', 'откуда', 'куда'], 'Техники': ['код', 'название'], 'Журнал': ['когда', 'что', 'подробно'] }
};

/** Запустить один раз: создаёт вкладки. Потом впишите пароль в «Настройки», ячейка B1. */
function setup() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  if (!ss.getSheetByName(KR.PASS)) {
    var s = ss.insertSheet(KR.PASS);
    s.getRange('A1:B1').setNumberFormat('@').setValues([['пароль для карты →', '']]);
    s.setColumnWidth(1, 200);
  }
  Object.keys(KR.HEAD).forEach(krSheet_);
}

function krSheet_(name) {
  var ss = SpreadsheetApp.getActiveSpreadsheet(), sh = ss.getSheetByName(name);
  if (!sh) {
    sh = ss.insertSheet(name);
    sh.getRange(1, 1, sh.getMaxRows(), 3).setNumberFormat('@');
    sh.appendRow(KR.HEAD[name]);
    sh.setFrozenRows(1);
  }
  return sh;
}

function krRead_() {
  var st = { mv: {}, add: [] };
  krSheet_(KR.MV).getDataRange().getValues().slice(1).forEach(function (r) { if (r[0]) st.mv[String(r[0])] = { from: String(r[1]), to: String(r[2]) }; });
  krSheet_(KR.ADD).getDataRange().getValues().slice(1).forEach(function (r) { if (r[0]) st.add.push({ id: String(r[0]), t: String(r[1]) }); });
  return st;
}

function krWrite_(name, rows) {
  var sh = krSheet_(name), n = sh.getLastRow() - 1;
  if (n > 0) sh.getRange(2, 1, n, KR.HEAD[name].length).clearContent();
  if (rows.length) sh.getRange(2, 1, rows.length, rows[0].length).setValues(rows);
}

/** Одно действие над картой; возвращает текст ошибки или пустую строку. Без обращений к таблице — проверяется в node. */
function krApply_(st, r) {
  var id = /^[a-z0-9]{1,16}$/, nick = /^[А-ЯЁа-яё][А-ЯЁа-яё\u0301 -]{1,30}$/;
  if (r.op === 'check') return '';
  if (r.op === 'mv') {
    if (!nick.test(r.n || '') || !id.test(r.to || '') || (r.from && !id.test(r.from))) return 'данные';
    st.mv[r.n] = { from: r.from || '', to: r.to }; return '';
  }
  if (r.op === 'unmv') { delete st.mv[r.n]; return ''; }
  if (r.op === 'add') {
    var t = String(r.t || '').replace(/[\s<>]+/g, ' ').replace(/^[=+@' -]+/, '').trim().slice(0, 60);
    if (!t || !id.test(r.id || '') || st.add.length >= 200) return 'данные';
    if (!st.add.some(function (a) { return a.t === t || a.id === r.id; })) st.add.push({ id: r.id, t: t });
    return '';
  }
  if (r.op === 'del') {
    st.add = st.add.filter(function (a) { return a.id !== r.id; });
    Object.keys(st.mv).forEach(function (n) { if (st.mv[n].to === r.id) delete st.mv[n]; });
    return '';
  }
  if (r.op === 'unmvall') { st.mv = {}; return ''; }
  return 'действие';
}

function krOut_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }

function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    var r = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    var ps = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(KR.PASS), pass = ps ? String(ps.getRange('B1').getDisplayValue()).trim() : '';
    if (!pass || String(r.pass || '').trim() !== pass) { Utilities.sleep(1500); return krOut_({ ok: false, err: 'пароль' }); }
    lock.waitLock(10000);
    var st = krRead_(), err = krApply_(st, r);
    if (err) return krOut_({ ok: false, err: err });
    if (r.op !== 'check') {
      var now = Utilities.formatDate(new Date(), 'Europe/Moscow', 'dd.MM.yyyy HH:mm');
      krWrite_(KR.MV, Object.keys(st.mv).map(function (n) { return [n, st.mv[n].from, st.mv[n].to]; }));
      krWrite_(KR.ADD, st.add.map(function (a) { return [a.id, a.t]; }));
      krSheet_(KR.LOG).appendRow([now, r.op, [r.n, r.from, r.to, r.id, r.t].filter(Boolean).join(' · ').slice(0, 200)]);
    }
    return krOut_({ ok: true, state: st });
  } catch (x) {
    return krOut_({ ok: false, err: 'сбой' });
  } finally {
    try { lock.releaseLock(); } catch (x) {}
  }
}

function doGet() { return krOut_(krRead_()); }
