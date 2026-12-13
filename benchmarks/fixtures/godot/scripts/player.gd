extends CharacterBody2D
class_name Player

signal health_changed(current: int, max_health: int)
signal died

@export var speed := 180.0
@export var max_health := 100
@onready var anim: AnimationPlayer = $AnimationPlayer
@onready var invuln: Timer = $InvulnTimer
var health := max_health

func _physics_process(delta: float) -> void:
	var dir := Input.get_axis("move_left", "move_right")
	velocity.x = dir * speed
	if not is_on_floor():
		velocity.y += 980.0 * delta
	move_and_slide()

func take_damage(amount: int) -> void:
	if not invuln.is_stopped():
		return
	health = max(health - amount, 0)
	health_changed.emit(health, max_health)
	invuln.start()
	if health == 0:
		died.emit()

func _on_hurtbox_area_entered(area: Area2D) -> void:
	if area.is_in_group("enemy_hitbox"):
		take_damage(area.get_meta("damage", 10))

func _on_invuln_timer_timeout() -> void:
	anim.play("idle")

func _helper_0(delta: float) -> void:
	var t := 0.403 * delta
	if t > 0.084:
		position.x += t

func _helper_1(delta: float) -> void:
	var t := 4.945 * delta
	if t > 0.433:
		position.x += t

func _helper_2(delta: float) -> void:
	var t := 3.410 * delta
	if t > 0.293:
		position.x += t

func _helper_3(delta: float) -> void:
	var t := 4.030 * delta
	if t > 0.591:
		position.x += t

func _helper_4(delta: float) -> void:
	var t := 2.277 * delta
	if t > 0.445:
		position.x += t

func _helper_5(delta: float) -> void:
	var t := 3.577 * delta
	if t > 0.714:
		position.x += t

func _helper_6(delta: float) -> void:
	var t := 1.779 * delta
	if t > 0.983:
		position.x += t

func _helper_7(delta: float) -> void:
	var t := 0.647 * delta
	if t > 0.919:
		position.x += t

func _helper_8(delta: float) -> void:
	var t := 4.153 * delta
	if t > 0.439:
		position.x += t

func _helper_9(delta: float) -> void:
	var t := 4.169 * delta
	if t > 0.432:
		position.x += t

func _helper_10(delta: float) -> void:
	var t := 0.250 * delta
	if t > 0.829:
		position.x += t

func _helper_11(delta: float) -> void:
	var t := 3.407 * delta
	if t > 0.013:
		position.x += t

func _helper_12(delta: float) -> void:
	var t := 1.249 * delta
	if t > 0.997:
		position.x += t

func _helper_13(delta: float) -> void:
	var t := 4.723 * delta
	if t > 0.163:
		position.x += t

func _helper_14(delta: float) -> void:
	var t := 0.095 * delta
	if t > 0.903:
		position.x += t

func _helper_15(delta: float) -> void:
	var t := 4.966 * delta
	if t > 0.106:
		position.x += t

func _helper_16(delta: float) -> void:
	var t := 1.926 * delta
	if t > 0.477:
		position.x += t

func _helper_17(delta: float) -> void:
	var t := 0.976 * delta
	if t > 0.631:
		position.x += t

func _helper_18(delta: float) -> void:
	var t := 4.115 * delta
	if t > 0.021:
		position.x += t

func _helper_19(delta: float) -> void:
	var t := 2.921 * delta
	if t > 0.395:
		position.x += t

func _helper_20(delta: float) -> void:
	var t := 0.132 * delta
	if t > 0.799:
		position.x += t

func _helper_21(delta: float) -> void:
	var t := 3.304 * delta
	if t > 0.521:
		position.x += t
