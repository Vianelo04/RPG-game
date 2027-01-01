extends Node

const RATE := 22050
const POOL := 10
const NOTE_INDEX := {"C": 0, "D": 2, "E": 4, "F": 5, "G": 7, "A": 9, "B": 11}
const PITCHES := {"low": 150.0, "mid": 240.0, "high": 380.0}
const NAMES := ["cursor", "confirm", "cancel", "hit", "crit", "magic", "heal", "buff", "debuff", "step", "coin", "levelup", "open", "error", "victory", "defeat", "encounter", "text"]

var _cache: Dictionary = {}
var _players: Array[AudioStreamPlayer] = []
var _next := 0
var _last_blip := 0.0
var _blip_stream: AudioStreamWAV


func _ready() -> void:
	process_mode = Node.PROCESS_MODE_ALWAYS
	for i in POOL:
		var p := AudioStreamPlayer.new()
		p.bus = "SFX" if AudioServer.get_bus_index("SFX") >= 0 else "Master"
		add_child(p)
		_players.append(p)


func _exit_tree() -> void:
	for p in _players:
		p.stop()
		p.stream = null
	_cache.clear()
	_blip_stream = null


static func note_freq(n: String) -> float:
	if n.length() < 2:
		return 0.0
	var letter := n.substr(0, 1)
	if not NOTE_INDEX.has(letter):
		return 0.0
	var semi: int = NOTE_INDEX[letter]
	var rest := n.substr(1)
	if rest.begins_with("#"):
		semi += 1
		rest = rest.substr(1)
	elif rest.begins_with("b"):
		semi -= 1
		rest = rest.substr(1)
	if not rest.is_valid_int():
		return 0.0
	var midi := 12 * (int(rest) + 1) + semi
	return 440.0 * pow(2.0, float(midi - 69) / 12.0)


static func osc(kind: String, phase: float) -> float:
	var p := phase - floorf(phase)
	match kind:
		"square":
			return 1.0 if p < 0.5 else -1.0
		"triangle":
			return 4.0 * absf(p - 0.5) - 1.0
		"sawtooth":
			return 2.0 * p - 1.0
		_:
			return sin(p * TAU)


static func tone(buf: PackedFloat32Array, rate: int, o: Dictionary, wrap: bool = false) -> void:
	var start := int(float(o.get("delay", 0.0)) * rate)
	var dur := float(o.get("dur", 0.1))
	var n := int(dur * rate)
	if n <= 0:
		return
	var freq := maxf(1.0, float(o.get("freq", 440.0)))
	if o.has("detune"):
		freq *= pow(2.0, float(o["detune"]) / 1200.0)
	var fend := maxf(1.0, float(o.get("freq_end", freq)))
	var fmul := pow(fend / freq, 1.0 / float(n))
	var peak := float(o.get("vol", 0.2))
	var attack := maxi(1, int(float(o.get("attack", 0.005)) * rate))
	attack = mini(attack, n - 1) if n > 1 else 1
	var g := 0.0001
	var up := pow(peak / 0.0001, 1.0 / float(attack))
	var down := pow(0.0001 / peak, 1.0 / float(maxi(1, n - attack)))
	var kind := str(o.get("type", "square"))
	var phase := 0.0
	var f := freq
	var size := buf.size()
	for i in n:
		var idx := start + i
		if idx >= size:
			if not wrap:
				break
			idx = idx % size
		buf[idx] += osc(kind, phase) * g
		phase += f / rate
		f *= fmul
		g = g * up if i < attack else g * down


static func noise(buf: PackedFloat32Array, rate: int, o: Dictionary, wrap: bool = false) -> void:
	var start := int(float(o.get("delay", 0.0)) * rate)
	var n := int(float(o.get("dur", 0.1)) * rate)
	if n <= 0:
		return
	var vol := float(o.get("vol", 0.2))
	var g := vol
	var down := pow(0.0001 / vol, 1.0 / float(n))
	var cut := float(o.get("cutoff", 2000.0))
	var cut_end := float(o.get("cutoff_end", cut))
	var cmul := pow(cut_end / cut, 1.0 / float(n))
	var filt := str(o.get("filter", "lowpass"))
	var lp := 0.0
	var lp2 := 0.0
	var size := buf.size()
	for i in n:
		var idx := start + i
		if idx >= size:
			if not wrap:
				break
			idx = idx % size
		var w := randf() * 2.0 - 1.0
		var a := clampf(TAU * cut / rate, 0.0, 1.0)
		lp += a * (w - lp)
		var v := lp
		if filt == "highpass":
			v = w - lp
		elif filt == "bandpass":
			lp2 += a * (lp - lp2)
			v = (lp - lp2) * 2.0
		buf[idx] += v * g
		g *= down
		cut *= cmul


