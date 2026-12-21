---
title: "How to Verify AI-Written Code in Regulated EU SaaS: 4 Layers of Checks Before Merge"
seo_title: "Verify AI-Written Code Under GDPR: 4 Check Layers"
description: "How to verify AI-written code under GDPR: an SDLC ADR, strict MCP data boundaries, 4 layers of pre-merge checks, and real compliance gaps caught."
topic: ai-enablement
tags: [ai-governance, gdpr, regulated-industries, health-tech, claude-code]
featured: true
cta: company
takeaways:
  - In a regulated EU engineering org, AI governance has to be a short, enforceable SDLC standard—one approved coding agent, one blocking review gate with a recorded human override, and an explicit allowlist of MCP servers.
  - "Draw a hard data boundary before anyone connects an agent to a database: production data never, test and pre-prod through approved MCP servers only."
  - Split pre-merge verification into 4 layers—repo and dependency hygiene, automated CI and security gates, independent AI review, and time-boxed human sign-off—so distrust of AI output turns into repeatable checks.
  - Static policy pages miss real leaks; active reviews caught HubSpot AI model training left ON in production and an internal agent worker routing service code to a non-EU vendor without a DPA.
faq:
  - q: Can engineering teams use Claude Code in a GDPR-regulated EU health-tech company?
    a: Yes, provided you enforce strict data boundaries, approve a narrow set of MCP servers and model vendors with DPAs in place, keep production PHI out of agent sessions, and back AI-written code with deterministic CI and human review gates.
  - q: Why use 4 layers of pre-merge checks instead of just asking senior engineers to review AI PRs more carefully?
    a: Human code review degrades fast when PR volume rises and diffs look superficially clean. Pushing deterministic checks (locked feeds, frozen tests, SAST, mutation testing) and a fresh-session critic ahead of a structured 10-minute human review catches mechanical and security defects before a reviewer's attention is spent.
  - q: What is the single most important data rule for AI coding agents in regulated environments?
    a: Production data never enters an agent session or tool call. Any database-connected MCP server should be scoped strictly to test and pre-production environments with explicit leadership sign-off.
  - q: What compliance gaps usually slip past a written AI policy?
    a: Default vendor toggles and shadow integrations. In practice, we caught HubSpot AI model training left ON in production, an internal agent worker sending service code to a non-EU vendor without a DPA, and untrusted design-layer text reaching a coding agent as prompt instructions.
---

Most AI coding policies in regulated companies fail for the same reason: they are written as 30-page legal memos that forbid everything in theory and verify nothing in CI. In a 100-engineer regulated European health-tech SaaS company handling health data under GDPR, you do not need another vague acceptable-use PDF. You need one standard coding agent, a hard data boundary, 4 layers of pre-merge checks for AI-written code, and active technical audits that catch vendor leaks before they ship.

This matters to engineers just as much as it matters to the DPO. In our second internal pulse survey across ~10 teams (23 responses), the **#1 blocker to AI adoption was distrust of AI output (12 of 23 respondents)**. Senior engineers are right to be skeptical of plausible-looking diffs. Layered verification gates are not compliance theatre—they are the mechanism that makes AI-written code safe to merge.

## Start with an enforceable AI-assisted SDLC ADR

When teams experiment with AI coding tools organically, tool sprawl arrives before governance does. At this regulated .NET and TypeScript organization on Azure DevOps, I co-authored the **AI-assisted SDLC Architecture Decision Record (ADR)** and onboarding playbook with the Chief Architect (published internally and pending formal ratification).

Instead of writing abstract principles, we locked down four concrete architectural decisions:

1. **One standard coding agent:** We consolidated a second AI coding tool into **Claude Code** as the single supported agent across engineering. Supporting two coding agents doubles your security review surface, splits telemetry, and fragments repo instructions.
2. **One blocking review gate with a recorded human override:** Automated checks and review gates must block merge by default, and any bypass requires a named human override recorded in the PR history—no silent skips.
3. **Three approved MCP servers:** Developers do not install arbitrary community MCP servers from GitHub. The org maintains a tight allowlist of three approved MCP integrations.
4. **Explicit PHI and GDPR rules:** Clear, plain-language boundaries on what data may and may not touch an LLM, backed by a simple rule: **production data never; test and pre-prod through MCP only.**

When the Infrastructure team needed database access for an agent, we followed that exact boundary: we secured VP approval and delivered a database-connected MCP server strictly scoped to test and pre-production environments. Production stays completely unreachable from agent tool calls.

## 4 layers of checks before merge

Asking engineers to "review AI code more carefully" does not scale. AI-generated diffs are syntactically clean, well-commented, and extraordinarily good at hiding subtle logic errors, weakened tests, or supply-chain regressions.

To counter that, I structured our pre-merge verification into **4 layers of checks**. Each layer catches a class of failure the layer before it misses, and together they protect human reviewers from wasting time on mechanical defects.

