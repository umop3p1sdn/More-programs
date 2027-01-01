/* More programs — umop3p1sdn.github.io/More-programs/more.js  (Sjoerd v Room)
   Eén klein, anoniem tel-scriptje dat elk programma laadt:
     <script src="https://umop3p1sdn.github.io/More-programs/more.js" data-app="tracker" defer></script>
   - "nu open":  elke minuut stats/apps/<app>/online/<sessie> = {t, s, d, z} (weg bij sluiten)
   - "bezoek":   per bezoek één regel in stats/v/<JJJJ-MM>/<sleutel> = {a, t, e, z, g, d, n, b}
                 a app · t begin · e laatst gezien · z tijdzone · g taal · d toestel · n nieuw(1)/terug(0) · b waar vandaan
   - "vandaag":  één keer per dag per toestel +1 op stats/apps/<app>/dag/<JJJJ-MM-DD> (oude teller, blijft)
   Geen naam, geen IP, geen plaats, geen cookies. Het land komt pas op de stats-pagina uit de tijdzone.
   Eigen toestel ("Dit toestel ben ik" op de stats-pagina, localStorage more-ik=1): telt nergens mee, staat alleen als "jij" in nu-open.
   Faalt alles (offline, geblokkeerd), dan merkt het programma er niets van.
   window.MorePrograms.open() opent de verzamelpagina. */
(function () {
  'use strict';
  var DB = 'https://tracker-app-5ab7d-default-rtdb.europe-west1.firebasedatabase.app';
  var PAGINA = 'https://umop3p1sdn.github.io/More-programs/';
  var me = document.currentScript;
  var app = ((me && me.getAttribute('data-app')) || '').toLowerCase().replace(/[^a-z0-9-]/g, '').slice(0, 20);
  function open() { try { window.open(PAGINA + (app ? '?from=' + app : ''), '_blank', 'noopener') || (location.href = PAGINA); } catch (e) { location.href = PAGINA; } }
  window.MorePrograms = { open: open, url: PAGINA, app: app };
  if (!app || !window.fetch) return;
  var base = DB + '/stats/apps/' + app;
  function zend(url, methode, body, opts) {
    try { return fetch(url + '.json', Object.assign({ method: methode, headers: { 'Content-Type': 'application/json' }, body: body === undefined ? undefined : JSON.stringify(body) }, opts || {})).catch(function () {}); } catch (e) {}
  }
  function lees(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function zet(k, v) { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } }
  var ik = lees('more-ik') === '1';
  function twee(n) { return ('0' + n).slice(-2); }
  function vandaag() { var d = new Date(); return d.getFullYear() + '-' + twee(d.getMonth() + 1) + '-' + twee(d.getDate()); }
  function toestel() {
    var u = navigator.userAgent || '';
    if (/OculusBrowser|Quest|Pico/i.test(u)) return 'quest';
    if (/iPad|Tablet/i.test(u) || (/Android/i.test(u) && !/Mobile/i.test(u)) || (/Macintosh/.test(u) && navigator.maxTouchPoints > 1)) return 'tablet';
    if (/Mobi|iPhone|Android/i.test(u)) return 'telefoon';
    return 'computer';
  }
  var tz = ''; try { tz = (Intl.DateTimeFormat().resolvedOptions().timeZone || '').slice(0, 40); } catch (e) {}
  var taal = (navigator.language || '').slice(0, 12);
  var soort = toestel();
  function bron() {
    try {
      var f = new URLSearchParams(location.search).get('from'); if (f) return f.replace(/[^\w.-]/g, '').slice(0, 40);
      if (!document.referrer) return '';
      var r = new URL(document.referrer);
      if (r.host !== location.host) return r.host.slice(0, 40);
      var deel = r.pathname.split('/')[1] || ''; return deel && location.pathname.split('/')[1] !== deel ? deel.replace(/[^\w.-]/g, '').slice(0, 40) : '';
    } catch (e) { return ''; }
  }
  var sid = Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
  var sinds = Date.now();
  var bezoek = null, laatst = 0;            // bezoek = pad naar de bezoek-regel van nu
  function nieuwBezoek() {
    var d = new Date(), m = d.getFullYear() + '-' + twee(d.getMonth() + 1);
    var sleutel = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
    var eerst = !lees('more-eerst-' + app); if (eerst) zet('more-eerst-' + app, '1');
    bezoek = DB + '/stats/v/' + m + '/' + sleutel;
    zend(bezoek, 'PUT', { a: app, t: { '.sv': 'timestamp' }, e: { '.sv': 'timestamp' }, z: tz, g: taal, d: soort, n: eerst ? 1 : 0, b: bron() });
  }
  function dagTel() {
    var dag = vandaag(), k = 'more-dag-' + app;
    if (lees(k) === dag || !zet(k, dag)) return;
    zend(base + '/dag/' + dag, 'PUT', { '.sv': { increment: 1 } });
  }
  function hartslag() {
    if (document.visibilityState === 'hidden') return;
    var nu = Date.now();
    var info = { t: { '.sv': 'timestamp' }, s: sinds, d: soort, z: tz }; if (ik) info.ik = 1;
    zend(base + '/online/' + sid, 'PUT', info);
    if (!ik) {
      if (!bezoek || nu - laatst > 30 * 60000) nieuwBezoek();        // 30 min weg geweest = nieuw bezoek
      else zend(bezoek + '/e', 'PUT', { '.sv': 'timestamp' });
      dagTel();
    }
    laatst = nu;
  }
  function weg() {
    try { fetch(base + '/online/' + sid + '.json', { method: 'DELETE', keepalive: true }).catch(function () {}); } catch (e) {}
    if (bezoek && !ik) zend(bezoek + '/e', 'PUT', { '.sv': 'timestamp' }, { keepalive: true });
  }
  hartslag();
  setInterval(hartslag, 60000);
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden') weg(); else hartslag(); });
  window.addEventListener('pagehide', weg);
})();
