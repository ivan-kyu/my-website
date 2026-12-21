---
title: "How to Measure Claude Code Usage on the Team Plan for Under $50/Month"
seo_title: "Measure Claude Code Usage on the Team Plan (<$50/mo)"
description: "Measure Claude Code usage on the Team plan without Enterprise licences: a sub-$50/month OpenTelemetry pipeline, dashboard audit, and rollout rule."
topic: agentic-coding
tags: [claude-code, telemetry, ai-kpis, ai-adoption, developer-productivity]
featured: true
cta: company
takeaways:
  - Claude Code OpenTelemetry export works on the Team plan; you do not need Enterprise licences to measure fleet usage.
  - A managed-settings and hooks pipeline into Azure Container Apps, Log Analytics, and Power BI runs for under $50/month and went from design to 24 reporting developers in 8 days.
  - Audit the live dashboard before executives see it—our first reconciliation caught 84.3% automation spend mixed into developer totals and a "30-day" label over 22 hours of data.
  - A structural rule ("no telemetry, no Claude") beats nightly enforcement scripts, and team-level aggregates beat individual leaderboards.
faq:
  - q: Does Claude Code OpenTelemetry export require a Claude Enterprise plan?
    a: No. OpenTelemetry export is built into the Claude Code CLI and works on the Team plan when configured through managed settings and hooks. You only need Enterprise for Anthropic's hosted enterprise admin dashboards, not for exporting telemetry to your own collector.
  - q: How much does a self-hosted Claude Code telemetry pipeline cost?
    a: Our pipeline—an OpenTelemetry Collector on Azure Container Apps writing to Azure Log Analytics and queried by Power BI—was estimated at under $50/month for a ~150-seat rollout.
  - q: Should you show per-developer Claude Code usage leaderboards to management?
    a: No. Report team aggregates only, label every estimate, and never rank individual developers. Individual usage leaderboards incentivize token burning and destroy trust before adoption stabilizes.
  - q: How do you tell if a developer hit their seat rate limit versus a platform outage?
    a: Capture limit-hit events and retry counts through your telemetry pipeline. High retries clustered on one user point to a personal seat limit; simultaneous retries across multiple developers point to platform-level throttling.
---

You do not need a Claude Enterprise contract to measure Claude Code usage across an engineering organization. On the Claude Team plan, you can export OpenTelemetry metrics and events directly from the CLI into your own cloud collector, store them in a log workspace, and report team-level adoption in Power BI for under $50/month.

When I joined a 100-engineer regulated European health-tech SaaS company to lead AI enablement across a 150-seat Claude rollout, leadership had zero visibility into how Claude Code was being used. The prevailing assumption was simple: we are on the Team plan, so we cannot get usage telemetry until we upgrade to Enterprise. That assumption was wrong, and proving it wrong changed the entire measurement program.

## Prove what the CLI actually supports before upgrading licences

Before designing a single dashboard, I checked two things: Anthropic's documentation and the Claude Code CLI binary itself. Both confirmed that OpenTelemetry export works on the Team plan. The Enterprise plan buys you vendor-hosted admin reporting and enterprise identity features; it does not gate the CLI's OTel emitter.

Before settling on an OTel pipeline, I also tested 7 `ccusage`-style local usage trackers. Every one of them failed the same organizational requirement: they read local JSONL logs on a single machine and do not aggregate across a developer fleet. They are useful for personal debugging, not for answering a CTO's question about whether 150 paid seats are being used. (I also identified the Analytics API path for per-user daily records as a complementary check.)

Even before the collector was live, basic seat inspection paid off. Out of 148 active Claude users, 39 were sitting on Premium seats. Without usage data, leadership had no way to tell whether those 39 users were power users hitting limits or light users who belonged on a lower tier. Measurement is not just about proving ROI—it is the prerequisite for stopping silent licence waste.

## The sub-$50/month fleet telemetry architecture

The goal was a pipeline that a regulated .NET and TypeScript shop running on Azure DevOps could deploy in a week, govern under GDPR, and run without a new vendor contract.

The architecture had four moving parts:

1. **Endpoint configuration:** Managed settings and Claude Code hooks deployed to developer machines, pointing the CLI's OpenTelemetry exporter at our internal collector endpoint.
2. **Ingestion:** A lightweight OpenTelemetry Collector running on Azure Container Apps.
3. **Storage and querying:** Azure Log Analytics workspace receiving structured OTel metrics and events, paired with a privacy checklist so prompts and source code never leave the machine.
4. **Reporting:** Power BI dashboards querying Log Analytics at the team-aggregate level.

Total estimated infrastructure cost: **under $50/month**.

### Catching a silent export bug before fleet rollout

Never push telemetry configuration straight to 100 developer machines. I built a local test rig first to verify end-to-end ingestion from a real Claude Code session into the collector. That test rig caught a subtle configuration defect immediately: if the OTel endpoint URL is configured without an explicit scheme (`https://`), the exporter fails silently and emits nothing. No crash, no loud warning—just an empty dashboard that would have looked like zero developer adoption.

