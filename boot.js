// Runs before the game. If the game can't start, say why instead of loading forever.
(function () {
  var told = false;
  function fail(e) {
    var src = e && e.target && (e.target.src || e.target.href) || '';
    if (told || src && src.indexOf(location.origin) !== 0) return; // sites that host the game (itch.io) add scripts of their own, which the page blocks
    var l = document.getElementById('load'), m = document.getElementById('menu'); if (!l || !m || !m.hidden) return;
    var gl = String(e && (e.message || e.reason && e.reason.message) || '').indexOf('webgl2') >= 0; told = true; l.hidden = false;
    l.textContent = gl ? 'This browser can’t draw 3D (WebGL 2). Update it, or open the game in Chrome, Edge, Firefox or Safari 15 and up.' : 'The game didn’t load' + (src ? ' (' + src.split('/').pop() + ')' : '') + '. Check your connection, then reload the page.';
  }
  addEventListener('error', fail, true); addEventListener('unhandledrejection', fail);
})();
