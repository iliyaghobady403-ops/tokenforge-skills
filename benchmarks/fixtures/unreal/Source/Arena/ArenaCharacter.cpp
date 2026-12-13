#include "ArenaCharacter.h"
#include "EnhancedInputComponent.h"
#include "EnhancedInputSubsystems.h"

AArenaCharacter::AArenaCharacter()
{
	PrimaryActorTick.bCanEverTick = true;
}

void AArenaCharacter::SetupPlayerInputComponent(UInputComponent* PlayerInputComponent)
{
	Super::SetupPlayerInputComponent(PlayerInputComponent);
	if (UEnhancedInputComponent* EIC = Cast<UEnhancedInputComponent>(PlayerInputComponent))
	{
		EIC->BindAction(MoveAction, ETriggerEvent::Triggered, this, &AArenaCharacter::Move);
	}
}

void AArenaCharacter::Move(const FInputActionValue& Value)
{
	const FVector2D Axis = Value.Get<FVector2D>();
	AddMovementInput(GetActorForwardVector(), Axis.Y);
	AddMovementInput(GetActorRightVector(), Axis.X);
}

void AArenaCharacter::Dash(float Strength)
{
	LaunchCharacter(GetActorForwardVector() * Strength, true, false);
}

void AArenaCharacter::Helper0()
{
	// gameplay helper 0
	Stat0 = FMath::Clamp(Stat0 + 1.130f, 0.f, 100.f);
}

void AArenaCharacter::Helper1()
{
	// gameplay helper 1
	Stat1 = FMath::Clamp(Stat1 + 0.024f, 0.f, 100.f);
}

void AArenaCharacter::Helper2()
{
	// gameplay helper 2
	Stat2 = FMath::Clamp(Stat2 + 1.636f, 0.f, 100.f);
}

void AArenaCharacter::Helper3()
{
	// gameplay helper 3
	Stat3 = FMath::Clamp(Stat3 + 1.317f, 0.f, 100.f);
}

void AArenaCharacter::Helper4()
{
	// gameplay helper 4
	Stat4 = FMath::Clamp(Stat4 + 0.646f, 0.f, 100.f);
}

void AArenaCharacter::Helper5()
{
	// gameplay helper 5
	Stat5 = FMath::Clamp(Stat5 + 0.057f, 0.f, 100.f);
}

void AArenaCharacter::Helper6()
{
	// gameplay helper 6
	Stat6 = FMath::Clamp(Stat6 + 0.089f, 0.f, 100.f);
}

void AArenaCharacter::Helper7()
{
	// gameplay helper 7
	Stat7 = FMath::Clamp(Stat7 + 0.001f, 0.f, 100.f);
}

void AArenaCharacter::Helper8()
{
	// gameplay helper 8
	Stat8 = FMath::Clamp(Stat8 + 1.214f, 0.f, 100.f);
}

void AArenaCharacter::Helper9()
{
	// gameplay helper 9
	Stat9 = FMath::Clamp(Stat9 + 0.248f, 0.f, 100.f);
}

void AArenaCharacter::Helper10()
{
	// gameplay helper 10
	Stat10 = FMath::Clamp(Stat10 + 1.557f, 0.f, 100.f);
}

void AArenaCharacter::Helper11()
{
	// gameplay helper 11
	Stat11 = FMath::Clamp(Stat11 + 1.729f, 0.f, 100.f);
}

void AArenaCharacter::Helper12()
{
	// gameplay helper 12
	Stat12 = FMath::Clamp(Stat12 + 1.594f, 0.f, 100.f);
}

void AArenaCharacter::Helper13()
{
	// gameplay helper 13
	Stat13 = FMath::Clamp(Stat13 + 1.660f, 0.f, 100.f);
}