With that fixed, the pipeline went live **7 days after design**. Within **22 hours of go-live**, 24 developers were reporting telemetry automatically, rising to 25 shortly after.

## Audit the live dashboard before executives see it

The fastest way to lose executive credibility in an AI rollout is to hand the CTO a shiny dashboard full of unverified numbers. Before leadership relied on our Power BI views, I ran a full reconciliation audit: **12 queries and 3,068 rows reconciled four ways**, ranking 12 defects, applying 6 fixes, and purging test identities from the dataset.

Three of those defects would have completely distorted executive decisions if we had shipped them unchecked:

| Defect found in audit | What the dashboard showed | What was actually true |
|---|---|---|
| Automation traffic mixed with human usage | Healthy-looking developer spend | **84.3% of reported spend** came from automation (SDK) traffic, not interactive developers |
| Misleading time-window label | "30-day" totals on the header | The underlying dataset only held **22 hours** of live collection |
| Unsegmented power-user skew | Broad-based spend across the org | The **top 3 users accounted for 51.2%** of spend |

This is the core lesson of [AI enablement](/ai-enablement/) measurement: raw telemetry is not a KPI. If an SDK batch job accounts for 84.3% of your token cost and sits in the same chart as interactive Claude Code sessions, you will overestimate developer adoption and misdiagnose where your budget is going.

Separating interactive CLI sessions from SDK automation, purging test accounts, fixing window labels, and showing distribution alongside totals turned a misleading chart into a defensible operational tool.

## Solving the Team plan's missing limit-hit signal

One genuine gap on the Claude Team plan is visibility into seat rate limits. Developers complain in Slack that "Claude is down" or "I keep getting cut off," and engineering managers have no way to tell whether the developer burned through their personal allocation or Anthropic's platform throttled the org.

I built per-developer limit-hit detection on top of the telemetry stream. We verified a real limit hit reaching the collector end to end, and used the **retry count** pattern to separate two very different operational events:

- **Developer ran out:** Sustained retries isolated to a single developer's seat—a signal for seat-tier upgrade or workflow coaching (for example, bloated context windows).
- **Platform throttled:** Correlated retries across multiple developers in the same window—an upstream capacity event, not a user problem.

That single distinction saves hours of guesswork during rollouts and directly informs which seats actually justify higher tiers.

## Why "no telemetry, no Claude" beats enforcement scripts

Getting the first 24 developers onto telemetry is easy; getting the remaining 80% to keep it enabled is where most internal platforms fail. The first instinct in engineering orgs is to write a nightly compliance script that scans machines, pings people on Teams, and creates nagging tickets.

I proposed a simpler structural rule instead: **"no telemetry, no Claude."** Access to the managed Claude Code setup is bundled with the telemetry configuration. Leadership accepted it and rolled it out org-wide, so all Claude Code usage is now measured by default without anyone babysitting an enforcement script.

## Pairing telemetry with pulse surveys and honesty rules

Telemetry tells you *how much* people use a tool. It never tells you *why* the quiet majority is holding back. To close that gap, I ran two short internal pulse surveys alongside the telemetry rollout:

- **Round 1 (17 responses):** 76% used AI most days or more, and 81% felt more effective.
- **Round 2 (23 responses across ~10 teams):** 14 of 23 saved 3+ hours every two weeks (6 saved 8+ hours), and the **#1 blocker was distrust of AI output (12 of 23 respondents)**.

That single survey finding—more than half of respondents naming distrust of output—explained what telemetry alone could not. You do not fix distrust by nagging people to burn more tokens. You fix it by putting `CLAUDE.md` context in repos, shipping a clean internal MCP bundle, and writing down verification rules engineers actually trust.

Just as important are the **honesty rules** we attached to every leadership report and dashboard:

1. **Team aggregates only.** Never publish individual developer leaderboards or rank engineers by token spend or acceptance rate.
2. **Label every estimate.** Keep measured system data strictly separated from self-reported time savings or vendor estimates.
3. **Correlation, not isolated attribution.** When delivery metrics move during a rollout, present them honestly alongside confounding factors rather than claiming AI alone caused the shift.

When developers see that telemetry is used to fix rate limits, right-size seat tiers, and unblock teams—not to police individuals—adoption stops being a political fight.

## What to do next

If you are running Claude Code on the Team plan and flying blind, start with three steps: verify OTel export on one machine with a local test rig (check the URL scheme), stand up a minimal collector into your existing cloud logging stack, and audit your first 1,000 rows before putting a chart in front of leadership.

If you want help setting up Claude Code telemetry, AI KPIs, and an org-wide rollout for your engineering team, see how I run [AI enablement for engineering teams](/ai-enablement/), or start with an [AI-readiness audit](/ai-readiness-audit/) to agree on the right metrics before you build.
