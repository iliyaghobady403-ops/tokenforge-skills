---
name: unreal-lean
description: "Low-token Unreal Engine workflow: navigate C++ by headers and UCLASS/UFUNCTION metadata, read module deps from .Build.cs, and filter UBT/linker output, without Intermediate/, Saved/, or full build logs. Use for Unreal C++ compile, link, Blueprint-exposure, or gameplay issues."
category: Game Dev
agents: [claude-code, codex, cursor, windsurf]
version: 1.0.0
license: MIT
author: "@qyyur (https://t.me/qyyur)"
---

# Unreal Lean

Unreal projects bury signal under generated code (`Intermediate/`), logs (`Saved/`), engine headers, and 10k-line UBT output. Headers and `.Build.cs` explain most problems.

## When to use
- Compile errors (C2xxx, C3xxx), linker errors (LNK2019 unresolved external), UHT errors.
- Exposing C++ to Blueprints, replication, module dependency issues.

## Protocol
1. **Ignore** `Intermediate/ Saved/ Binaries/ DerivedDataCache/ .vs/ Plugins/*/Intermediate/` and engine sources unless a specific engine header is needed.
2. **Filter the build log**: keep lines with `error`, `fatal error`, `LNK`, `unresolved external`; dedupe; first 30 only.
3. **LNK2019 checklist**: is the symbol's module in `PublicDependencyModuleNames`? Is the function defined (not just declared)? Is the class exported with `MODULE_API`?
4. **Header-first reading**: `UCLASS`/`USTRUCT`/`UFUNCTION`/`UPROPERTY` lines + signatures; read the `.cpp` function only for the failing symbol.
5. **Blueprint metadata**: check specifiers (`BlueprintCallable`, `BlueprintReadWrite`, `EditAnywhere`, `Replicated`) rather than opening `.uasset` (binary).
6. **Verify** with a single-module build, not the editor: `Build.sh <Project>Editor Linux Development -Project=... -Module=<Mod>`.

## Do
- `npx tokenforge inspect Source/Arena/Arena.Build.cs` for the dependency list.
- Grep generated headers only for the exact symbol when UHT complains.
- Note engine version from `*.uproject` (`EngineAssociation`).

## Don't
- Don't paste full UBT/UHT logs or `Saved/Logs/*.log`.
- Don't open `*.generated.h` wholesale.
- Don't add modules to `PublicDependencyModuleNames` when `Private` suffices.

## Compact commands
~~~bash
rg -n -i "error|LNK[0-9]{4}|unresolved external" Saved/Logs/UBT.log | awk '!s[$0]++' | head -30
rg -n "AddRange|ModuleRules" Source/*/*.Build.cs
rg -n "^\s*(UCLASS|UFUNCTION|UPROPERTY|GENERATED_BODY|class|void|virtual)" Source/Arena/ArenaCharacter.h
~~~

## Output template
~~~text
ERR: LNK2019 unresolved external UEnhancedInputComponent::BindAction referenced in AArenaCharacter::SetupPlayerInputComponent
DEPS(Arena): Public=[Core, CoreUObject, Engine, InputCore]  <- missing EnhancedInput
FIX: add "EnhancedInput" to PublicDependencyModuleNames in Arena.Build.cs
~~~