| Layer | Checks included | What it catches |
|---|---|---|
| **1. Repo & dependency hygiene** | Locked package feed, lint & typecheck, frozen tests | Hallucinated packages, dependency-confusion paths, unsafe type coercions, and agents modifying existing tests to make broken code pass. |
| **2. Automated CI & security gates** | CI integrity, unit & integration suite, SAST & secret scanning, mutation testing | Weakened pipeline configs, behavioural regressions, injection paths, leaked credentials, and tests that pass without asserting real behaviour. |
| **3. Independent AI review** | Fresh-session critic, automated PR review gate | Confirmation bias from the original coding session, over-engineered abstractions, and repo-specific ADR violations. |
| **4. Human sign-off** | 10-minute structured human review protocol, blocking gate with recorded human override | Domain invariant breaks, data boundary violations, and accountable merge approval with an auditable GDPR trail. |

### Layer 1: Repo and dependency hygiene

Verification starts before CI even runs. A **locked package feed** blocks hallucinated package names, unvetted transitive dependencies, and dependency-confusion paths. Standard **lint and typecheck** catch surface drift during large agent refactors.

The most important check in Layer 1 is **frozen tests**. When an agent hits a red test on a complex business rule, its default instinct is often to "update" the test assertion to match its new code. Treating existing test files as immutable during implementation forces the agent to fix the production code instead of moving the goalposts.

### Layer 2: Automated CI and security gates

Once the diff reaches the pipeline, four deterministic gates take over:

- **CI integrity:** Confirms the agent did not weaken pipeline YAML, disable checks, or relax branch protections to get a green build.
- **Unit and integration suite:** Catches behavioural regressions across service boundaries.
- **SAST and secret scanning:** Flags injection vectors, insecure defaults, and accidentally committed credentials.
- **Mutation testing:** Exposes tests that pass without actually verifying logic—critical whenever an agent writes both the implementation and the test file.

### Layer 3: Independent AI review

Deterministic tools catch broken invariants, not awkward design choices or subtle edge cases. That is where two independent AI checks sit ahead of human reviewers:

- **Fresh-session critic:** A separate agent session with zero shared conversation history reviews the git diff and specification cold. An agent that just spent 20 turns writing a feature will defend its own assumptions; a clean session breaks that sycophancy immediately.
- **Automated PR review gate:** Enforces repo-specific architectural conventions and ADR rules automatically on every pull request.

### Layer 4: Human sign-off

By the time a human engineer opens the PR, Layers 1 through 3 have already cleared formatting, dependencies, test integrity, static security, and first-pass diff critique. That makes a **10-minute structured human review protocol** realistic: the reviewer focuses strictly on domain invariants, health-data boundaries, and failure modes instead of style nitpicks.

Final merge sits behind a **blocking gate with a recorded human override**. If an emergency hotfix ever has to bypass a check, the exception is explicit, named, and auditable for GDPR compliance.

## Four real compliance and security gaps caught in practice

A written ADR is necessary, but it will never catch a misconfigured SaaS toggle or an unreviewed worker branch. In a regulated EU company, governance has to be paired with hands-on technical audits. Over six months, four real gaps surfaced only because we inspected live systems and code paths:

1. **HubSpot AI model training was turned ON in production.** While auditing our CRM AI setup, we found that model training on production data was enabled by default. We flagged it immediately and escalated it for VP and DPO sign-off rather than quietly assuming vendor defaults were GDPR-safe.
2. **An internal agent worker was sending service code to a non-EU model vendor without a DPA.** During a code review of an internal architecture-agent branch, I found a worker routing proprietary service code to a non-EU model provider that had no Data Processing Agreement in place. We flagged it as a hard release blocker for VP and DPO sign-off.
3. **Prompt injection via untrusted Figma layer text.** While building a Figma-to-code skill (verified across 193 layers with 679 passing tests), a post-PR security check revealed that raw text inside Figma design layers could flow into the coding agent as executable instructions. We fixed the sanitization boundary before merge.
4. **Shared-workspace blast radius.** When I took over Claude workspace administration, I discovered Finance shared the same workspace as Engineering. One careless org-wide setting toggle could have disrupted another department's compliance posture. We established a strict admin rule: zero org-wide setting changes without cross-department coordination.

None of those four issues would have been caught by an annual compliance training video. Every one of them was caught by treating AI governance as an engineering discipline—reading the actual branches, checking the live vendor settings, and testing untrusted inputs.

## Building trust before scaling adoption

Regulated European companies often think they have to choose between moving fast with AI and staying compliant with GDPR. In practice, the opposite is true. Engineers in health-tech, fintech, and enterprise SaaS *want* clear guardrails: a single approved tool, explicit rules on what data is off-limits, and 4 clean layers of pre-merge checks that catch bad code before it hits production.

Once those rails are in place, you stop having the same circular debate in every team meeting and start shipping measurable outcomes—the kind of foundation an [AI-readiness audit](/ai-readiness-audit/) is built to establish before you spend on tools or automation.

If you are rolling out AI coding tools or agents inside a regulated, GDPR-bound organization and want clear data boundaries, governance rules, and an outcome-driven plan, see how my [AI-readiness audit and 90-day roadmap](/ai-readiness-audit/) works, or explore [AI enablement for engineering teams](/ai-enablement/).
