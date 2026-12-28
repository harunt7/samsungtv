'use strict';
// Draait in de TizenBrew-service (Node 4 op Tizen 4). Start apps via de lokale Samsung-interface op poort 8001.
var http = require('http');
var url = require('url');
var os = require('os');
var crypto = require('crypto');
var PAGES = ['http://127.0.0.1:8081', 'null', 'file://']; // TizenBrew, of de losse tv-app
var PORT = 8099, PAIR_PORT = 8098;

function start(id, done) {
  var ended = false;
  function end(code) { if (!ended) { ended = true; done(code); } }
  var r = http.request({ host: '127.0.0.1', port: 8001, method: 'POST', path: '/api/v2/applications/' + encodeURIComponent(id), headers: { 'Content-Length': 0 } }, function (res) {
    res.resume();
    end(res.statusCode);
  });
  r.setTimeout(5000, function () { r.abort(); end('timeout'); });
  r.on('error', function (e) { end(e.code || 'fout'); });
  r.end();
}

/* ---- koppelpagina: alleen open zolang het koppelscherm op de tv staat ---- */
var pair = null;
function lanIp() {
  var n = os.networkInterfaces(), k, i;
  for (k in n) for (i = 0; i < n[k].length; i++) if (n[k][i].family === 'IPv4' && !n[k][i].internal) return n[k][i].address;
  return '';
}
function stopPair() {
  if (!pair) return;
  clearTimeout(pair.timer);
  try { pair.server.close(); } catch (e) {}
  pair = null;
}
function html(res, body, code) {
  res.statusCode = code || 200;
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Connection', 'close');
  res.end('<!DOCTYPE html><html lang="nl"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Tv koppelen</title>' +
    '<style>body{font:17px/1.5 system-ui,sans-serif;max-width:34rem;margin:0 auto;padding:1.5rem;background:#1c272b;color:#f6f1e7}label{display:block;margin:1.1rem 0 .3rem}input,textarea{width:100%;box-sizing:border-box;font:inherit;padding:.7rem;border-radius:.5rem;border:1px solid #6f7f80;background:#101719;color:#fff}button{margin-top:1.3rem;font:inherit;font-weight:600;padding:.8rem 1.6rem;border:0;border-radius:.5rem;background:#ffd58a;color:#1d1609}</style>' + body);
}
var FORM = '<h1>Home Assistant koppelen</h1><form method="post" action="/" autocomplete="off">' +
  '<label for="c">Code op de tv</label><input id="c" name="code" inputmode="numeric" maxlength="4" required>' +
  '<label for="u">Adres van Home Assistant</label><input id="u" name="url" placeholder="http://192.168.1.10:8123" required>' +
  '<label for="t">Token</label><textarea id="t" name="token" rows="5" required></textarea><button>Koppelen</button></form>';
function startPair(key, done) {
  stopPair();
  var me = { code: String(1000 + crypto.randomBytes(2).readUInt16BE(0) % 9000), tries: 0, data: null, key: key };
  me.server = http.createServer(function (req, res) {
    if (pair !== me) return html(res, '<h1>Koppelen is afgesloten</h1>', 410);
    if (req.method !== 'POST') return html(res, FORM);
    var body = '';
    req.on('data', function (d) { body += d; if (body.length > 8000) req.destroy(); });
    req.on('end', function () {
      var f = require('querystring').parse(body);
      if (pair !== me || me.tries >= 5) return html(res, '<h1>Te veel pogingen</h1><p>Sluit het koppelscherm op de tv en open het opnieuw.</p>', 403);
      if (String(f.code).trim() !== me.code) { me.tries++; return html(res, '<p>Die code klopt niet.</p>' + FORM, 403); }
      me.data = { url: String(f.url || '').trim(), token: String(f.token || '').replace(/\s+/g, '') };
      html(res, '<h1>Verstuurd naar de tv</h1><p>Kijk op de tv of de koppeling lukt.</p>');
    });
  });
  me.server.on('error', function (e) { if (pair === me) pair = null; done({ ok: false, error: e.message }); });
  me.server.listen(PAIR_PORT, '0.0.0.0', function () { done({ ok: true, code: me.code, ip: lanIp(), port: PAIR_PORT }); });
  me.timer = setTimeout(function () { if (pair === me) stopPair(); }, 15 * 60000);
  pair = me;
}

var server = http.createServer(function (req, res) {
  var u = url.parse(req.url, true);
  // de losse tv-app stuurt bij GET soms geen Origin mee; het token is met de sleutel k beschermd
  if (req.headers.origin && PAGES.indexOf(req.headers.origin) < 0) { res.statusCode = 403; res.end(); return; } // alleen het startscherm zelf
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Content-Type', 'application/json');
  if (u.pathname === '/pair/start') { startPair(u.query.k, function (o) { res.end(JSON.stringify(o)); }); return; }
  if (u.pathname === '/pair/stop') { stopPair(); res.end('{}'); return; }
  if (u.pathname === '/pair/poll') {
    // het token gaat alleen terug naar de pagina die dit koppelscherm zelf opende
    var got = pair && pair.key === u.query.k && pair.data;
    res.end(JSON.stringify({ open: !!pair, data: got || null }));
    if (got) stopPair();
    return;
  }
  if (u.pathname !== '/launch') { res.end('{"ok":true}'); return; }
  var ids = String(u.query.ids || '').split(',').filter(function (i) { return /^[\w.\-]+$/.test(i); });
  var log = [];
  (function next() {
    var id = ids.shift();
    if (!id) { res.end(JSON.stringify({ ok: false, log: log })); return; }
    start(id, function (code) {
      log.push(id + ': ' + code);
      if (code >= 200 && code < 300) res.end(JSON.stringify({ ok: true, id: id, log: log }));
      else next();
    });
  })();
});
server.on('error', function (e) { console.log('tv-home: ' + e.message); });
server.listen(PORT, '127.0.0.1');
