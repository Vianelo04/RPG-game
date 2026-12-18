extends Node

const RATE := 16000
const GAIN := 0.55

const SONGS := {
	"title": {"step": 0.2, "lead": "triangle", "lead_vol": 0.12, "bass": "long", "drums": "k...h...", "arp": "sine", "arp_vol": 0.04,
		"chords": ["Am", "F", "C", "G", "Am", "Dm", "E", "Am"],
		"melody": "A4 - C5 - E5 - - - F5 - E5 - C5 - - - E5 - D5 - C5 - G4 - B4 - - - D5 - - - A4 - C5 - E5 - A5 - F5 - - - E5 - D5 - E5 - - - G#4 - B4 - A4 - - - - - . ."},
	"town": {"step": 0.15, "lead": "square", "lead_vol": 0.07, "bass": "bounce", "drums": "k.h.s.h.", "arp": "triangle", "arp_vol": 0.04,
		"chords": ["C", "F", "G", "C", "Am", "F", "G", "C"],
		"melody": "E5 . G5 . C6 - G5 . A5 - G5 . F5 . A5 . G5 - D5 . B4 . D5 . E5 - - - C5 . . . C5 . E5 . A5 - G5 . F5 . A5 . C6 - A5 . B5 - A5 . G5 . F5 . E5 - D5 . C5 - . ."},
	"field": {"step": 0.135, "lead": "square", "lead_vol": 0.07, "bass": "drive", "drums": "k.hks.h.", "arp": "triangle", "arp_vol": 0.035,
		"chords": ["D", "G", "A", "D", "Bm", "G", "A", "D"],
		"melody": "D5 - F#5 - A5 - - F#5 G5 - B5 - D6 - B5 - A5 - - E5 C#5 - E5 - F#5 - - - D5 - . . B4 - D5 - F#5 - B5 - A5 - G5 - F#5 - E5 - E5 - F#5 - G5 - A5 - D6 - - - - - . ."},
	"dungeon": {"step": 0.22, "lead": "triangle", "lead_vol": 0.1, "bass": "drone", "drums": "k.......", "arp": "sine", "arp_vol": 0.03,
		"chords": ["Em", "Em", "F", "Em", "Em", "C", "B", "Em"],
		"melody": "E4 - - - . . G4 - F#4 - - - E4 - - - F4 - - - A4 - C5 - B4 - - - - - . . E5 - - - D5 - B4 - C5 - - - G4 - E4 - D#4 - - - F#4 - B4 - E4 - - - - - . ."},
	"battle": {"step": 0.1, "lead": "square", "lead_vol": 0.07, "bass": "drive", "drums": "khshkksh", "arp": "square", "arp_vol": 0.025,
		"chords": ["Am", "Am", "F", "G", "Am", "Am", "Dm", "E"],
		"melody": "A5 . A5 . E5 . A5 C6 B5 . A5 . G5 . E5 . F5 . A5 . C6 - A5 . G5 . B5 . D6 - B5 . A5 . A5 . E6 . D6 C6 B5 . C6 . A5 - - . F5 - A5 - D6 - C6 - B5 - G#5 - E5 - - ."},
	"boss": {"step": 0.095, "lead": "sawtooth", "lead_vol": 0.05, "bass": "drive", "drums": "kkshkksh", "arp": "square", "arp_vol": 0.025,
		"chords": ["Dm", "Dm", "Bb", "Bb", "Gm", "Gm", "A", "A"],
		"melody": "D5 D5 . F5 . D5 A5 . G#5 . A5 . F5 E5 D5 . D5 . F5 . Bb5 - A5 . F5 - D5 - Bb4 - . . G5 . G5 . Bb5 . D6 . C6 . Bb5 . A5 . G5 . A5 - - - C#6 - - - E6 - D6 - C#6 - A5 -"},
	"final": {"step": 0.12, "lead": "sawtooth", "lead_vol": 0.05, "bass": "drive", "drums": "k.hsk.hs", "arp": "triangle", "arp_vol": 0.04,
		"chords": ["Cm", "Ab", "Eb", "Bb", "Cm", "Ab", "Fm", "G"],
		"melody": "C5 - - Eb5 G5 - C6 - Ab5 - G5 - Eb5 - C5 - Bb5 - - G5 Eb5 - G5 - D5 - F5 - Bb5 - - - C6 - - Bb5 G5 - Eb5 - Ab5 - - - C6 - Eb6 - F5 - Ab5 - C6 - Ab5 - B5 - - - D6 - G5 -"},
	"sad": {"step": 0.26, "lead": "triangle", "lead_vol": 0.11, "bass": "long", "drums": "........", "arp": "sine", "arp_vol": 0.035,
		"chords": ["Am", "F", "C", "E", "Am", "Dm", "F", "E"],
		"melody": "A4 - - - C5 - B4 - A4 - - - E4 - - - F4 - - - A4 - G4 - E4 - - - - - . . A4 - - - C5 - D5 - E5 - - - C5 - A4 - F4 - - - E4 - D4 - E4 - - - G#4 - - -"},
}

