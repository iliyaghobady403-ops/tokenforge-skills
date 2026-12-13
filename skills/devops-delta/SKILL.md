---
name: devops-delta
description: "Fix CI/CD pipelines, Dockerfiles, Kubernetes manifests, and Terraform with failing-step logs and minimal config deltas. Use when a GitHub Actions/GitLab CI job fails, a container build breaks, or infra config needs a targeted change."
category: Data/DevOps
agents: [claude-code, codex, cursor, windsurf]
version: 1.0.0
license: MIT
author: "@qyyur (https://t.me/qyyur)"
---

# DevOps Delta

CI and infra problems are almost always one failing step and one config key. Find the step, read its log slice, change one block.

## When to use
- Red CI job, failed Docker build, crash-looping pod, Terraform plan errors.

## Protocol
1. **Identify the failing job and step** (name + exit code) before reading any log: `gh run view <id> --log-failed`.
2. **Distill** the step log (`log-distiller`); keep the first error and the command that produced it.
3. **Read the config block** for that step only (one job in the workflow, one stage in the Dockerfile, one resource in Terraform).
4. **Reproduce locally** with the narrowest command (`act -j <job>`, `docker build --target <stage>`, `terraform plan -target=<addr>`).
5. **Change the minimal block**, explain why in one line, and re-run only that job.

## Do
- Pin action versions and images by tag/digest when fixing.
- Check matrix differences (OS, runtime version) when only one cell fails.
- Diff working vs failing run: `gh run view --log` of both, distilled, then compare.

## Don't
- Don't paste full workflow runs or `kubectl describe` of every pod.
- Don't widen permissions (`contents: write`, `privileged: true`) to make something pass.
- Don't print secrets; `env` and `printenv` are banned in CI debugging output.

## Compact commands
~~~bash
gh run list -L 5 --json databaseId,conclusion,name,headBranch
gh run view <id> --log-failed | npx tokenforge inspect -
kubectl get pods -o wide | rg -v Running; kubectl logs <pod> --previous --tail=80
terraform plan -target=module.api -no-color | rg -n "Error|must|~|-/\+"
~~~

## Output template
~~~text
JOB: test (node 18) step "npm ci" exit 1
ERR L214: npm ERR! ERESOLVE peer react@19 from @testing-library/react@14
FIX: .github/workflows/ci.yml matrix node [18] -> [20, 22] (engines: >=20)
~~~
