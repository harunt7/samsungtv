'use strict';
// Draait in de TizenBrew-service (Node 4 op Tizen 4). Start apps via de lokale Samsung-interface op poort 8001.
var http = require('http');
var url = require('url');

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

var server = http.createServer(function (req, res) {
  var u = url.parse(req.url, true);
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Content-Type', 'application/json');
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
server.listen(8099, '127.0.0.1');