var _players: Array[AudioStreamPlayer] = []
var _active := 0
var _current := ""
var _cache: Dictionary = {}
var _thread: Thread
var _baking := ""
var _pending := ""


func _ready() -> void:
	process_mode = Node.PROCESS_MODE_ALWAYS
	for i in 2:
		var p := AudioStreamPlayer.new()
		p.bus = "Music" if AudioServer.get_bus_index("Music") >= 0 else "Master"
		p.volume_db = -80.0
		add_child(p)
		_players.append(p)


func _exit_tree() -> void:
	if _thread and _thread.is_started():
		_thread.wait_to_finish()
	for p in _players:
		p.stop()
		p.stream = null
	_cache.clear()


func current() -> String:
	return _current


func has_song(song: String) -> bool:
	return SONGS.has(song)


func play(song: String) -> void:
	if not SONGS.has(song):
		return
	if song == _current:
		return
	_current = song
	if _cache.has(song):
		_start(song)
		return
	_pending = song
	_bake_next()


func stop(fade: float = 0.3) -> void:
	_current = ""
	_pending = ""
	for p in _players:
		_fade_player(p, -80.0, maxf(0.01, fade), true)


func _bake_next() -> void:
	if _baking != "" or _pending == "":
		return
	if _cache.has(_pending):
		var s := _pending
		_pending = ""
		if s == _current:
			_start(s)
		return
	if _thread and _thread.is_started():
		_thread.wait_to_finish()
	_baking = _pending
	_pending = ""
	_thread = Thread.new()
	_thread.start(_bake_thread.bind(_baking))


func _bake_thread(song: String) -> void:
	var wav := render(song)
	_on_baked.call_deferred(song, wav)


func _on_baked(song: String, wav: AudioStreamWAV) -> void:
	if _thread and _thread.is_started():
		_thread.wait_to_finish()
	_cache[song] = wav
	_baking = ""
	if song == _current:
		_start(song)
	if _pending != "" and _pending != song:
		_bake_next()


func _start(song: String) -> void:
	var old := _players[_active]
	_active = 1 - _active
	var p := _players[_active]
	_fade_player(old, -80.0, 0.4, true)
	p.stream = _cache[song]
	p.volume_db = -40.0
	p.play()
	_fade_player(p, 0.0, 0.5, false)


func _fade_player(p: AudioStreamPlayer, db: float, time: float, stop_after: bool) -> void:
	if not p.playing and stop_after:
		return
	var tw := create_tween()
	tw.set_ignore_time_scale(true)
	tw.tween_property(p, "volume_db", db, time)
	if stop_after:
		tw.tween_callback(func():
			if p != _players[_active] or _current == "":
				p.stop())


static func chord_notes(chord: String, octave: int) -> Array:
	var m := chord
	var minor := m.ends_with("m")
	if minor:
		m = m.substr(0, m.length() - 1)
	var root := Sfx.note_freq(m + str(octave))
	if root <= 0.0:
		root = Sfx.note_freq("C" + str(octave))
	var third := 3.0 if minor else 4.0
	return [root, root * pow(2.0, third / 12.0), root * pow(2.0, 7.0 / 12.0)]


