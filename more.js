/* More programs — umop3p1sdn.github.io/More-programs/more.js  (Sjoerd v Room)
   Eén klein, anoniem tel-scriptje dat elk programma laadt:
     <script src="https://umop3p1sdn.github.io/More-programs/more.js" data-app="tracker" defer></script>
   - "nu open": elke minuut een tijdstempel onder stats/apps/<app>/online/<sessie> (weg bij sluiten)
   - "vandaag":  één keer per dag per toestel +1 op stats/apps/<app>/dag/<JJJJ-MM-DD>
   Geen naam, geen plek, geen cookies: alleen een willekeurige sessie-code en een datum-vlaggetje in dit toestel.
   Faalt alles (offline, geblokkeerd), dan merkt het programma er niets van.
   window.MorePrograms.open() opent de verzamelpagina. */
(function () {
  'use strict';
  var DB = 'https://tracker-app-5ab7d-default-rtdb.europe-west1.firebasedatabase.app';
  var PAGINA = 'https://umop3p1sdn.github.io/More-programs/';
  var me = document.currentScript;
  var app = ((me && me.getAttribute('data-app')) || '').toLowerCase().replace(/[^a-z0-9-]/g, '');
  function open() { try { window.open(PAGINA + (app ? '?from=' + app : ''), '_blank', 'noopener') || (location.href = PAGINA); } catch (e) { location.href = PAGINA; } }
  window.MorePrograms = { open: open, url: PAGINA, app: app };
  if (!app || !window.fetch) return;
  var base = DB + '/stats/apps/' + app;
  function put(pad, body, opts) {
    try { return fetch(base + pad + '.json', Object.assign({ method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }, opts || {})).catch(function () {}); } catch (e) {}
  }
  var sid = Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
  function vandaag() { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function dagTel() {
    var dag = vandaag(), k = 'more-dag-' + app;
    try { if (localStorage.getItem(k) === dag) return; localStorage.setItem(k, dag); } catch (e) { return; }
    put('/dag/' + dag, { '.sv': { increment: 1 } });
  }
  function hartslag() { if (document.visibilityState === 'hidden') return; put('/online/' + sid, { '.sv': 'timestamp' }); dagTel(); }
  function weg() { try { fetch(base + '/online/' + sid + '.json', { method: 'DELETE', keepalive: true }).catch(function () {}); } catch (e) {} }
  hartslag();
  setInterval(hartslag, 60000);
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden') weg(); else hartslag(); });
  window.addEventListener('pagehide', weg);
})();
