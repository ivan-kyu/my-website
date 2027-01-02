---
title: "How to Verify AI-Generated Code in Regulated EU SaaS: 4 Layers of Checks Before Merge"
seo_title: "Verify AI-Generated Code Under GDPR: 4 Check Layers"
description: "How to verify AI-generated code under GDPR: an SDLC decision record, strict MCP data boundaries, 4 layers of pre-merge checks, and what policies miss."
topic: ai-enablement
tags: [ai-governance, gdpr, code-review, regulated-industries, health-tech, claude-code]
cta: company
last_modified_at: 2027-01-02
image: /assets/img/og/writing/verify-ai-generated-code-gdpr.png
image_alt: "Writing: Verify AI-generated code under GDPR, 4 layers of checks. Ivan Kyuchukov."
takeaways:
  - "In a regulated EU engineering org, AI governance has to be a short, enforceable SDLC standard: one approved coding agent, one blocking review gate with a recorded human override, and an explicit allowlist of MCP servers."
  - "Draw a hard data boundary before anyone connects an agent to a database: production data never, test and pre-production through approved MCP servers only."
  - Split pre-merge verification into 4 layers (repo and dependency hygiene, automated CI and security gates, independent AI review, and time-boxed human sign-off), so distrust of AI output turns into repeatable checks.
  - A written policy misses vendor defaults and shadow integrations. Check AI-training settings in your SaaS tools, every code path that sends data to a model vendor, and untrusted text that reaches an agent.
faq:
  - q: Can engineering teams use Claude Code in a GDPR-regulated EU health-tech company?
    a: Yes, if you enforce strict data boundaries, approve a narrow set of MCP servers and model vendors with DPAs in place, keep production health data out of agent sessions, and back AI-generated code with deterministic CI and human review gates.
  - q: Why use 4 layers of pre-merge checks instead of asking senior engineers to review AI pull requests more carefully?
    a: Human review degrades fast when pull request volume rises and diffs look clean. Deterministic checks (locked feeds, frozen tests, SAST, mutation testing) and a fresh-session critic ahead of a structured 10-minute human review catch mechanical and security defects before a reviewer's attention is spent.
  - q: What is the most important data rule for AI coding agents in regulated environments?
    a: Production data never enters an agent session or tool call. Any database-connected MCP server should be scoped to test and pre-production environments, with explicit leadership sign-off.
  - q: What compliance gaps slip past a written AI policy?
    a: Vendor defaults and shadow integrations. AI features in SaaS tools that can train on your data until someone switches them off, internal workers that send code to a model vendor with no DPA, and untrusted text (design files, tickets, web pages) that reaches a coding agent as instructions.
---

Most AI coding policies in regulated companies fail for the same reason: they are written as 30-page legal memos that forbid everything in theory and verify nothing in CI. In a health-tech SaaS company handling health data under GDPR, you do not need another vague acceptable-use PDF. You need one standard coding agent, a hard data boundary, 4 layers of pre-merge checks for AI-generated code, and hands-on reviews that catch vendor leaks before they ship.

This matters to engineers as much as to the DPO. In our internal pulse survey, the **most common blocker to AI adoption was distrust of AI output**, named by more than half of respondents. Senior engineers are right to be skeptical of plausible-looking diffs. Layered verification is not compliance theatre: it is what makes AI-generated code safe to merge. (How we [measured Claude Code adoption](/writing/claude-code-telemetry-team-plan/) alongside that survey is a separate post.)

## Start with an enforceable AI-assisted SDLC decision record

When teams experiment with AI coding tools on their own, tool sprawl arrives before governance does. At this regulated .NET and TypeScript organization on Azure DevOps, I co-authored the **AI-assisted SDLC Architecture Decision Record (ADR)** and its onboarding playbook with the chief architect ([case study](/work/health-tech-ai-enablement/)).

Instead of abstract principles, the ADR locks down four concrete decisions:

1. **One standard coding agent.** We consolidated a second AI coding tool into **Claude Code** as the single supported agent across engineering. Supporting two coding agents doubles your security review surface, splits telemetry and fragments repo instructions.
2. **One blocking review gate, with a recorded human override.** Automated checks and review gates block merge by default, and any bypass needs a named human override recorded in the pull request history. No silent skips.
3. **A short allowlist of MCP servers.** Developers do not install arbitrary community MCP servers from GitHub. The org keeps a small list of approved MCP integrations.
4. **Explicit health data and GDPR rules.** Plain-language boundaries on what data may and may not touch an LLM, backed by one rule: **production data never; test and pre-production through approved MCP servers only.**

When the Infrastructure team needed database access for an agent, we followed that boundary exactly: with leadership sign-off, we delivered a database-connected MCP server scoped strictly to test and pre-production environments. Production stays unreachable from agent tool calls.

## 4 layers of checks before merge

Asking engineers to "review AI code more carefully" does not scale. AI-generated diffs are syntactically clean, well commented, and very good at hiding subtle logic errors, weakened tests or supply-chain regressions.

To counter that, I structured our pre-merge verification into **4 layers of checks**. Each layer catches a class of failure the one before it misses, and together they spare human reviewers the mechanical defects.