static func render(song: String) -> AudioStreamWAV:
	var def: Dictionary = SONGS[song]
	var tokens: PackedStringArray = str(def["melody"]).split(" ", false)
	var length := tokens.size()
	var step: float = def["step"]
	var buf := Sfx.buffer(step * length, RATE)
	var chords := []
	for c in def["chords"]:
		chords.append({"bass": chord_notes(c, 2), "arp": chord_notes(c, 4)})
	var drums: String = def["drums"]
	for i in length:
		var t := i * step
		var tk := tokens[i]
		var bar := int(floor(i / 8.0)) % chords.size()
		var pos := i % 8
		var chord: Dictionary = chords[bar]
		if tk != "-" and tk != ".":
			var ln := 1
			while i + ln < length and tokens[i + ln] == "-":
				ln += 1
			var f := Sfx.note_freq(tk)
			if f > 0.0:
				Sfx.tone(buf, RATE, {"type": def["lead"], "freq": f, "dur": step * ln * 0.95, "vol": def["lead_vol"], "attack": 0.01, "delay": t}, true)
				if def["lead"] == "square":
					Sfx.tone(buf, RATE, {"type": "square", "freq": f, "detune": 8.0, "dur": step * ln * 0.9, "vol": float(def["lead_vol"]) * 0.35, "delay": t + 0.01}, true)
		var root: float = chord["bass"][0]
		var fifth: float = chord["bass"][2]
		match str(def["bass"]):
			"long":
				if pos == 0:
					Sfx.tone(buf, RATE, {"type": "triangle", "freq": root, "dur": step * 4, "vol": 0.18, "delay": t}, true)
				if pos == 4:
					Sfx.tone(buf, RATE, {"type": "triangle", "freq": fifth, "dur": step * 4, "vol": 0.15, "delay": t}, true)
			"bounce":
				if pos % 2 == 0:
					Sfx.tone(buf, RATE, {"type": "triangle", "freq": root if pos % 4 == 0 else fifth, "dur": step * 1.6, "vol": 0.2, "delay": t}, true)
			"drone":
				if pos == 0:
					Sfx.tone(buf, RATE, {"type": "triangle", "freq": root / 2.0, "dur": step * 8, "vol": 0.22, "attack": 0.1, "delay": t}, true)
					Sfx.tone(buf, RATE, {"type": "sine", "freq": root, "dur": step * 8, "vol": 0.08, "attack": 0.3, "delay": t}, true)
			_:
				Sfx.tone(buf, RATE, {"type": "triangle", "freq": root if pos % 2 == 0 else root * 2.0, "dur": step * 0.9, "vol": 0.2, "delay": t}, true)
		if def.has("arp"):
			Sfx.tone(buf, RATE, {"type": def["arp"], "freq": chord["arp"][pos % 3], "dur": step * 0.8, "vol": def["arp_vol"], "delay": t}, true)
		var dk := drums.substr(pos % drums.length(), 1)
		if dk == "k":
			Sfx.tone(buf, RATE, {"type": "sine", "freq": 140, "freq_end": 40, "dur": 0.16, "vol": 0.35, "delay": t}, true)
		elif dk == "s":
			Sfx.noise(buf, RATE, {"dur": 0.12, "vol": 0.14, "filter": "bandpass", "cutoff": 1800, "delay": t}, true)
			Sfx.tone(buf, RATE, {"type": "triangle", "freq": 220, "freq_end": 120, "dur": 0.08, "vol": 0.08, "delay": t}, true)
		elif dk == "h":
			Sfx.noise(buf, RATE, {"dur": 0.035, "vol": 0.05, "filter": "highpass", "cutoff": 7000, "delay": t}, true)
	for i in buf.size():
		buf[i] *= GAIN
	return Sfx.to_wav(buf, RATE, true)
