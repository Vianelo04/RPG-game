(function () {
  const G = window.G = window.G || {};

  const LoadingScene = function () {
    let t = 0;
    return {
      name: 'Loading',
      opaque: true,
      update: function (dt) {
        t += dt;
        if (G.Scenes && typeof G.Scenes.Title === 'function') {
          G.Engine.replace(G.Scenes.Title());
        }
      },
      draw: function (ctx) {
        ctx.fillStyle = '#0d0b1e';
        ctx.fillRect(0, 0, G.W, G.H);
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = '#ffcf6e';
        ctx.font = 'bold 28px "Trebuchet MS", sans-serif';
        ctx.fillText('Aurora de Cinzas', G.W / 2, G.H / 2 - 16);
        ctx.fillStyle = '#9fd8d0';
        ctx.font = 'bold 12px "Trebuchet MS", sans-serif';
        const dots = '.'.repeat(1 + Math.floor(t * 2) % 3);
        const label = typeof G.t === 'function' ? G.t('loading') : 'loading';
        ctx.fillText((label && label !== 'loading' ? label : 'loading') + dots, G.W / 2, G.H / 2 + 18);
      }
    };
  };

  const boot = function () {
    const canvas = document.getElementById('game');
    if (G.Save && typeof G.Save.loadSettings === 'function') {
      try {
        G.Save.loadSettings();
      } catch (e) {
        if (window.console) console.error(e);
      }
    }
    if (G.i18n && typeof G.i18n.setLang === 'function') {
      try {
        G.i18n.setLang(G.settings.lang);
      } catch (e) {
        if (window.console) console.error(e);
      }
    }
    document.documentElement.lang = G.settings.lang || 'pt';
    G.Engine.init(canvas);
    let first = null;
    if (G.Scenes && typeof G.Scenes.Title === 'function') {
      try {
        first = G.Scenes.Title();
      } catch (e) {
        G.Engine.error('Title', e);
      }
    }
    G.Engine.push(first || LoadingScene());
    G.Engine.start();
    canvas.addEventListener('click', function () {
      canvas.focus();
    });
    canvas.focus();
  };

  G.LoadingScene = LoadingScene;

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
