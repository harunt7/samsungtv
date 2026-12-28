// Toont meteen de laatst bewaarde versie van het scherm en haalt op de achtergrond de nieuwste van GitHub voor de volgende keer.
(function () {
  'use strict';
  var URL_ = 'https://raw.githubusercontent.com/harunt7/samsungtv/main/app/index.html';
  window.TV_APP = true;
  function get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function valid(h) { return !!h && h.indexOf('id="house"') > 0 && h.indexOf('TV_HOME_READY') > 0 && h.indexOf('</html>') > 0; }

  var html = get('page');
  // Bewaarde versie weggooien als de app zelf vernieuwd is, of als die versie de vorige keer niet goed opstartte
  if (!valid(html) || get('pageBase') !== window.BUILTIN_ID || get('booting') === '1') { html = window.BUILTIN; set('page', ''); }
  set('booting', '1');

  function part(h, a, b) { var i = h.indexOf(a); return h.slice(i + a.length, h.indexOf(b, i)); }
  function show(h) {
    var css = document.createElement('style'); css.textContent = part(h, '<style>', '</style>'); document.head.appendChild(css);
    document.body.innerHTML = part(h, '<body>', '<script>');
    window.TV_HOME_READY = false;
    var js = document.createElement('script'); js.textContent = part(h, '<script>', '</script>'); document.body.appendChild(js);
  }
  show(html);
  if (!window.TV_HOME_READY && html !== window.BUILTIN) { location.reload(); return; }
  if (window.TV_HOME_READY) set('booting', '0');

  setTimeout(function () {
    var x = new XMLHttpRequest(); x.open('GET', URL_); x.timeout = 15000;
    x.onload = function () { if (x.status === 200 && valid(x.responseText)) { set('pageBase', window.BUILTIN_ID); set('page', x.responseText); } };
    x.send();
  }, 5000);
})();
