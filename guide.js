window.GUIDE_CONF = {slot:".barre .logo",
store:"local",
t:{
 "fr": {
  "title": "Tablée, le jeu de débats entre potes",
  "what": "Tablée lance la discussion en soirée : des questions, des débats absurdes, des défis et des jeux à boire.",
  "steps": [
   "Une seule personne tient le téléphone et lit la carte à voix haute. Les autres réagissent.",
   "Choisis un type de cartes, règle l’ambiance si tu veux, puis touche la table pour passer à la carte suivante.",
   "« Mes cartes » te laisse écrire les vôtres."
  ],
  "note": "Contenu 18+ par défaut, avec une version soft. Chacun peut toujours passer."
 }
}};
/* Guide de l'appli : à quoi ça sert, comment ça marche, comment la mettre sur l'écran d'accueil.
   Ouvert par le bouton « ? », par tout élément [data-guide], et une fois à la première visite si auto est vrai. */
(function () {
  'use strict';
  var C = window.GUIDE_CONF, KEY = 'guide-vu', ua = navigator.userAgent, prompt = null, dlg = null, back = null;
  var ios = /iPhone|iPad|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  var android = /Android/.test(ua);
  var inApp = /Instagram|FBAN|FBAV|FB_IAB|TikTok|musical_ly|Snapchat|LinkedInApp|Line\//.test(ua);
  var iosOther = ios && /CriOS|FxiOS|EdgiOS|OPiOS|OPT\/|DuckDuckGo/.test(ua);
  var installed = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  var T = {
    fr: { open: 'À quoi ça sert, comment ça marche', how: 'Comment ça marche', home: 'La mettre sur ton écran d’accueil', homeV: 'La mettre sur votre écran d’accueil', done: 'C’est déjà fait : tu utilises l’appli installée.', go: 'C’est parti', goV: 'Commencer', close: 'Fermer', install: 'Installer l’appli', copy: 'Copier le lien', copied: 'Lien copié', others: 'Autre appareil', iph: 'iPhone, iPad (Safari)', and: 'Android (Chrome)', pc: 'Ordinateur',
      app: ['Tu es dans le navigateur d’une autre appli, qui ne permet pas l’installation.', 'Copie le lien, puis ouvre-le dans Safari (iPhone) ou Chrome (Android).'],
      appV: ['Vous êtes dans le navigateur d’une autre appli, qui ne permet pas l’installation.', 'Copiez le lien, puis ouvrez-le dans Safari (iPhone) ou Chrome (Android).'],
      ios: ['Touche les trois points •••, à côté de l’adresse, puis « Partager ». Si tu vois déjà le carré avec une flèche vers le haut, touche-le.', 'Fais défiler et touche « Sur l’écran d’accueil ».', 'Touche « Ajouter ». L’icône apparaît parmi tes applis.'],
      iosV: ['Touchez les trois points •••, à côté de l’adresse, puis « Partager ». Si vous voyez déjà le carré avec une flèche vers le haut, touchez-le.', 'Faites défiler et touchez « Sur l’écran d’accueil ».', 'Touchez « Ajouter ». L’icône apparaît parmi vos applis.'],
      ioc: ['Touche le bouton Partager (carré avec une flèche vers le haut).', 'Fais défiler et touche « Sur l’écran d’accueil ». S’il n’y est pas, ouvre ce lien dans Safari.', 'Touche « Ajouter ».'],
      iocV: ['Touchez le bouton Partager (carré avec une flèche vers le haut).', 'Faites défiler et touchez « Sur l’écran d’accueil ». S’il n’y est pas, ouvrez ce lien dans Safari.', 'Touchez « Ajouter ».'],
      android: ['Touche les trois points ⋮ en haut à droite de Chrome.', 'Touche « Ajouter à l’écran d’accueil ».', 'Choisis « Installer ».'],
      androidV: ['Touchez les trois points ⋮ en haut à droite de Chrome.', 'Touchez « Ajouter à l’écran d’accueil ».', 'Choisissez « Installer ».'],
      desk: ['Chrome ou Edge : clique sur l’icône d’installation, à droite de l’adresse. Safari sur Mac : menu Fichier, puis « Ajouter au Dock ».'],
      deskV: ['Chrome ou Edge : cliquez sur l’icône d’installation, à droite de l’adresse. Safari sur Mac : menu Fichier, puis « Ajouter au Dock ».'],
      local: 'Fais-le avant de commencer : sur iPhone, l’appli installée démarre vide, sans ce que tu as déjà saisi dans Safari.', localV: 'À faire avant de commencer : sur iPhone, l’appli installée démarre vide.', account: 'Tu te connecteras une fois dans l’appli installée, et tu retrouveras tout ton compte.' },
    en: { open: 'What it’s for, how it works', how: 'How it works', home: 'Put it on your home screen', done: 'Already done: you’re using the installed app.', go: 'Let’s go', close: 'Close', install: 'Install the app', copy: 'Copy the link', copied: 'Link copied', others: 'Another device', iph: 'iPhone, iPad (Safari)', and: 'Android (Chrome)', pc: 'Computer',
      app: ['You’re in another app’s browser, which can’t install apps.', 'Copy the link, then open it in Safari (iPhone) or Chrome (Android).'],
      ios: ['Tap the three dots •••, next to the address, then “Share”. If you already see the square with an upward arrow, tap that.', 'Scroll and tap “Add to Home Screen”.', 'Tap “Add”. The icon appears with your apps.'],
      ioc: ['Tap the Share button (square with an upward arrow).', 'Scroll and tap “Add to Home Screen”. If it isn’t there, open this link in Safari.', 'Tap “Add”.'],
      android: ['Tap the three dots ⋮ at the top right of Chrome.', 'Tap “Add to Home screen”.', 'Choose “Install”.'],
      desk: ['Chrome or Edge: click the install icon at the right of the address bar. Safari on Mac: File menu, then “Add to Dock”.'],
      local: 'Do this before you start: on iPhone, the installed app starts empty, without what you already entered in Safari.', account: 'You’ll sign in once in the installed app and find everything in your account.' }
  };
  function lang() { var l = (typeof C.lang === 'function' ? C.lang() : document.documentElement.lang) || 'fr'; l = l.slice(0, 2); return T[l] && C.t[l] ? l : (C.t.en && l !== 'fr' ? 'en' : 'fr'); }
  function el(tag, cls, txt) { var n = document.createElement(tag); if (cls) n.className = cls; if (txt != null) n.textContent = txt; return n; }
  function list(items) { var o = el('ol', 'gd-steps'); items.forEach(function (x) { o.appendChild(el('li', '', x)); }); return o; }
  function build() {
    var l = lang(), t = T[l], c = C.t[l], v = function (k) { return C.vous && l === 'fr' && t[k + 'V'] || t[k]; };
    if (!dlg) {
      dlg = el('dialog', 'gd no-i18n'); dlg.setAttribute('translate', 'no'); dlg.setAttribute('data-nt', '1'); dlg.setAttribute('aria-labelledby', 'gd-t');
      dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
      dlg.addEventListener('close', function () { mark(); if (back && back.focus) back.focus(); });
      document.body.appendChild(dlg);
    }
    dlg.textContent = ''; dlg.lang = l;
    var box = el('div', 'gd-in');
    var x = el('button', 'gd-x', '×'); x.type = 'button'; x.setAttribute('aria-label', t.close); x.onclick = function () { dlg.close(); };
    var h = el('h2', 'gd-t', c.title); h.id = 'gd-t'; h.tabIndex = -1;
    box.append(x, h, el('p', 'gd-lead', c.what));
    box.append(el('h3', '', t.how), list(c.steps));
    if (c.note) box.append(el('p', 'gd-note', c.note));
    var s = el('section', 'gd-home'); s.append(el('h3', '', v('home')));
    if (installed) s.append(el('p', '', t.done));
    else {
      var main = inApp ? 'app' : ios ? (iosOther ? 'ioc' : 'ios') : android ? 'android' : 'desk';
      if (prompt) { var b = el('button', 'gd-b', t.install); b.type = 'button'; b.onclick = function () { var p = prompt; prompt = null; p.prompt(); p.userChoice.then(function (r) { if (r.outcome === 'accepted') dlg.close(); else { build(); } }); }; s.append(b); }
      else s.append(main === 'desk' ? el('p', '', v('desk')[0]) : list(v(main)));
      if (C.store && ios) s.append(el('p', 'gd-note', C.store === 'local' ? v('local') : t.account));
      if (inApp || main === 'desk') { var k = el('button', 'gd-b gd-b2', t.copy); k.type = 'button'; k.onclick = function () { copy(k, t); }; s.append(k); }
      var d = el('details', 'gd-more'); d.append(el('summary', '', t.others));
      [['ios', t.iph], ['android', t.and], ['desk', t.pc]].forEach(function (p) { if (p[0] === main) return; d.append(el('h4', '', p[1])); d.append(p[0] === 'desk' ? el('p', '', v('desk')[0]) : list(v(p[0]))); });
      s.append(d);
    }
    box.append(s);
    var f = el('div', 'gd-foot'), g = el('button', 'gd-b', v('go')); g.type = 'button'; g.onclick = function () { dlg.close(); }; f.append(g);
    dlg.append(box, f);
  }
  function copy(b, t) {
    var u = location.origin + (C.path || '/');
    var ok = function () { b.textContent = t.copied; setTimeout(function () { b.textContent = t.copy; }, 1800); };
    var alt = function () { var i = el('input', 'gd-url'); i.value = u; i.readOnly = true; b.after(i); i.focus(); i.select(); };
    try { navigator.clipboard.writeText(u).then(ok, alt); } catch (e) { alt(); }
  }
  function mark() { try { localStorage.setItem(KEY, '1'); } catch (e) {} }
  function seen() { try { return localStorage.getItem(KEY) === '1'; } catch (e) { return true; } }
  function open() { if (dlg && dlg.open) return; back = document.activeElement; build(); dlg.showModal(); dlg.scrollTop = 0; var h = dlg.querySelector('.gd-t'); if (h) h.focus({ preventScroll: true }); }
  function button() {
    if (document.querySelector('.gd-btn')) return;
    var slot = document.querySelector(C.slot); if (!slot) return;
    var b = el('button', 'gd-btn' + (C.label ? ' gd-long' : ''), C.label ? C.label[lang()] || C.label.fr : '?'); b.type = 'button';
    if (!C.label) b.setAttribute('aria-label', T[lang()].open); b.title = T[lang()].open; b.setAttribute('aria-haspopup', 'dialog'); b.setAttribute('data-guide', ''); b.setAttribute('translate', 'no');
    var before = C.before && slot.querySelector(C.before);
    if (before) before.parentNode.insertBefore(b, before); else slot.appendChild(b);
  }
  addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); prompt = e; if (dlg && dlg.open) build(); });
  document.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('[data-guide]'); if (b) { e.preventDefault(); e.stopPropagation(); open(); } }, true);
  function start() {
    button();
    new MutationObserver(function () { button(); }).observe(document.body, { childList: true, subtree: true });
    if (C.auto && !seen() && !installed && (typeof C.auto !== 'function' || C.auto())) setTimeout(function () { if (!document.querySelector('dialog[open]')) open(); }, 700);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
  window.ouvrirGuide = open;
})();
