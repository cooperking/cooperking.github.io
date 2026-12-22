/**
 * Song of the Day mailer: the Worker's emails (a member's code to sign in, and the Members tab's test), sent from
 * John's own Google account with MailApp (Apps Script's quota for a Gmail account: 100 recipients a day).
 *
 * A web app run as John, for anyone with its address and key. The Worker (sotd-playlists) sends
 * { key, to, subject, text, html? } as JSON (html: a formatted email, its text the plain version); the answer is { ok: true, left } or { error }.
 *
 * Set up once with clasp, from this folder: sh setup.sh (it makes the project, pushes this code, deploys it as a web
 * app, writes its address to mailer-url.txt and opens the editor). Then run setUp() there: Google asks to let it send
 * email as you, and the log shows the key. The address and the key go in the site repository's secrets, MAILER_URL and
 * MAILER_KEY; the Worker's job (worker.yml) puts them on the Worker. After a change here: clasp push -f, then
 * clasp redeploy <the deployment's id> (the same address).
 */
function doPost(e) {
  var b = {};
  try { b = JSON.parse(e.postData.contents); } catch (x) { return answer({ error: 'That wasn’t JSON.' }); }
  var key = PropertiesService.getScriptProperties().getProperty('MAILER_KEY');
  if (!key || b.key !== key) return answer({ error: 'Wrong key.' });
  if (b.ping) return answer({ ok: true, v: 3 });
  if (b.sheet) return sheetAdd(b);   // (version 3: rows added to a sheet of John's, made the first time: the artists' own playlists, 22 Dec 2026)   // (version 2: signs as the sender asked, e.g. Grifflix; the Worker asks before Grifflix's emails)
  var to = String(b.to || '');
  if (!/^[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;]+$/.test(to)) return answer({ error: 'No address to send it to.' });
  if (MailApp.getRemainingDailyQuota() < 1) return answer({ error: 'Today’s emails are used up (100 a day).' });
  var mail = { to: to, subject: String(b.subject || '').slice(0, 200), body: String(b.text || '').slice(0, 5000), name: String(b.name || 'John’s Song of the Day').slice(0, 60) };   // (who it's from: Grifflix's emails say Grifflix)
  if (b.html) mail.htmlBody = String(b.html).slice(0, 200000);   // (notifications: formatted, with the share picture; text stays as the plain version)
  MailApp.sendEmail(mail);
  return answer({ ok: true, left: MailApp.getRemainingDailyQuota(), v: 2 });
}

// { sheet: its name, head: [column names], rows: [[...]] }: the rows added to the end of that spreadsheet in John's Drive (made with
// the heading row the first time, and kept by its id in the script's properties); answers { ok, url, added }
function sheetAdd(b) {
  var p = PropertiesService.getScriptProperties(), name = String(b.sheet).slice(0, 100), k = 'SHEET_' + name.replace(/[^A-Za-z0-9]+/g, '_').slice(0, 60), id = p.getProperty(k), ss = null;
  if (id) { try { ss = SpreadsheetApp.openById(id); } catch (x) { ss = null; } }
  if (!ss) {
    ss = SpreadsheetApp.create(name);
    p.setProperty(k, ss.getId());
    if (b.head && b.head.length) { var h = ss.getSheets()[0]; h.appendRow(b.head); h.setFrozenRows(1); h.getRange(1, 1, 1, b.head.length).setFontWeight('bold'); }
  }
  var sh = ss.getSheets()[0], rows = (b.rows || []).filter(function (r) { return r && r.length; }).slice(0, 500);
  if (rows.length) {
    var w = Math.max.apply(null, rows.map(function (r) { return r.length; }));
    rows = rows.map(function (r) { var o = r.slice(0, w); while (o.length < w) o.push(''); return o; });
    sh.getRange(sh.getLastRow() + 1, 1, rows.length, w).setValues(rows);
  }
  return answer({ ok: true, url: ss.getUrl(), added: rows.length, v: 3 });
}

function answer(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}

// Run once in the editor: Google asks to let the script send email as you. Makes the key (Script properties,
// MAILER_KEY) if there isn't one, and shows it in the log, with the emails left today.
function setUp() {
  var p = PropertiesService.getScriptProperties(), key = p.getProperty('MAILER_KEY');
  if (!key) {
    key = Utilities.getUuid().replace(/-/g, '') + Utilities.getUuid().replace(/-/g, '');
    p.setProperty('MAILER_KEY', key);
  }
  Logger.log('MAILER_KEY: ' + key);
  Logger.log('Emails left today: ' + MailApp.getRemainingDailyQuota());
}
