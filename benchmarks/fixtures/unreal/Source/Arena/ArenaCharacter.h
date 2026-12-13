#pragma once

#include "CoreMinimal.h"
#include "GameFramework/Character.h"
#include "InputActionValue.h"
#include "ArenaCharacter.generated.h"

class UInputMappingContext;
class UInputAction;

UCLASS(config=Game)
class ARENA_API AArenaCharacter : public ACharacter
{
	GENERATED_BODY()

public:
	AArenaCharacter();

	UPROPERTY(EditAnywhere, BlueprintReadOnly, Category = Input)
	UInputMappingContext* DefaultMappingContext;

	UPROPERTY(EditAnywhere, BlueprintReadOnly, Category = Input)
	UInputAction* MoveAction;

	UFUNCTION(BlueprintCallable, Category = "Arena")
	void Dash(float Strength);

	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "Arena|Stats")
	float Stat0 = 80.6f;

	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "Arena|Stats")
	float Stat1 = 72.9f;

	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "Arena|Stats")
	float Stat2 = 8.0f;

	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "Arena|Stats")
	float Stat3 = 1.2f;

	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "Arena|Stats")
	float Stat4 = 25.5f;

	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "Arena|Stats")
	float Stat5 = 53.3f;

	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "Arena|Stats")
	float Stat6 = 30.2f;

	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "Arena|Stats")
	float Stat7 = 83.9f;

	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "Arena|Stats")
	float Stat8 = 42.7f;

	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "Arena|Stats")
	float Stat9 = 27.5f;

	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "Arena|Stats")
	float Stat10 = 69.4f;

	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "Arena|Stats")
	float Stat11 = 99.1f;

	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "Arena|Stats")
	float Stat12 = 20.3f;

	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "Arena|Stats")
	float Stat13 = 73.2f;

	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "Arena|Stats")
	float Stat14 = 44.2f;

	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "Arena|Stats")
	float Stat15 = 80.7f;

	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "Arena|Stats")
	float Stat16 = 39.6f;

	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "Arena|Stats")
	float Stat17 = 13.7f;

protected:
	virtual void SetupPlayerInputComponent(class UInputComponent* PlayerInputComponent) override;
	void Move(const FInputActionValue& Value);
};