static func to_wav(buf: PackedFloat32Array, rate: int, loop: bool = false) -> AudioStreamWAV:
	var bytes := PackedByteArray()
	bytes.resize(buf.size() * 2)
	for i in buf.size():
		var s := int(clampf(buf[i], -1.0, 1.0) * 32767.0)
		bytes.encode_s16(i * 2, s)
	var w := AudioStreamWAV.new()
	w.format = AudioStreamWAV.FORMAT_16_BITS
	w.mix_rate = rate
	w.stereo = false
	w.data = bytes
	if loop:
		w.loop_mode = AudioStreamWAV.LOOP_FORWARD
		w.loop_begin = 0
		w.loop_end = buf.size()
	return w


static func buffer(seconds: float, rate: int = RATE) -> PackedFloat32Array:
	var b := PackedFloat32Array()
	b.resize(maxi(1, int(seconds * rate)))
	return b


func _arp(buf: PackedFloat32Array, notes: Array, step: float, o: Dictionary) -> void:
	for i in notes.size():
		tone(buf, RATE, {"type": o.get("type", "square"), "freq": note_freq(notes[i]), "dur": o.get("dur", step * 1.6), "vol": o.get("vol", 0.12), "delay": float(o.get("delay", 0.0)) + i * step})


func _bake(sfx_name: String) -> AudioStreamWAV:
	var b: PackedFloat32Array
	if sfx_name.begins_with("note_"):
		b = buffer(0.7)
		tone(b, RATE, {"type": "sine", "freq": note_freq(sfx_name.trim_prefix("note_")), "dur": 0.65, "vol": 0.2})
		tone(b, RATE, {"type": "triangle", "freq": note_freq(sfx_name.trim_prefix("note_")) * 2.0, "dur": 0.3, "vol": 0.05})
		return to_wav(b, RATE)
	match sfx_name:
		"cursor":
			b = buffer(0.06)
			tone(b, RATE, {"type": "square", "freq": 880, "freq_end": 1100, "dur": 0.04, "vol": 0.06})
		"confirm":
			b = buffer(0.17)
			tone(b, RATE, {"type": "square", "freq": 660, "dur": 0.06, "vol": 0.09})
			tone(b, RATE, {"type": "square", "freq": 990, "dur": 0.1, "vol": 0.09, "delay": 0.05})
		"cancel":
			b = buffer(0.14)
			tone(b, RATE, {"type": "square", "freq": 520, "freq_end": 220, "dur": 0.12, "vol": 0.08})
		"hit":
			b = buffer(0.17)
			noise(b, RATE, {"dur": 0.14, "vol": 0.35, "cutoff": 3000, "cutoff_end": 300})
			tone(b, RATE, {"type": "triangle", "freq": 180, "freq_end": 50, "dur": 0.15, "vol": 0.3})
		"crit":
			b = buffer(0.28)
			noise(b, RATE, {"dur": 0.25, "vol": 0.45, "cutoff": 6000, "cutoff_end": 200})
			tone(b, RATE, {"type": "sawtooth", "freq": 320, "freq_end": 60, "dur": 0.25, "vol": 0.2})
			tone(b, RATE, {"type": "square", "freq": 1600, "freq_end": 2400, "dur": 0.08, "vol": 0.08})
		"magic":
			b = buffer(0.42)
			for i in 6:
				tone(b, RATE, {"type": "sine", "freq": 500 + i * 160, "dur": 0.18, "vol": 0.1, "delay": i * 0.035})
			tone(b, RATE, {"type": "triangle", "freq": 300, "freq_end": 1200, "dur": 0.35, "vol": 0.1})
			noise(b, RATE, {"dur": 0.35, "vol": 0.06, "filter": "highpass", "cutoff": 4000})
		"heal":
			b = buffer(0.6)
			_arp(b, ["C5", "E5", "G5", "C6", "E6"], 0.06, {"type": "sine", "vol": 0.12, "dur": 0.3})
		"buff":
			b = buffer(0.42)
			tone(b, RATE, {"type": "square", "freq": 300, "freq_end": 900, "dur": 0.25, "vol": 0.08})
			tone(b, RATE, {"type": "triangle", "freq": 600, "freq_end": 1500, "dur": 0.3, "vol": 0.08, "delay": 0.08})
		"debuff":
			b = buffer(0.42)
			tone(b, RATE, {"type": "sawtooth", "freq": 700, "freq_end": 140, "dur": 0.35, "vol": 0.09})
			tone(b, RATE, {"type": "square", "freq": 466, "freq_end": 110, "dur": 0.35, "vol": 0.05, "delay": 0.04})
		"step":
			b = buffer(0.05)
			noise(b, RATE, {"dur": 0.04, "vol": 0.05, "cutoff": 900})
		"coin":
			b = buffer(0.32)
			tone(b, RATE, {"type": "square", "freq": 988, "dur": 0.07, "vol": 0.08})
			tone(b, RATE, {"type": "square", "freq": 1319, "dur": 0.22, "vol": 0.08, "delay": 0.07})
		"levelup":
			b = buffer(0.9)
			_arp(b, ["C5", "E5", "G5", "C6"], 0.08, {"type": "square", "vol": 0.09, "dur": 0.14})
			tone(b, RATE, {"type": "square", "freq": note_freq("E6"), "dur": 0.45, "vol": 0.09, "delay": 0.34})
			tone(b, RATE, {"type": "triangle", "freq": note_freq("C5"), "dur": 0.5, "vol": 0.12, "delay": 0.34})
		"open":
			b = buffer(0.45)
			_arp(b, ["G4", "C5", "E5", "G5"], 0.05, {"type": "triangle", "vol": 0.12, "dur": 0.25})
			noise(b, RATE, {"dur": 0.1, "vol": 0.06, "cutoff": 1500})
		"error":
			b = buffer(0.22)
			tone(b, RATE, {"type": "square", "freq": 150, "dur": 0.08, "vol": 0.1})
			tone(b, RATE, {"type": "square", "freq": 150, "dur": 0.1, "vol": 0.1, "delay": 0.1})
		"victory":
			b = buffer(1.8)
			var seq := [["G4", 0.0], ["G4", 0.12], ["G4", 0.24], ["C5", 0.36], ["E5", 0.72], ["G5", 0.96]]
			for s in seq:
				tone(b, RATE, {"type": "square", "freq": note_freq(s[0]), "dur": 0.7 if s[1] >= 0.96 else 0.14, "vol": 0.09, "delay": s[1]})
			tone(b, RATE, {"type": "triangle", "freq": note_freq("C3"), "dur": 1.4, "vol": 0.18, "delay": 0.36})
		"defeat":
			b = buffer(2.4)
			var dseq := ["A4", "G4", "E4", "C4", "A3"]
			for i in dseq.size():
				tone(b, RATE, {"type": "triangle", "freq": note_freq(dseq[i]), "dur": 1.2 if i == dseq.size() - 1 else 0.3, "vol": 0.14, "delay": i * 0.28})
		"encounter":
			b = buffer(0.85)
			for i in 8:
				tone(b, RATE, {"type": "square", "freq": 300 + (i % 2) * 400 + i * 60, "dur": 0.05, "vol": 0.07, "delay": i * 0.045})
			noise(b, RATE, {"dur": 0.5, "vol": 0.12, "cutoff": 600, "cutoff_end": 6000, "delay": 0.3})
		"text":
			b = buffer(0.04)
			tone(b, RATE, {"type": "square", "freq": PITCHES["mid"], "dur": 0.03, "vol": 0.04})
		_:
			return null
	return to_wav(b, RATE)


