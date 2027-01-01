(function () {
  const G = window.G = window.G || {};

  const NOTE_INDEX = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  const PITCHES = { low: 150, mid: 240, high: 380 };

  let ac = null;
  let master = null;
  let sfxBus = null;
  let musicBus = null;
  let noiseBuffer = null;
  let unlocked = false;
  let lastBlip = 0;
  let currentSong = null;
  let currentName = null;
  let pendingMusic = null;
  let schedulerId = null;

  const volume = function () {
    const v = Number(G.settings && G.settings.volume);
    return isFinite(v) ? Math.max(0, Math.min(1, v)) : 0.6;
  };

  const noteFreq = function (name) {
    const m = /^([A-G])([#b]?)(-?\d)$/.exec(name);
    if (!m) return 0;
    let semi = NOTE_INDEX[m[1]];
    if (m[2] === '#') semi++;
    if (m[2] === 'b') semi--;
    const midi = 12 * (parseInt(m[3], 10) + 1) + semi;
    return 440 * Math.pow(2, (midi - 69) / 12);
  };

  const chordNotes = function (name, octave) {
    const m = /^([A-G])([#b]?)(m?)$/.exec(name);
    if (!m) return [noteFreq('C' + octave)];
    const root = noteFreq(m[1] + m[2] + octave);
    const third = m[3] === 'm' ? 3 : 4;
    return [root, root * Math.pow(2, third / 12), root * Math.pow(2, 7 / 12)];
  };

  const ensure = function () {
    if (ac) return ac;
    const Ctor = window.AudioContext || window.webkitAudioContext;
    if (!Ctor) return null;
    try {
      ac = new Ctor();
    } catch (e) {
      ac = null;
      return null;
    }
    master = ac.createGain();
    master.gain.value = volume();
    master.connect(ac.destination);
    sfxBus = ac.createGain();
    sfxBus.gain.value = 0.9;
    sfxBus.connect(master);
    noiseBuffer = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    return ac;
  };

  const ready = function () {
    return !!(ac && unlocked && ac.state === 'running');
  };

  const unlock = function () {
    if (!ensure()) return;
    if (ac.state === 'suspended' && ac.resume) {
      ac.resume().then(function () {
        unlocked = true;
        afterUnlock();
      }).catch(function () {});
    } else {
      unlocked = true;
      afterUnlock();
    }
  };

  const afterUnlock = function () {
    if (pendingMusic) {
      const name = pendingMusic;
      pendingMusic = null;
      currentName = null;
      G.Audio.music(name);
    }
  };

  const tone = function (o) {
    const t0 = ac.currentTime + (o.delay || 0);
    const dur = o.dur || 0.1;
    const osc = ac.createOscillator();
    const g = ac.createGain();
    osc.type = o.type || 'square';
    osc.frequency.setValueAtTime(Math.max(1, o.freq || 440), t0);
    if (o.freqEnd) osc.frequency.exponentialRampToValueAtTime(Math.max(1, o.freqEnd), t0 + dur);
    if (o.detune) osc.detune.setValueAtTime(o.detune, t0);
    const peak = (o.vol || 0.2);
    const attack = o.attack || 0.005;
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(peak, t0 + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g);
    g.connect(o.dest || sfxBus);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  };

  const noise = function (o) {
    const t0 = ac.currentTime + (o.delay || 0);
    const dur = o.dur || 0.1;
    const src = ac.createBufferSource();
    src.buffer = noiseBuffer;
    const filter = ac.createBiquadFilter();
    filter.type = o.filter || 'lowpass';
    filter.frequency.setValueAtTime(o.cutoff || 2000, t0);
    if (o.cutoffEnd) filter.frequency.exponentialRampToValueAtTime(o.cutoffEnd, t0 + dur);
    const g = ac.createGain();
    g.gain.setValueAtTime(o.vol || 0.2, t0);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(filter);
    filter.connect(g);
    g.connect(o.dest || sfxBus);
    src.start(t0, Math.random() * 0.5);
    src.stop(t0 + dur + 0.02);
  };

  const arp = function (notes, step, o) {
    for (let i = 0; i < notes.length; i++) {
      tone({ type: o.type || 'square', freq: noteFreq(notes[i]), dur: o.dur || step * 1.6, vol: o.vol || 0.12, delay: (o.delay || 0) + i * step });
    }
  };

  const SFX = {
    cursor: function () {
      tone({ type: 'square', freq: 880, freqEnd: 1100, dur: 0.04, vol: 0.06 });
    },
    confirm: function () {
      tone({ type: 'square', freq: 660, dur: 0.06, vol: 0.09 });
      tone({ type: 'square', freq: 990, dur: 0.1, vol: 0.09, delay: 0.05 });
    },
    cancel: function () {
      tone({ type: 'square', freq: 520, freqEnd: 220, dur: 0.12, vol: 0.08 });
    },
    hit: function () {
      noise({ dur: 0.14, vol: 0.35, cutoff: 3000, cutoffEnd: 300 });
      tone({ type: 'triangle', freq: 180, freqEnd: 50, dur: 0.15, vol: 0.3 });
    },
    crit: function () {
      noise({ dur: 0.25, vol: 0.45, cutoff: 6000, cutoffEnd: 200 });
      tone({ type: 'sawtooth', freq: 320, freqEnd: 60, dur: 0.25, vol: 0.2 });
      tone({ type: 'square', freq: 1600, freqEnd: 2400, dur: 0.08, vol: 0.08 });
    },
    magic: function () {
      for (let i = 0; i < 6; i++) tone({ type: 'sine', freq: 500 + i * 160, dur: 0.18, vol: 0.1, delay: i * 0.035 });
      tone({ type: 'triangle', freq: 300, freqEnd: 1200, dur: 0.35, vol: 0.1 });
      noise({ dur: 0.35, vol: 0.06, filter: 'highpass', cutoff: 4000 });
    },
    heal: function () {
      arp(['C5', 'E5', 'G5', 'C6', 'E6'], 0.06, { type: 'sine', vol: 0.12, dur: 0.3 });
    },
    buff: function () {
      tone({ type: 'square', freq: 300, freqEnd: 900, dur: 0.25, vol: 0.08 });
      tone({ type: 'triangle', freq: 600, freqEnd: 1500, dur: 0.3, vol: 0.08, delay: 0.08 });
    },
    debuff: function () {
      tone({ type: 'sawtooth', freq: 700, freqEnd: 140, dur: 0.35, vol: 0.09 });
      tone({ type: 'square', freq: 466, freqEnd: 110, dur: 0.35, vol: 0.05, delay: 0.04 });
    },
    step: function () {
      noise({ dur: 0.04, vol: 0.05, cutoff: 900 });
    },
    coin: function () {
      tone({ type: 'square', freq: 988, dur: 0.07, vol: 0.08 });
      tone({ type: 'square', freq: 1319, dur: 0.22, vol: 0.08, delay: 0.07 });
    },
    levelup: function () {
      arp(['C5', 'E5', 'G5', 'C6'], 0.08, { type: 'square', vol: 0.09, dur: 0.14 });
      tone({ type: 'square', freq: noteFreq('E6'), dur: 0.45, vol: 0.09, delay: 0.34 });
      tone({ type: 'triangle', freq: noteFreq('C5'), dur: 0.5, vol: 0.12, delay: 0.34 });
    },
    open: function () {
      arp(['G4', 'C5', 'E5', 'G5'], 0.05, { type: 'triangle', vol: 0.12, dur: 0.25 });
      noise({ dur: 0.1, vol: 0.06, cutoff: 1500 });
    },
    error: function () {
      tone({ type: 'square', freq: 150, dur: 0.08, vol: 0.1 });
      tone({ type: 'square', freq: 150, dur: 0.1, vol: 0.1, delay: 0.1 });
    },
    victory: function () {
      const seq = [['G4', 0], ['G4', 0.12], ['G4', 0.24], ['C5', 0.36], ['E5', 0.72], ['G5', 0.96]];
      for (const s of seq) tone({ type: 'square', freq: noteFreq(s[0]), dur: s[1] >= 0.96 ? 0.7 : 0.14, vol: 0.09, delay: s[1] });
      tone({ type: 'triangle', freq: noteFreq('C3'), dur: 1.4, vol: 0.18, delay: 0.36 });
    },
    defeat: function () {
      const seq = ['A4', 'G4', 'E4', 'C4', 'A3'];
      for (let i = 0; i < seq.length; i++) tone({ type: 'triangle', freq: noteFreq(seq[i]), dur: i === seq.length - 1 ? 1.2 : 0.3, vol: 0.14, delay: i * 0.28 });
    },
    encounter: function () {
      for (let i = 0; i < 8; i++) tone({ type: 'square', freq: 300 + (i % 2) * 400 + i * 60, dur: 0.05, vol: 0.07, delay: i * 0.045 });
      noise({ dur: 0.5, vol: 0.12, cutoff: 600, cutoffEnd: 6000, delay: 0.3 });
    },
    text: function () {
      tone({ type: 'square', freq: PITCHES.mid, dur: 0.03, vol: 0.04 });
    }
  };

  const SONGS = {
    title: {
      step: 0.2, lead: 'triangle', leadVol: 0.12, bass: 'long', drums: 'k...h...', arp: 'sine', arpVol: 0.04,
      chords: ['Am', 'F', 'C', 'G', 'Am', 'Dm', 'E', 'Am'],
      melody: 'A4 - C5 - E5 - - - F5 - E5 - C5 - - - E5 - D5 - C5 - G4 - B4 - - - D5 - - - A4 - C5 - E5 - A5 - F5 - - - E5 - D5 - E5 - - - G#4 - B4 - A4 - - - - - . .'
    },
    town: {
      step: 0.15, lead: 'square', leadVol: 0.07, bass: 'bounce', drums: 'k.h.s.h.', arp: 'triangle', arpVol: 0.04,
      chords: ['C', 'F', 'G', 'C', 'Am', 'F', 'G', 'C'],
      melody: 'E5 . G5 . C6 - G5 . A5 - G5 . F5 . A5 . G5 - D5 . B4 . D5 . E5 - - - C5 . . . C5 . E5 . A5 - G5 . F5 . A5 . C6 - A5 . B5 - A5 . G5 . F5 . E5 - D5 . C5 - . .'
    },
    field: {
      step: 0.135, lead: 'square', leadVol: 0.07, bass: 'drive', drums: 'k.hks.h.', arp: 'triangle', arpVol: 0.035,
      chords: ['D', 'G', 'A', 'D', 'Bm', 'G', 'A', 'D'],
      melody: 'D5 - F#5 - A5 - - F#5 G5 - B5 - D6 - B5 - A5 - - E5 C#5 - E5 - F#5 - - - D5 - . . B4 - D5 - F#5 - B5 - A5 - G5 - F#5 - E5 - E5 - F#5 - G5 - A5 - D6 - - - - - . .'
    },
    dungeon: {
      step: 0.22, lead: 'triangle', leadVol: 0.1, bass: 'drone', drums: 'k.......', arp: 'sine', arpVol: 0.03,
      chords: ['Em', 'Em', 'F', 'Em', 'Em', 'C', 'B', 'Em'],
      melody: 'E4 - - - . . G4 - F#4 - - - E4 - - - F4 - - - A4 - C5 - B4 - - - - - . . E5 - - - D5 - B4 - C5 - - - G4 - E4 - D#4 - - - F#4 - B4 - E4 - - - - - . .'
    },
    battle: {
      step: 0.1, lead: 'square', leadVol: 0.07, bass: 'drive', drums: 'khshkksh', arp: 'square', arpVol: 0.025,
      chords: ['Am', 'Am', 'F', 'G', 'Am', 'Am', 'Dm', 'E'],
      melody: 'A5 . A5 . E5 . A5 C6 B5 . A5 . G5 . E5 . F5 . A5 . C6 - A5 . G5 . B5 . D6 - B5 . A5 . A5 . E6 . D6 C6 B5 . C6 . A5 - - . F5 - A5 - D6 - C6 - B5 - G#5 - E5 - - .'
    },
    boss: {
      step: 0.095, lead: 'sawtooth', leadVol: 0.05, bass: 'drive', drums: 'kkshkksh', arp: 'square', arpVol: 0.025,
      chords: ['Dm', 'Dm', 'Bb', 'Bb', 'Gm', 'Gm', 'A', 'A'],
      melody: 'D5 D5 . F5 . D5 A5 . G#5 . A5 . F5 E5 D5 . D5 . F5 . Bb5 - A5 . F5 - D5 - Bb4 - . . G5 . G5 . Bb5 . D6 . C6 . Bb5 . A5 . G5 . A5 - - - C#6 - - - E6 - D6 - C#6 - A5 -'
    },
    final: {
      step: 0.12, lead: 'sawtooth', leadVol: 0.05, bass: 'drive', drums: 'k.hsk.hs', arp: 'triangle', arpVol: 0.04,
      chords: ['Cm', 'Ab', 'Eb', 'Bb', 'Cm', 'Ab', 'Fm', 'G'],
      melody: 'C5 - - Eb5 G5 - C6 - Ab5 - G5 - Eb5 - C5 - Bb5 - - G5 Eb5 - G5 - D5 - F5 - Bb5 - - - C6 - - Bb5 G5 - Eb5 - Ab5 - - - C6 - Eb6 - F5 - Ab5 - C6 - Ab5 - B5 - - - D6 - G5 -'
    }
  };

  const compile = function (def) {
    const tokens = def.melody.split(/\s+/);
    const events = [];
    for (let i = 0; i < tokens.length; i++) {
      const tk = tokens[i];
      if (tk === '-' || tk === '.') continue;
      let len = 1;
      while (i + len < tokens.length && tokens[i + len] === '-') len++;
      events[i] = { freq: noteFreq(tk), len: len };
    }
    const chords = def.chords.map(function (c) {
      return { bass: chordNotes(c, 2), arp: chordNotes(c, 4) };
    });
    return { def: def, events: events, length: tokens.length, chords: chords };
  };

  const drum = function (kind, t, bus) {
    const now = ac.currentTime;
    const delay = Math.max(0, t - now);
    if (kind === 'k') {
      tone({ type: 'sine', freq: 140, freqEnd: 40, dur: 0.16, vol: 0.35, delay: delay, dest: bus });
    } else if (kind === 's') {
      noise({ dur: 0.12, vol: 0.14, filter: 'bandpass', cutoff: 1800, delay: delay, dest: bus });
      tone({ type: 'triangle', freq: 220, freqEnd: 120, dur: 0.08, vol: 0.08, delay: delay, dest: bus });
    } else if (kind === 'h') {
      noise({ dur: 0.035, vol: 0.05, filter: 'highpass', cutoff: 7000, delay: delay, dest: bus });
    }
  };

  const playStep = function (song, index, t) {
    const def = song.def;
    const bus = song.bus;
    const delay = Math.max(0, t - ac.currentTime);
    const ev = song.events[index];
    const bar = Math.floor(index / 8) % song.chords.length;
    const pos = index % 8;
    const chord = song.chords[bar];
    if (ev && ev.freq) {
      tone({ type: def.lead, freq: ev.freq, dur: def.step * ev.len * 0.95, vol: def.leadVol, attack: 0.01, delay: delay, dest: bus });
      if (def.lead === 'square') tone({ type: 'square', freq: ev.freq, detune: 8, dur: def.step * ev.len * 0.9, vol: def.leadVol * 0.35, delay: delay + 0.01, dest: bus });
    }
    const root = chord.bass[0];
    const fifth = chord.bass[2];
    if (def.bass === 'long') {
      if (pos === 0) tone({ type: 'triangle', freq: root, dur: def.step * 4, vol: 0.18, delay: delay, dest: bus });
      if (pos === 4) tone({ type: 'triangle', freq: fifth, dur: def.step * 4, vol: 0.15, delay: delay, dest: bus });
    } else if (def.bass === 'bounce') {
      if (pos % 2 === 0) tone({ type: 'triangle', freq: pos % 4 === 0 ? root : fifth, dur: def.step * 1.6, vol: 0.2, delay: delay, dest: bus });
    } else if (def.bass === 'drone') {
      if (pos === 0) tone({ type: 'triangle', freq: root / 2, dur: def.step * 8, vol: 0.22, attack: 0.1, delay: delay, dest: bus });
      if (pos === 0) tone({ type: 'sine', freq: root, dur: def.step * 8, vol: 0.08, attack: 0.3, delay: delay, dest: bus });
    } else {
      tone({ type: 'triangle', freq: pos % 2 === 0 ? root : root * 2, dur: def.step * 0.9, vol: 0.2, delay: delay, dest: bus });
    }
    if (def.arp) {
      tone({ type: def.arp, freq: chord.arp[pos % 3], dur: def.step * 0.8, vol: def.arpVol, delay: delay, dest: bus });
    }
    const dk = def.drums.charAt(pos % def.drums.length);
    if (dk !== '.') drum(dk, t, bus);
  };

  const tick = function () {
    if (!ac || !master) return;
    master.gain.setTargetAtTime(volume(), ac.currentTime, 0.05);
    if (!currentSong || !ready()) return;
    const song = currentSong;
    while (song.nextTime < ac.currentTime + 0.15) {
      if (song.nextTime < ac.currentTime - 0.3) song.nextTime = ac.currentTime + 0.02;
      try {
        playStep(song, song.index, song.nextTime);
      } catch (e) {
        song.index = 0;
      }
      song.nextTime += song.def.step;
      song.index = (song.index + 1) % song.length;
    }
  };

  const ensureScheduler = function () {
    if (schedulerId) return;
    schedulerId = setInterval(tick, 25);
  };

  const fadeOutBus = function (bus, time) {
    if (!bus) return;
    const t = ac.currentTime;
    bus.gain.cancelScheduledValues(t);
    bus.gain.setValueAtTime(bus.gain.value, t);
    bus.gain.linearRampToValueAtTime(0, t + time);
    setTimeout(function () {
      try {
        bus.disconnect();
      } catch (e) {
        return;
      }
    }, time * 1000 + 600);
  };

  G.Audio = {
    songs: Object.keys(SONGS),

    unlock: unlock,

    sfx: function (name) {
      if (!ready()) return;
      const fn = SFX[name];
      if (!fn) return;
      try {
        master.gain.setValueAtTime(volume(), ac.currentTime);
        fn();
      } catch (e) {
        return;
      }
    },

    blip: function (pitch) {
      if (!ready()) return;
      const t = ac.currentTime;
      if (t - lastBlip < 0.035) return;
      lastBlip = t;
      let freq = typeof pitch === 'number' ? pitch : PITCHES[pitch] || PITCHES.mid;
      freq *= 1 + (Math.random() * 0.08 - 0.04);
      try {
        tone({ type: 'square', freq: freq, dur: 0.035, vol: 0.045 });
      } catch (e) {
        return;
      }
    },

    music: function (name) {
      if (!SONGS[name]) return;
      if (currentName === name && (currentSong || pendingMusic === name)) return;
      currentName = name;
      if (!ready()) {
        pendingMusic = name;
        return;
      }
      if (currentSong) fadeOutBus(currentSong.bus, 0.4);
      const song = compile(SONGS[name]);
      song.bus = ac.createGain();
      song.bus.gain.setValueAtTime(0, ac.currentTime);
      song.bus.gain.linearRampToValueAtTime(0.55, ac.currentTime + 0.5);
      song.bus.connect(master);
      song.index = 0;
      song.nextTime = ac.currentTime + 0.08;
      currentSong = song;
      musicBus = song.bus;
      ensureScheduler();
    },

    stopMusic: function (fadeTime) {
      pendingMusic = null;
      currentName = null;
      if (currentSong && ac) fadeOutBus(currentSong.bus, fadeTime > 0 ? fadeTime : 0.3);
      currentSong = null;
      musicBus = null;
    },

    currentMusic: function () {
      return currentName;
    },

    setVolume: function (v) {
      if (G.settings) G.settings.volume = Math.max(0, Math.min(1, Number(v) || 0));
      if (ac && master) master.gain.setValueAtTime(volume(), ac.currentTime);
    },

    isReady: ready
  };

  const gesture = function () {
    if (!unlocked || (ac && ac.state !== 'running')) unlock();
  };

  window.addEventListener('keydown', gesture, true);
  window.addEventListener('mousedown', gesture, true);
  window.addEventListener('touchstart', gesture, true);
  document.addEventListener('visibilitychange', function () {
    if (!ac) return;
    if (document.hidden) {
      if (ac.suspend) ac.suspend().catch(function () {});
    } else if (unlocked && ac.resume) {
      ac.resume().catch(function () {});
    }
  });
})();
