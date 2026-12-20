/**
 * 國中自然自主學習島嶼｜素養題與 40 題大章節模擬試卷 雲端統計後端 (Google Apps Script)
 * 作者：臺中市大雅國中林永祥老師｜信箱：9502@tyjh.tc.edu.tw
 *
 * 部署步驟：
 * 1. 新建一份 Google 試算表 → 點選上方「擴充功能」→「Apps Script」
 * 2. 將本檔全部貼上取代原程式碼並存檔
 * 3. 右上角「部署」→「新增部署作業」→ 類型選「網頁應用程式」
 *    - 執行身分：我 (Me)
 *    - 誰可以存取：所有人 (Anyone)
 * 4. 複製產生的網頁應用程式網址 (https://script.google.com/macros/s/.../exec)
 * 5. 貼回素養題專區或 7-Bit OMR 讀卡系統「綁定教師試算表網址」，即自動連動全班統計！
 */

var SHEET_DETAIL = '素養與模擬考作答明細';
var SHEET_ITEM = '各題錯題與誘答診斷';
var SHEET_PISA = 'PISA素養三向度能力分析';
var SHEET_CLASS = '班級章節達標總覽';

function ensureSheets_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();

  var sDetail = ss.getSheetByName(SHEET_DETAIL);
  if (!sDetail) {
    sDetail = ss.insertSheet(SHEET_DETAIL);
    sDetail.appendRow([
      '時間戳記', '模式(unit/mock)', '試卷代碼', '試卷名稱', '班級', '座號', '姓名',
      '提交來源(online/omr)', '總題數', '答對題數', '百分比得分', '會考等級',
      'EP正確率%', 'ID正確率%', 'ED正確率%', '作答明細(JSON)', '開放題自評/備註'
    ]);
    formatHeader_(sDetail, '#1e3a8a');
  }

  var sItem = ss.getSheetByName(SHEET_ITEM);
  if (!sItem) {
    sItem = ss.insertSheet(SHEET_ITEM);
    sItem.appendRow([
      '試卷代碼', '試卷名稱', '題號', 'PISA向度', '正解',
      '作答人數', '答對人數', '錯題人數', '答對率%', '選A', '選B', '選C', '選D', '未答/無效'
    ]);
    formatHeader_(sItem, '#92400e');
  }

  var sPisa = ss.getSheetByName(SHEET_PISA);
  if (!sPisa) {
    sPisa = ss.insertSheet(SHEET_PISA);
    sPisa.appendRow([
      '班級', '試卷代碼', '試卷名稱', '統計人次',
      'EP(解釋現象)平均%', 'ID(數據判讀)平均%', 'ED(探究評析)平均%', '待加強向度建議'
    ]);
    formatHeader_(sPisa, '#166534');
  }

  var sClass = ss.getSheetByName(SHEET_CLASS);
  if (!sClass) {
    sClass = ss.insertSheet(SHEET_CLASS);
    sClass.appendRow([
      '班級', '試卷代碼', '試卷名稱', '作答人次', '平均分',
      '精熟(A++~A)人數', '基礎(B++~B)人數', '待加強(C)人數', '最後更新時間'
    ]);
    formatHeader_(sClass, '#6d28d9');
  }

  return { ss: ss, detail: sDetail, item: sItem, pisa: sPisa, cls: sClass };
}

function formatHeader_(sheet, bgHex) {
  var lastCol = sheet.getLastColumn();
  var rng = sheet.getRange(1, 1, 1, lastCol);
  rng.setBackground(bgHex).setFontColor('#ffffff').setFontWeight('bold');
  sheet.setFrozenRows(1);
}

