(function(){
  var G = window.G = window.G || {};
  G.LANG = G.LANG || {};

  const langs = [
    { code: 'pt', name: 'Português' },
    { code: 'en', name: 'English' },
    { code: 'it', name: 'Italiano' },
    { code: 'es', name: 'Español' },
    { code: 'ja', name: '日本語' }
  ];

  const isSupported = (code) => langs.some((l) => l.code === code);

  const interpolate = (str, params) => {
    if (!params) return str;
    return str.replace(/\{(\w+)\}/g, (match, name) => {
      if (Object.prototype.hasOwnProperty.call(params, name) && params[name] !== undefined && params[name] !== null) {
        return String(params[name]);
      }
      return match;
    });
  };

  G.i18n = {
    lang: (G.settings && isSupported(G.settings.lang)) ? G.settings.lang : 'pt',
    langs: langs,
    setLang(code) {
      if (!isSupported(code)) return false;
      this.lang = code;
      if (G.settings) G.settings.lang = code;
      return true;
    },
    has(key) {
      const cur = G.LANG[this.lang];
      return !!((cur && key in cur) || (G.LANG.en && key in G.LANG.en));
    },
    nextLang(dir) {
      const step = dir < 0 ? -1 : 1;
      const idx = langs.findIndex((l) => l.code === this.lang);
      const next = langs[(idx + step + langs.length) % langs.length].code;
      this.setLang(next);
      return next;
    },
    langName(code) {
      const found = langs.find((l) => l.code === (code || this.lang));
      return found ? found.name : String(code || '');
    }
  };

  G.t = function(key, params) {
    if (key === undefined || key === null) return '';
    const k = String(key);
    const cur = G.LANG[G.i18n.lang];
    let str;
    if (cur && typeof cur[k] === 'string') {
      str = cur[k];
    } else if (G.LANG.en && typeof G.LANG.en[k] === 'string') {
      str = G.LANG.en[k];
    } else {
      str = k;
    }
    return interpolate(str, params);
  };

  G.tr = function(obj, params) {
    if (obj === undefined || obj === null) return '';
    if (typeof obj === 'string') return G.t(obj, params);
    if (typeof obj === 'number' || typeof obj === 'boolean') return String(obj);
    if (typeof obj !== 'object') return '';
    const lang = G.i18n.lang;
    let str = obj[lang];
    if (typeof str !== 'string' || str === '') str = obj.en;
    if (typeof str !== 'string' || str === '') str = obj.pt;
    if (typeof str !== 'string' || str === '') {
      const keys = Object.keys(obj);
      str = '';
      for (let i = 0; i < keys.length; i++) {
        if (typeof obj[keys[i]] === 'string' && obj[keys[i]] !== '') {
          str = obj[keys[i]];
          break;
        }
      }
    }
    return interpolate(str, params);
  };
})();
