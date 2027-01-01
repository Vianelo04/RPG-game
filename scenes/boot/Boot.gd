extends Control

const TITLE := "res://scenes/title/Title.tscn"


func _ready() -> void:
	var bg := ColorRect.new()
	bg.color = UiKit.NAVY_DARK
	UiKit.full_rect(bg)
	add_child(bg)
	var test := autotest_name()
	if test != "":
		_run_test.call_deferred(test)
		return
	if ResourceLoader.exists(TITLE):
		Game.goto.call_deferred(TITLE, {}, 0.25)
	else:
		var l := UiKit.label(I18n.t("title_name"), UiKit.FONT_SIZE_BIG, UiKit.GOLD, true)
		UiKit.full_rect(l)
		l.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
		l.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
		add_child(l)


static func autotest_name() -> String:
	for a in OS.get_cmdline_user_args():
		if a.begins_with("--autotest="):
			return a.substr("--autotest=".length())
	for a in OS.get_cmdline_args():
		if a.begins_with("--autotest="):
			return a.substr("--autotest=".length())
	return ""


func _run_test(test: String) -> void:
	var path := "res://tests/%s.gd" % test
	if not ResourceLoader.exists(path):
		printerr("AUTOTEST missing: ", path)
		get_tree().quit(2)
		return
	var scr = load(path)
	if not (scr is GDScript and scr.can_instantiate()):
		printerr("AUTOTEST invalid: ", path)
		get_tree().quit(3)
		return
	var node: Node = scr.new()
	node.name = "Autotest"
	node.process_mode = Node.PROCESS_MODE_ALWAYS
	get_tree().root.add_child(node)
	if node.has_method("run"):
		node.run(get_tree())