func stream(sfx_name: String) -> AudioStreamWAV:
	if not _cache.has(sfx_name):
		_cache[sfx_name] = _bake(sfx_name)
	return _cache[sfx_name]


func _player() -> AudioStreamPlayer:
	for i in POOL:
		var p := _players[(_next + i) % POOL]
		if not p.playing:
			_next = (_next + i + 1) % POOL
			return p
	var q := _players[_next]
	_next = (_next + 1) % POOL
	return q


func play(sfx_name: String, pitch: float = 1.0) -> void:
	if _players.is_empty():
		return
	var s := stream(sfx_name)
	if s == null:
		return
	var p := _player()
	p.stream = s
	p.pitch_scale = clampf(pitch, 0.25, 4.0)
	p.volume_db = 0.0
	p.play()


func blip(pitch: Variant = "mid") -> void:
	if _players.is_empty():
		return
	var now := Time.get_ticks_msec() / 1000.0
	if now - _last_blip < 0.035:
		return
	_last_blip = now
	var freq := 240.0
	if pitch is float or pitch is int:
		freq = float(pitch)
	elif PITCHES.has(str(pitch)):
		freq = PITCHES[str(pitch)]
	freq *= 1.0 + randf_range(-0.04, 0.04)
	if _blip_stream == null:
		var b := buffer(0.04)
		tone(b, RATE, {"type": "square", "freq": 240.0, "dur": 0.035, "vol": 0.045})
		_blip_stream = to_wav(b, RATE)
	var p := _player()
	p.stream = _blip_stream
	p.pitch_scale = clampf(freq / 240.0, 0.25, 4.0)
	p.play()
