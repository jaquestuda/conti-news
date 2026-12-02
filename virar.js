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

  // volta = true: a folha gira presa pela margem direita (gesto de voltar a página).
  function vira(url, volta) {
    var html = document.documentElement, b = document.body;
    if (html.classList.contains('virando')) return;
    som();
    if (reduz) { setTimeout(function () { vai(url); }, 200); return; }
    var y = window.scrollY, h = window.innerHeight;
    html.classList.add('virando');
    var sombra = document.createElement('div'); sombra.id = 'cn-sombra'; html.appendChild(sombra);
    if (volta) sombra.style.transform = 'scaleX(-1)';
    b.style.transformOrigin = (volta ? b.offsetWidth + 'px ' : '0px ') + (y + h / 2) + 'px';
    b.style.transition = 'transform .8s cubic-bezier(.5,.02,.6,.9), filter .8s ease-in';
    b.style.willChange = 'transform';
    requestAnimationFrame(function () { requestAnimationFrame(function () {
      b.style.transform = volta ? 'perspective(2400px) rotateY(100deg) skewY(1.5deg)'
                                : 'perspective(2400px) rotateY(-100deg) skewY(-1.5deg)';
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

  // Gesto no celular: deslizar da direita para a esquerda avança; da esquerda para a direita volta.
  // Só conta um deslize rápido e claramente horizontal, então a rolagem vertical da leitura segue normal.
  // Toques dentro dos quadros e jogos (iframes) ficam com eles e não viram a página.
  var ORDEM = ['site-capa.html', 'site-expediente.html', 'site-caderno-1.html', 'site-caderno-2.html', 'site-caderno-3.html',
               'site-caderno-4.html', 'site-caderno-5.html', 'site-caderno-6.html', 'site-editorial.html'];
  var atual = location.pathname.split('/').pop() || 'index.html';
  if (atual === 'index.html') atual = 'site-capa.html';
  var pos = ORDEM.indexOf(atual);
  if (pos >= 0) {
    // Deixa o gesto horizontal com a página (sem cancelar o toque), para o som poder tocar ao soltar o dedo.
    var cssGesto = document.createElement('style');
    cssGesto.textContent = 'html{touch-action:pan-y pinch-zoom}';
    document.head.appendChild(cssGesto);
    var t0 = null;
    document.addEventListener('touchstart', function (e) {
      var t = e.touches[0], w = window.innerWidth;
      // Ignora vários dedos, zoom ativo e toques colados à borda (gesto de voltar do próprio navegador).
      if (e.touches.length !== 1 || (window.visualViewport && visualViewport.scale > 1.01) || t.clientX < 20 || t.clientX > w - 20) { t0 = null; return; }
      t0 = { x: t.clientX, y: t.clientY, t: Date.now() };
    }, { passive: true });
    document.addEventListener('touchmove', function (e) {
      if (t0 && e.touches.length !== 1) t0 = null;
    }, { passive: true });
    document.addEventListener('touchend', function (e) {
      if (!t0) return;
      var t = e.changedTouches[0], dx = t.clientX - t0.x, dy = t.clientY - t0.y, dt = Date.now() - t0.t;
      t0 = null;
      if (dt > 700 || Math.abs(dx) < Math.max(60, window.innerWidth * 0.18) || Math.abs(dx) < Math.abs(dy) * 1.8) return;
      if (dx < 0) vira(ORDEM[(pos + 1) % ORDEM.length]);   // da direita para a esquerda: próxima (depois do Editorial, a Capa)
      else if (pos > 0) vira(ORDEM[pos - 1], true);        // da esquerda para a direita: anterior
    }, { passive: true });
    document.addEventListener('touchcancel', function () { t0 = null; }, { passive: true });
  }
})();

/* Efeito de máquina de escrever nas citações de abertura marcadas com a classe "digita".
   O texto completo continua no lugar (invisível) e segura o espaço; por cima, a mesma frase aparece letra a letra.
   Leitores de tela leem o texto completo. Sem JavaScript, ou com "reduzir movimento", a frase aparece inteira. */
(function () {
  var ps = [].slice.call(document.querySelectorAll('.q.digita'));
  if (!ps.length) return;
  var reduz = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduz || !('IntersectionObserver' in window)) return;
  var css = document.createElement('style');
  css.textContent =
    '.q.digita{position:relative}' +
    '.q.digita .dg-base{color:transparent}' +
    '.q.digita .dg-tela{display:block;position:absolute;top:0;left:0;right:0;padding-left:inherit;pointer-events:none}' +
    '.q.digita .dg-cur{display:inline-block;width:.09em;height:1.05em;margin:0 -.13em 0 .04em;vertical-align:-.18em;background:#991B1B;animation:dgPisca .75s steps(1) infinite}' +
    '@keyframes dgPisca{50%{opacity:0}}';
  document.head.appendChild(css);
  ps.forEach(function (p) {
    var no = p.firstChild;
    if (!no || no.nodeType !== 3) return;
    var texto = no.nodeValue;
    var base = document.createElement('span'); base.className = 'dg-base'; base.textContent = texto;
    var tela = document.createElement('span'); tela.className = 'dg-tela'; tela.setAttribute('aria-hidden', 'true');
    var vis = document.createElement('span'), cur = document.createElement('span'); cur.className = 'dg-cur';
    tela.appendChild(vis); tela.appendChild(cur);
    p.replaceChild(base, no); p.insertBefore(tela, base);
    var passo = Math.max(14, Math.min(36, 5200 / texto.length)), i = 0;
    function tecla() {
      i++; vis.textContent = texto.slice(0, i);
      if (i >= texto.length) {
        setTimeout(function () { base.style.color = 'inherit'; if (tela.parentNode) tela.parentNode.removeChild(tela); }, 1400);
        return;
      }
      var c = texto.charAt(i - 1);
      setTimeout(tecla, passo * (c === ',' ? 5 : c === '.' || c === ':' ? 8 : 1));
    }
    var obs = new IntersectionObserver(function (es) {
      if (es[0].isIntersecting) { obs.disconnect(); setTimeout(tecla, 350); }
    }, { threshold: 0.35 });
    obs.observe(p);
  });
})();