function jsonOut_(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

function doGet(e) {
  var action = (e && e.parameter && e.parameter.action) ? e.parameter.action : 'ping';
  if (action === 'ping') {
    return jsonOut_({ ok: true, service: 'science-literacy-mock-gas', version: '1.0' });
  }
  var sheets = ensureSheets_();
  if (action === 'summary') {
    var code = (e.parameter.code || '').trim();
    var rows = sheets.detail.getDataRange().getValues();
    var matched = [];
    for (var i = 1; i < rows.length; i++) {
      if (!code || String(rows[i][2]) === code) {
        matched.push({
          ts: rows[i][0],
          mode: rows[i][1],
          code: rows[i][2],
          title: rows[i][3],
          className: rows[i][4],
          seat: rows[i][5],
          name: rows[i][6],
          source: rows[i][7],
          total: rows[i][8],
          correct: rows[i][9],
          score: rows[i][10],
          grade: rows[i][11],
          ep: rows[i][12],
          id: rows[i][13],
          ed: rows[i][14]
        });
      }
    }
    return jsonOut_({ ok: true, count: matched.length, records: matched.slice(-200) });
  }
  return jsonOut_({ ok: true, action: action });
}

function doPost(e) {
  try {
    var raw = (e && e.postData && e.postData.contents) ? e.postData.contents : '{}';
    var payload = JSON.parse(raw);
    var records = Array.isArray(payload.records) ? payload.records : [payload];
    var sheets = ensureSheets_();

    var ts = Utilities.formatDate(new Date(), 'Asia/Taipei', 'yyyy-MM-dd HH:mm:ss');
    var appended = 0;

    for (var r = 0; r < records.length; r++) {
      var rec = records[r] || {};
      var mode = String(rec.mode || 'unit');
      var code = String(rec.code || rec.slug || 'unknown');
      var title = String(rec.title || code);
      var clsName = String(rec.className || '未填班級');
      var seat = String(rec.seat || '');
      var stuName = String(rec.name || '');
      var source = String(rec.source || 'online');
      var answers = Array.isArray(rec.studentAnswers) ? rec.studentAnswers : [];
      var key = Array.isArray(rec.answerKey) ? rec.answerKey : [];
      var pisaTags = Array.isArray(rec.pisaTags) ? rec.pisaTags : [];
      var total = Number(rec.total || key.length || answers.length || 0);
      var correct = Number(rec.correct || 0);
      var score = Number(rec.score || (total > 0 ? Math.round((correct / total) * 1000) / 10 : 0));
      var grade = String(rec.grade || calcCapGrade_(score));
      var epPct = Number(rec.epPct !== undefined ? rec.epPct : 0);
      var idPct = Number(rec.idPct !== undefined ? rec.idPct : 0);
      var edPct = Number(rec.edPct !== undefined ? rec.edPct : 0);
      var openNote = String(rec.openNote || '');

      sheets.detail.appendRow([
        ts, mode, code, title, clsName, seat, stuName, source,
        total, correct, score, grade, epPct, idPct, edPct,
        JSON.stringify(answers), openNote
      ]);
      appended++;

      // Update per-item distractor sheet
      if (key.length > 0 && answers.length > 0) {
        updateItemStats_(sheets.item, code, title, key, pisaTags, answers);
      }
    }

    // Recompute class & PISA rollups cleanly from Detail sheet
    rebuildRollups_(sheets, ts);

    return jsonOut_({ ok: true, appended: appended, timestamp: ts });
  } catch (err) {
    return jsonOut_({ ok: false, error: String(err) });
  }
}

function calcCapGrade_(pct) {
  if (pct >= 93) return 'A++';
  if (pct >= 85) return 'A+';
  if (pct >= 77) return 'A';
  if (pct >= 67) return 'B++';
  if (pct >= 57) return 'B+';
  if (pct >= 40) return 'B';
  return 'C';
}

function updateItemStats_(sheet, code, title, key, pisaTags, studentAnswers) {
  var data = sheet.getDataRange().getValues();
  var rowIndexMap = {};
  for (var i = 1; i < data.length; i++) {
    var k = String(data[i][0]) + '#' + String(data[i][2]);
    rowIndexMap[k] = i + 1; // 1-based sheet row
  }

  for (var q = 0; q < key.length; q++) {
    var qNo = q + 1;
    var mapKey = code + '#' + qNo;
    var ans = String(studentAnswers[q] || '').toUpperCase();
    var corr = String(key[q] || '').toUpperCase();
    var isHit = (ans === corr && corr !== '') ? 1 : 0;
    var cA = ans === 'A' ? 1 : 0;
    var cB = ans === 'B' ? 1 : 0;
    var cC = ans === 'C' ? 1 : 0;
    var cD = ans === 'D' ? 1 : 0;
    var cX = (cA + cB + cC + cD === 0) ? 1 : 0;

    if (rowIndexMap[mapKey]) {
      var rIdx = rowIndexMap[mapKey];
      var cur = sheet.getRange(rIdx, 1, 1, 14).getValues()[0];
      var nTot = Number(cur[5]) + 1;
      var nOk = Number(cur[6]) + isHit;
      var nErr = nTot - nOk;
      var rate = Math.round((nOk / nTot) * 1000) / 10;
      sheet.getRange(rIdx, 6, 1, 9).setValues([[
        nTot, nOk, nErr, rate,
        Number(cur[9]) + cA, Number(cur[10]) + cB, Number(cur[11]) + cC, Number(cur[12]) + cD, Number(cur[13]) + cX
      ]]);
    } else {
      var rate0 = isHit ? 100 : 0;
      sheet.appendRow([
        code, title, qNo, String(pisaTags[q] || 'EP'), corr,
        1, isHit, 1 - isHit, rate0, cA, cB, cC, cD, cX
      ]);
    }
  }
}

function rebuildRollups_(sheets, ts) {
  var rows = sheets.detail.getDataRange().getValues();
  var groups = {};
  for (var i = 1; i < rows.length; i++) {
    var code = String(rows[i][2]);
    var title = String(rows[i][3]);
    var cls = String(rows[i][4]);
    var score = Number(rows[i][10]) || 0;
    var grade = String(rows[i][11] || '');
    var ep = Number(rows[i][12]) || 0;
    var id = Number(rows[i][13]) || 0;
    var ed = Number(rows[i][14]) || 0;
    var gKey = cls + '||' + code;
    if (!groups[gKey]) {
      groups[gKey] = { cls: cls, code: code, title: title, n: 0, sSum: 0, epSum: 0, idSum: 0, edSum: 0, cntA: 0, cntB: 0, cntC: 0 };
    }
    var g = groups[gKey];
    g.n++;
    g.sSum += score;
    g.epSum += ep;
    g.idSum += id;
    g.edSum += ed;
    if (grade.indexOf('A') === 0) g.cntA++;
    else if (grade.indexOf('B') === 0) g.cntB++;
    else g.cntC++;
  }

  var pisaRows = [];
  var clsRows = [];
  var keys = Object.keys(groups).sort();
  for (var k = 0; k < keys.length; k++) {
    var item = groups[keys[k]];
    var epAvg = Math.round((item.epSum / item.n) * 10) / 10;
    var idAvg = Math.round((item.idSum / item.n) * 10) / 10;
    var edAvg = Math.round((item.edSum / item.n) * 10) / 10;
    var minVal = Math.min(epAvg, idAvg, edAvg);
    var weak = minVal === epAvg ? '優先補強 EP 概念解釋' : (minVal === idAvg ? '優先補強 ID 圖表數據判讀' : '優先補強 ED 探究變因評析');
    pisaRows.push([item.cls, item.code, item.title, item.n, epAvg, idAvg, edAvg, weak]);
    clsRows.push([item.cls, item.code, item.title, item.n, Math.round((item.sSum / item.n) * 10) / 10, item.cntA, item.cntB, item.cntC, ts]);
  }

  // Rewrite summary sheets cleanly
  if (sheets.pisa.getLastRow() > 1) {
    sheets.pisa.getRange(2, 1, sheets.pisa.getLastRow() - 1, 8).clearContent();
  }
  if (pisaRows.length > 0) {
    sheets.pisa.getRange(2, 1, pisaRows.length, 8).setValues(pisaRows);
  }

  if (sheets.cls.getLastRow() > 1) {
    sheets.cls.getRange(2, 1, sheets.cls.getLastRow() - 1, 9).clearContent();
  }
  if (clsRows.length > 0) {
    sheets.cls.getRange(2, 1, clsRows.length, 9).setValues(clsRows);
  }
}
