/* ConTI News · prévia: efeito "vire a página".
   Qualquer elemento com data-ir="site-xxx.html" vira a folha (animação + som de papel) e abre a página.
   A própria página gira presa pela margem esquerda, com sombra, como num jornal; nada é copiado nem recarregado. */
(function () {
  var reduz = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var css = document.createElement('style');
  css.textContent =
    '[data-ir]{cursor:pointer}' +
    'html.virando{overflow:hidden;background:#CFC5B1}' +
    '#cn-sombra{position:fixed;inset:0;z-index:2147483647;pointer-events:none;opacity:0;transition:opacity .8s ease-in;' +
    '  background:linear-gradient(90deg,rgba(26,26,26,.55),rgba(26,26,26,.12) 45%,rgba(26,26,26,0) 70%)}' +
    'html.virando #cn-sombra.on{opacity:1}';
  document.head.appendChild(css);

  // Som da folha virando: arquivo MP3 do projeto (sons/virar-pagina.mp3), pré-carregado.
  var audio = null;
  try {
    audio = new Audio('sons/virar-pagina.mp3');
    audio.preload = 'auto';
    audio.volume = 0.7;
    audio.load();
  } catch (e) { audio = null; }
  function som() {
    try {
      if (!audio) return;
      audio.currentTime = 0;
      var p = audio.play();
      if (p && p.catch) p.catch(function () {});
    } catch (e) {}
  }

  function vai(url) {
    try { if (window.parent !== window) window.parent.postMessage({ conti: url }, '*'); } catch (e) {}
    location.href = url;
  }

  function vira(url) {
    var html = document.documentElement, b = document.body;
    if (html.classList.contains('virando')) return;
    som();
    if (reduz) { setTimeout(function () { vai(url); }, 200); return; }
    var y = window.scrollY, h = window.innerHeight;
    html.classList.add('virando');
    var sombra = document.createElement('div'); sombra.id = 'cn-sombra'; html.appendChild(sombra);
    b.style.transformOrigin = '0px ' + (y + h / 2) + 'px';
    b.style.transition = 'transform .8s cubic-bezier(.5,.02,.6,.9), filter .8s ease-in';
    b.style.willChange = 'transform';
    requestAnimationFrame(function () { requestAnimationFrame(function () {
      b.style.transform = 'perspective(2400px) rotateY(-100deg) skewY(-1.5deg)';
      b.style.filter = 'brightness(.78)';
      sombra.classList.add('on');
    }); });
    setTimeout(function () { vai(url); }, 760);
  }

  document.addEventListener('click', function (e) {
    var el = e.target.closest && e.target.closest('[data-ir]');
    if (!el) return;
    e.preventDefault();
    vira(el.getAttribute('data-ir'));
  });
  // Menu do celular: o ☰ abre e fecha a lista de páginas.
  var cssMenu = document.createElement('style');
  cssMenu.textContent =
    '@media (max-width:760px){' +
    'nav .ham{cursor:pointer;-webkit-user-select:none;user-select:none}' +
    'nav.aberto{flex-direction:column;align-items:flex-start}' +
    'nav.aberto span{display:block !important;padding:7px 0}' +
    'nav.aberto .ham{margin-bottom:4px}}';
  document.head.appendChild(cssMenu);
  [].forEach.call(document.querySelectorAll('nav .ham'), function (h) {
    h.setAttribute('role', 'button'); h.setAttribute('tabindex', '0'); h.setAttribute('aria-expanded', 'false');
  });
  function alternaMenu(h) {
    var nav = h.parentNode, aberto = nav.classList.toggle('aberto');
    h.setAttribute('aria-expanded', String(aberto));
  }
  document.addEventListener('click', function (e) {
    var h = e.target.closest && e.target.closest('nav .ham');
    if (h) alternaMenu(h);
  });
  document.addEventListener('keydown', function (e) {
    var h = e.target.closest && e.target.closest('nav .ham');
    if (h && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); alternaMenu(h); }
  });

  // Ao voltar pelo histórico, a página pode vir do cache ainda "virada".
  window.addEventListener('pageshow', function (e) {
    if (e.persisted) location.reload();
  });
})();
