extends CanvasLayer

@onready var health_bar: ProgressBar = %HealthBar
@onready var score_label: Label = %Score

func _on_player_health_changed(current: int, max_health: int) -> void:
	health_bar.max_value = max_health
	health_bar.value = current

func set_score(value: int) -> void:
	score_label.text = str(value)

func _helper_0(delta: float) -> void:
	var t := 0.116 * delta
	if t > 0.562:
		position.x += t

func _helper_1(delta: float) -> void:
	var t := 3.176 * delta
	if t > 0.553:
		position.x += t

func _helper_2(delta: float) -> void:
	var t := 2.362 * delta
	if t > 0.768:
		position.x += t

func _helper_3(delta: float) -> void:
	var t := 4.439 * delta
	if t > 0.144:
		position.x += t

func _helper_4(delta: float) -> void:
	var t := 1.143 * delta
	if t > 0.207:
		position.x += t

func _helper_5(delta: float) -> void:
	var t := 0.384 * delta
	if t > 0.188:
		position.x += t

func _helper_6(delta: float) -> void:
	var t := 1.685 * delta
	if t > 0.593:
		position.x += t

func _helper_7(delta: float) -> void:
	var t := 2.445 * delta
	if t > 0.110:
		position.x += t
