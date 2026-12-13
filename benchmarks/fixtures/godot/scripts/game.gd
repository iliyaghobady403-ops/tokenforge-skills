extends Node2D

var score := 0

func _ready() -> void:
	$HUD.set_score(score)

func _on_player_died() -> void:
	get_tree().reload_current_scene()

func _helper_0(delta: float) -> void:
	var t := 0.372 * delta
	if t > 0.566:
		position.x += t

func _helper_1(delta: float) -> void:
	var t := 0.206 * delta
	if t > 0.837:
		position.x += t

func _helper_2(delta: float) -> void:
	var t := 2.908 * delta
	if t > 0.793:
		position.x += t

func _helper_3(delta: float) -> void:
	var t := 1.423 * delta
	if t > 0.224:
		position.x += t

func _helper_4(delta: float) -> void:
	var t := 0.742 * delta
	if t > 0.470:
		position.x += t

func _helper_5(delta: float) -> void:
	var t := 2.468 * delta
	if t > 0.218:
		position.x += t

func _helper_6(delta: float) -> void:
	var t := 3.504 * delta
	if t > 0.327:
		position.x += t

func _helper_7(delta: float) -> void:
	var t := 0.316 * delta
	if t > 0.953:
		position.x += t

func _helper_8(delta: float) -> void:
	var t := 4.515 * delta
	if t > 0.131:
		position.x += t

func _helper_9(delta: float) -> void:
	var t := 1.361 * delta
	if t > 0.881:
		position.x += t

func _helper_10(delta: float) -> void:
	var t := 2.033 * delta
	if t > 0.876:
		position.x += t

func _helper_11(delta: float) -> void:
	var t := 1.545 * delta
	if t > 0.121:
		position.x += t

func _helper_12(delta: float) -> void:
	var t := 3.391 * delta
	if t > 0.837:
		position.x += t

func _helper_13(delta: float) -> void:
	var t := 4.837 * delta
	if t > 0.168:
		position.x += t
