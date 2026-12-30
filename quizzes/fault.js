(()=>{if(typeof document==='undefined')return;const s=document.currentScript,v=s&&(/[?&]v=(\w+)/.exec(s.src)||[])[1],l=location,q=l.search.replace(/([?&])new=[^&]*&?/,'$1').replace(/[?&]$/,''),to=n=>l.pathname+q+(q?'&':'?')+'new='+n+l.hash;
const end=()=>{throw new Error('A page from before is being opened again')};
if(window.quizKept)end();if(!v||document.readyState!=='loading')return;
if(v==='45338f292b'){if(q!==l.search)history.replaceState(history.state,'',l.pathname+q+l.hash);return}
window.quizKept=to;let more='';
if(q===l.search)l.replace(to('45338f292b'));
else more='<div role="alert" style="position:fixed;top:0;right:0;bottom:0;left:0;z-index:99999;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:24px;background:#1c1420;color:#fff;font:700 22px/1.4 system-ui,sans-serif;text-align:center"><p>This page has just been updated. Wait a minute, then open it again.</p><button autofocus style="min-height:56px;padding:0 28px;border:0;border-radius:12px;background:#f7b917;color:#1c1420;font:inherit" onclick="location.replace(quizKept(Date.now()))">Open it again</button></div>';
document.write(more+'<plaintext style="display:none">');end()})();
// Says when something in a page has broken: POST /api/broke (worker/broke.js), which counts it for the owner. build.py puts it at the very start of every page, so that it hears whatever comes after. It is as plain as this for browsers that can't read the rest.
// 'crash': an error that nothing in the page expected. 'empty': twice in a row nothing on the screen can be read. It says which page and version, the kind of error, our file and line, the kind of screen and browser, and the size of the window in tens. Never the words of an error, an address, a name or anything that somebody wrote.
// The number has to be one that can be trusted. So these aren't counted: errors of extensions and of apps that a page is shown in, a connection that is lost, a file of ours that didn't come and all that follows from it, a camera that is refused, a sound that is stopped, and a page that is being left or opened anew
(function () {
  try {
    var w = window, d = document, l = location, n = navigator, V = '45338f292b', here = /^(localhost|127\.)/.test(l.hostname), page = (/([^\/]*?)(\.html)?$/.exec(l.pathname) || [])[1] || 'index', gone = false, cut = false, blank = 0, had = {};
    // The owner's own page says so to the owner. A browser that a program drives counts only where the service is a copy
    if (page === 'owner' || n.webdriver && !here) return;
    var KINDS = /^(Error|TypeError|ReferenceError|RangeError|SyntaxError|URIError|EvalError|AggregateError|DataCloneError|DataError|EncodingError|HierarchyRequestError|IndexSizeError|InvalidAccessError|InvalidCharacterError|InvalidStateError|NotFoundError|NotSupportedError|OperationError|QuotaExceededError|SecurityError|UnknownError)$/;
    var LOST = /fetch|load failed|network|connection|cancell?ed|offline|internet|timed? ?out|aborted|interrupted|access control|importing a module|dynamically imported/i, REFUSED = /^(AbortError|NotAllowedError|NotReadableError|OverconstrainedError|NetworkError|TimeoutError)$/, THEIRS = /-extension:|webkit\.messageHandlers|_AutofillCallback|__firefox__|zaloJSV2|JavaBridge|Java object is gone|ResizeObserver loop/i;
    var api = function () { var a = w.QUIZ_API || '@SERVICE@'; return here && !/^https?:\/\/(localhost|127\.)/.test(a) ? '' : a; };
    // Our own file and where in it, from an address with its line and column. One of another version than the page was fetched later, and what the two don't know of each other is no mistake in either. A page has line 1 to itself, so what is said to be there was put in by the app that shows it
    var place = function (t, line, col) {
      var a = l.protocol + '//' + l.host + '/', m; t = String(t || ''); if (t.indexOf(a) !== 0 || (/[?&]v=(\w+)/.exec(t) || [0, V])[1] !== V) return '';
      m = /^([^?#]*\/)?([^\/?#]*)/.exec(t.slice(a.length)); m = m && m[2] || 'index.html'; return /^[a-z][a-z-]{0,17}\.(js|html)$/.test(m) && +line > (/html$/.test(m) ? 1 : 0) ? m + ':' + +line + ':' + (+col || 0) : '';
    };
    var stack = function (e) { var s = String(e && e.stack || '').split('\n'), i, m, p; for (i = 0; i < s.length; i++) { m = /(https?:\/\/.*?):(\d+):(\d+)\)?\s*$/.exec(s[i]); p = m && place(m[1], m[2], m[3]); if (p) return p; } return ''; };
    var kind = function (e) { return e && e.name && KINDS.test(e.name) ? e.name : 'other'; };
    var browser = function () {
      var u = n.userAgent || '', at = function (r) { var m = r.exec(u); return m && m[1].slice(0, 3); }, os = /iPhone|iPod/.test(u) ? 'iphone' : /iPad/.test(u) || /Macintosh/.test(u) && n.maxTouchPoints > 1 ? 'ipad' : /QUIZTV|GRIFFLIXTV|\bAFT[A-Z0-9]/.test(u) ? 'fire' : /Android TV|Google ?TV|BRAVIA|SMART-TV|SmartTV|Tizen|Web0S|CrKey|HbbTV/i.test(u) ? 'tv' : /Android/.test(u) ? 'android' : /Macintosh/.test(u) ? 'mac' : /Windows/.test(u) ? 'windows' : /Linux|CrOS/.test(u) ? 'linux' : 'other';
      var L = [['edge', /Edg\w*\/(\d+)/], ['samsung', /SamsungBrowser\/(\d+)/], ['silk', /Silk\/(\d+)/], ['opera', /OPR\/(\d+)/], ['firefox', /(?:Firefox|FxiOS)\/(\d+)/], ['webview', /; wv\).*Chrome\/(\d+)/], ['chrome', /(?:Chrome|CriOS)\/(\d+)/], ['safari', /Version\/(\d+).*Safari/]], i, v; for (i = 0; i < L.length; i++) if (v = at(L[i][1])) return os + ' ' + L[i][0] + ' ' + v; return os + ' other 0';
    };
    // Five from one page on one day, and the same one once
    var may = function (k) {
      var o = null, day = new Date().toISOString().slice(0, 10), p = page + ' ', i, c = 0; if (had[k]) return false; had[k] = 1; try { o = JSON.parse(localStorage.getItem('quiz-fault')); } catch (e) {} if (!o || o.d !== day || !(o.l instanceof Array)) o = { d: day, l: [] };
      for (i = 0; i < o.l.length; i++) { if (o.l[i] === p + k) return false; if (o.l[i].indexOf(p) === 0) c++; } if (c >= 5) return false; o.l.push(p + k); try { localStorage.setItem('quiz-fault', JSON.stringify(o)); } catch (e) {} c = 0; for (i in had) c++; return c <= 5;
    };
    var say = function (o) {
      try {
        var a = api(), r = d.getElementById('root'), y = r && r.querySelector('[class^="y-"],[class*=" y-"]'), b = d.body, vv = w.visualViewport, t = function (x) { return Math.max(1, Math.min(999, Math.floor(x / 10))) + '0'; }; if (!a || gone || cut || w.quizKept || n.onLine === false || !may([o.what, o.kind, o.at].join(' '))) return;
        o.page = page; o.v = V; o.dev = browser(); o.size = t(w.innerWidth) + 'x' + t(w.innerHeight); o.cam = b && b.classList.contains('cams') ? 1 : 0; o.keys = vv && w.innerHeight - vv.height > 120 || b && b.classList.contains('kb') ? 1 : 0; y = y && /(?:^|\s)y-([a-z]{1,12})(?:\s|$)/.exec(y.getAttribute('class')); if (y) o.screen = 'q/' + y[1];
        a += '/api/broke'; o = JSON.stringify(o); if (!(n.sendBeacon && n.sendBeacon(a, o))) { var q = new XMLHttpRequest(); q.open('POST', a); q.onerror = null; q.send(o); }
      } catch (e) {}
    };
    addEventListener('error', function (e) {
      try {
        // A file that didn't come: what is missing now is the connection's doing
        if (e.target && e.target !== w) { if (e.target.tagName === 'SCRIPT' && place(e.target.src, 2)) cut = true; return; }
        var x = e.error, at = place(e.filename, e.lineno, e.colno); if (!at || THEIRS.test(e.message + ' ' + (x && x.stack || '')) || x && REFUSED.test(x.name)) return; say({ what: 'crash', kind: x ? kind(x) : (/(\w+Error)\b/.exec(e.message) || [])[1] && KINDS.test(RegExp.$1) ? RegExp.$1 : 'other', at: at });
      } catch (e) {}
    }, true);
    // A promise that nobody waited for. What comes from the network, a camera or a sound has no line of ours in it, or a name or words that say so, and an answer that was cut short can't be read
    addEventListener('unhandledrejection', function (e) {
      try { var x = e.reason, at = x && typeof x === 'object' && stack(x); if (!at || REFUSED.test(x.name) || x.name === 'SyntaxError' || LOST.test(x.message) || THEIRS.test(x.message + ' ' + x.stack)) return; say({ what: 'crash', kind: kind(x), at: at }); } catch (e) {}
    });
    addEventListener('pagehide', function () { gone = true; }); addEventListener('pageshow', function () { gone = false; blank = 0; }); d.addEventListener('visibilitychange', function () { blank = 0; });
    // Whether anything can be read, or is a picture, on the part of the page that can be seen. The cameras, the clock and the buttons at the foot are there whatever the screen shows
    // A page inside another, as the controls are in the players' page, may be out of sight as a whole
    var FOOT = { faces: 1, strip: 1, tray: 1, menu: 1, clock: 1, floats: 1 }, readable = function () {
      var f = w.frameElement, q = f && f.getBoundingClientRect(); if (w.innerWidth < 100 || w.innerHeight < 100 || f && (q.width < 100 || q.height < 100 || f.ownerDocument.elementFromPoint(q.left + q.width / 2, q.top + q.height / 2) !== f)) return true;
      var vv = w.visualViewport, up = vv ? vv.offsetTop : 0, W = w.innerWidth, low = up + (vv ? vv.height : w.innerHeight), t = d.createTreeWalker(d.body, 5, null, false), x, e, r, h, p, i = 0;
      while ((x = t.nextNode()) && i++ < 6000) {
        if (x.nodeType === 3) { if (!/\S/.test(x.data)) continue; e = x.parentNode; if (/^(SCRIPT|STYLE|NOSCRIPT|TEMPLATE|OPTION)$/i.test(e.tagName)) continue; r = d.createRange(); r.selectNodeContents(x); r = r.getClientRects()[0]; }
        else { e = x; if (!/^(img|svg|canvas|video|iframe|input|textarea|select|progress)$/i.test(e.tagName)) continue; r = e.getBoundingClientRect(); if (!/^(input|textarea|select|progress)$/i.test(e.tagName) && r.width * r.height < W * (low - up) / 50) continue; }
        if (!r || r.width < 2 || r.height < 2 || r.bottom < up + 2 || r.top > low - 2 || r.right <= 2 || r.left >= W - 2 || getComputedStyle(e).visibility === 'hidden') continue;
        for (p = e; p && p !== d.body; p = p.parentNode) if (FOOT[p.id]) break; if (p && p !== d.body) continue;
        h = d.elementFromPoint(Math.max(1, Math.min(W - 2, r.left + r.width / 2)), Math.max(up + 1, Math.min(low - 2, r.top + r.height / 2))); if (!h || h === d.body || h === d.documentElement || e.contains(h) || h.contains(e) || getComputedStyle(e).pointerEvents === 'none') return true;
      }
      return i >= 6000;
    };
    var look = function () { try { if (d.hidden || cut || gone || w.quizKept || !d.body) { blank = 0; return; } blank = readable() ? 0 : blank + 1; if (blank === 2) say({ what: 'empty' }); } catch (e) {} };
    addEventListener('load', function () { setInterval(look, 5000); });
  } catch (e) {}
})();