| Layer | Checks included | What it catches |
|---|---|---|
| **1. Repo and dependency hygiene** | Locked package feed, lint and typecheck, frozen tests | Hallucinated packages, dependency-confusion paths, unsafe type coercions, and agents changing existing tests to make broken code pass. |
| **2. Automated CI and security gates** | CI integrity, unit and integration suite, SAST and secret scanning, mutation testing | Weakened pipeline configs, behavioural regressions, injection paths, leaked credentials, and tests that pass without asserting real behaviour. |
| **3. Independent AI review** | Fresh-session critic, automated pull request review gate | Confirmation bias from the original coding session, over-engineered abstractions, and repo-specific ADR violations. |
| **4. Human sign-off** | 10-minute structured human review, blocking gate with recorded human override | Broken domain invariants, data boundary violations, and an accountable merge approval with an audit trail. |

### Layer 1: Repo and dependency hygiene

Verification starts before CI runs. A **locked package feed** blocks hallucinated package names, unvetted transitive dependencies and dependency-confusion paths. Standard **lint and typecheck** catch drift during large agent refactors.

The most important check in Layer 1 is **frozen tests**. When an agent hits a red test on a complex business rule, its instinct is often to "update" the assertion to match its new code. Treating existing test files as immutable during implementation forces the agent to fix the production code instead of moving the goalposts.

### Layer 2: Automated CI and security gates

Once the diff reaches the pipeline, four deterministic gates take over:

- **CI integrity:** confirms the agent did not weaken pipeline YAML, disable checks or relax branch protection to get a green build.
- **Unit and integration suite:** catches behavioural regressions across service boundaries.
- **SAST and secret scanning:** flags injection paths, insecure defaults and committed credentials.
- **Mutation testing:** exposes tests that pass without verifying the logic, which matters whenever an agent writes both the implementation and its tests.

### Layer 3: Independent AI review

Deterministic tools catch broken invariants, not awkward design choices or subtle edge cases. Two independent AI checks sit ahead of the human reviewer:

- **Fresh-session critic:** a separate agent session, with no shared conversation history, reviews the diff and the specification cold. An agent that just spent 20 turns writing a feature will defend its own assumptions; a clean session does not share them.
- **Automated pull request review gate:** enforces repo-specific conventions and ADR rules on every pull request.

### Layer 4: Human sign-off

By the time a human opens the pull request, Layers 1 to 3 have cleared formatting, dependencies, test integrity, static security and a first critique of the diff. That makes a **10-minute structured review** realistic: the reviewer focuses on domain invariants, health data boundaries and failure modes instead of style.

Final merge sits behind a **blocking gate with a recorded human override**. If an emergency hotfix ever has to bypass a check, the exception is explicit, named and auditable.

## Four gaps a written policy will miss

A written ADR is necessary, but it will never catch a misconfigured SaaS setting or an unreviewed worker branch. In a regulated EU company, governance has to come with hands-on technical reviews. These are the four places I check, because no policy document covers them:

1. **AI settings in the SaaS tools you already use.** CRMs, helpdesks and other SaaS tools now ship AI features, and some of them can use your production data for model training until someone switches that off. Check each tool's AI and data settings yourself, and take the decision to your DPO instead of assuming vendor defaults are GDPR-safe.
2. **Code paths that send data to a model vendor.** Internal agents, workers and scripts can send source code or customer data to a model provider nobody has reviewed. Review every branch that adds a model call: which vendor, which region, and is there a Data Processing Agreement? Treat a missing DPA as a release blocker.
3. **Untrusted text that reaches an agent.** Anything an agent reads can carry instructions: design files, tickets, emails, web pages. When I built a Figma-to-code skill (verified across 193 layers with 679 passing tests), a security check after the pull request showed that text inside Figma layers could reach the coding agent as instructions. We fixed the sanitization boundary before merge.
4. **Shared admin workspaces.** Before you change an org-wide AI setting, check who else shares the workspace. Other departments may share it with Engineering, and one toggle can change their compliance posture too. Make it a rule: no org-wide setting changes without coordinating across departments.

None of these show up in an annual compliance training video. You find them by treating AI governance as an engineering discipline: reading the actual branches, checking live vendor settings and testing untrusted inputs.

## Building trust before scaling adoption

Regulated companies in the EU often think they must choose between moving fast with AI and staying GDPR-compliant. In practice, it works the other way round. Engineers in health-tech, fintech and enterprise SaaS *want* clear guardrails: one approved tool, explicit rules on what data is off-limits, and 4 clean layers of pre-merge checks that catch bad code before it reaches production.

Once those rails are in place, you stop having the same circular debate in every team meeting and start shipping measurable outcomes. That foundation is what an [AI-readiness audit](/ai-readiness-audit/) sets up before you spend on tools or automation.

If you are rolling out AI coding tools or agents in a regulated, GDPR-bound organization and want clear data boundaries, governance rules and an outcome-driven plan, see how my [AI-readiness audit and 90-day roadmap](/ai-readiness-audit/) works, or read about [AI enablement for engineering teams](/ai-enablement/).
