---
title: "Claude Code Telemetry on the Team Plan for Under $50/Month"
seo_title: "Claude Code Telemetry on the Team Plan (Under $50/mo)"
og_title: "Claude Code Telemetry on the Team Plan (Under $50/mo)"
title_suffix: false
last_modified_at: 2027-01-02
description: "Measure Claude Code usage on the Team plan without Enterprise: a sub-$50/month OpenTelemetry pipeline, the settings to deploy, and a dashboard audit."
topic: agentic-coding
tags: [claude-code, telemetry, ai-kpis, ai-adoption, developer-productivity]
featured: true
cta: company
image: /assets/img/og/writing/claude-code-telemetry-team-plan.png
image_alt: "Writing: Measure Claude Code on the Team plan, under $50 a month. Ivan Kyuchukov."
takeaways:
  - Claude Code's OpenTelemetry export works on any plan, Team included. The built-in Team analytics page shows mostly overall numbers, so steering a rollout needs your own pipeline.
  - Managed settings, a collector on Azure Container Apps, Log Analytics and Power BI run for under $50/month. The pipeline went live 7 days after design, and 24 developers were reporting 22 hours later.
  - Audit the dashboard before executives see it. Ours mixed automation traffic into developer totals and put a 30-day label on 22 hours of data.
  - A structural rule ("no telemetry, no Claude") beats nightly enforcement scripts, and team-level aggregates beat individual leaderboards.
faq:
  - q: Does Claude Code OpenTelemetry export require a Claude Enterprise plan?
    a: No. Anthropic's docs say OpenTelemetry export works on any plan. On the Team plan, you deploy it through managed settings and point it at your own collector. Team admins also get a built-in analytics page, but it shows mostly overall numbers, with no granular views.
  - q: How much does a self-hosted Claude Code telemetry pipeline cost?
    a: Ours, an OpenTelemetry Collector on Azure Container Apps writing to Azure Log Analytics and queried by Power BI, was estimated at under $50/month for a rollout of about 150 seats.
  - q: Does Claude Code telemetry export prompts or source code?
    a: Not by default. Prompt text and tool details are redacted unless you turn on OTEL_LOG_USER_PROMPTS or OTEL_LOG_TOOL_DETAILS. Events can include the user's email when they sign in with a Claude account, which is personal data under GDPR, so report team aggregates only.
  - q: How do you tell if a developer hit their seat rate limit or the platform throttled?
    a: Claude Code emits a claude_code.api_error event when it gives up on a request, with the HTTP status code and the number of attempts. Errors and retries on one user point to a personal seat limit; errors across several developers in the same window point to platform-level throttling.
---

You do not need a Claude Enterprise contract to measure Claude Code usage across an engineering organization. On the Claude Team plan, you can export OpenTelemetry metrics and events directly from the CLI into your own collector, store them in a log workspace, and report team-level adoption in Power BI for under $50/month.

When I started leading AI enablement at a regulated European health-tech SaaS company, with about 100 people in R&D and a Claude rollout of about 150 seats, leadership had no visibility into how Claude Code was being used. The assumption was simple: we are on the Team plan, so we cannot get usage telemetry until we upgrade to Enterprise. That assumption was wrong, and proving it wrong changed the whole measurement program.

## What does the Team plan give you, and what is missing?

Before designing a single dashboard, I checked two things: Anthropic's documentation and the Claude Code CLI itself. Both confirmed that OpenTelemetry export works on the Team plan. Anthropic's docs now say plainly that it works on any plan.

Team plan admins also get Anthropic's built-in Claude Code analytics page. It is a start, but it is very limited: mostly overall numbers, with no granular views. Steering a rollout needs more than that, such as usage by team, interactive sessions kept apart from automation, and a signal for when developers hit their limits. That is what your own telemetry gives you.

Before settling on an OTel pipeline, I also tested 7 `ccusage`-style local usage trackers. All of them failed the same organizational requirement: they read local JSONL logs on a single machine and do not aggregate across a developer fleet. They are useful for personal debugging, not for answering a CTO's question about whether 150 paid seats are being used.

Seat data alone paid off early. A noticeable share of users sat on Premium seats, and without usage data nobody could tell whether they were power users hitting limits or light users who belonged on a lower tier. Measurement is not only about proving ROI. It is how you stop paying for seats nobody needs.

## The sub-$50/month fleet telemetry architecture

The goal was a pipeline that a regulated .NET and TypeScript shop on Azure DevOps could deploy in a week, govern under GDPR, and run without a new vendor contract. It has four parts:

1. **Endpoint configuration:** managed settings and Claude Code hooks deployed to developer machines, pointing the CLI's OpenTelemetry exporter at our collector.
2. **Ingestion:** a lightweight OpenTelemetry Collector on Azure Container Apps.
3. **Storage and querying:** an Azure Log Analytics workspace receiving the OTel metrics and events, with a privacy checklist so prompts and source code never leave the machine.
4. **Reporting:** Power BI dashboards querying Log Analytics at team level.

Total estimated infrastructure cost: **under $50/month**.

### Which settings do you deploy?

Claude Code reads its telemetry settings from environment variables, and the managed settings file is where you set them for a whole fleet. A minimal `managed-settings.json`:

```json
{
  "env": {
    "CLAUDE_CODE_ENABLE_TELEMETRY": "1",
    "OTEL_METRICS_EXPORTER": "otlp",
    "OTEL_LOGS_EXPORTER": "otlp",
    "OTEL_EXPORTER_OTLP_PROTOCOL": "grpc",
    "OTEL_EXPORTER_OTLP_ENDPOINT": "https://otel.example.com:4317"
  }
}
```

The file goes in `/Library/Application Support/ClaudeCode/` on macOS, `/etc/claude-code/` on Linux and WSL, and `C:\Program Files\ClaudeCode\` on Windows. Because the exporter settings are in the managed file too, no user or project setting can switch them off or send the data elsewhere.

If your collector needs a token, add `OTEL_EXPORTER_OTLP_HEADERS`. Leave `OTEL_LOG_USER_PROMPTS` and `OTEL_LOG_TOOL_DETAILS` off, which is the default, so prompt text and tool inputs stay out of the export. Check [Anthropic's monitoring docs](https://code.claude.com/docs/en/monitoring-usage) for the current list before you deploy.

### Catching a silent export bug before fleet rollout

Never push telemetry configuration straight to 100 developer machines. I built a local test rig first, to check ingestion end to end from a real Claude Code session into the collector. It caught a configuration defect immediately: with the endpoint URL set without a scheme (`https://`), the exporter failed silently and emitted nothing. No crash and no warning, just an empty dashboard that would have looked like zero adoption.

With that fixed, the pipeline went live **7 days after design**. Within **22 hours of go-live**, 24 developers were reporting telemetry automatically.

## Audit the dashboard before executives see it

The fastest way to lose credibility in an AI rollout is to hand the CTO a dashboard full of unverified numbers. Before leadership relied on our Power BI views, I ran a reconciliation audit: **12 queries and 3,068 rows reconciled four ways**, 12 defects ranked, 6 fixes applied, and test identities purged from the dataset.

Three of those defects would have distorted executive decisions:

| Defect found in audit | What the dashboard showed | What was actually true |
|---|---|---|
| Automation traffic mixed with human usage | Healthy-looking developer spend | **Most of the reported spend** came from automation (SDK) traffic, not interactive developers |
| Misleading time-window label | "30-day" totals in the header | The dataset held only **22 hours** of live collection |
| Power users hidden in the totals | Spend spread across the org | **A handful of users** accounted for about half of all spend |

This is the core lesson of [AI enablement](/ai-enablement/) measurement: raw telemetry is not a KPI. If an SDK batch job accounts for most of your token cost and sits in the same chart as interactive Claude Code sessions, you will overestimate developer adoption and misread where the budget goes.

Separating interactive sessions from SDK automation, purging test accounts, fixing window labels, and showing the distribution alongside totals turned a misleading chart into a tool leadership could defend.

## Telling a seat limit from platform throttling

One real gap on the Team plan is visibility into seat rate limits. Developers say in Slack that "Claude is down" or "I keep getting cut off," and engineering managers cannot tell whether the developer used up their own allocation or the platform throttled everyone.

I built per-developer limit-hit detection on top of the telemetry stream. Claude Code emits a `claude_code.api_error` event when it gives up on a request, with the HTTP status code and the number of attempts. We verified a real limit hit reaching the collector end to end, then used the retry pattern to separate two very different events:

- **The developer ran out:** sustained errors and retries on one developer's seat. That is a signal for a seat-tier upgrade or workflow coaching, for example on bloated context windows.
- **The platform throttled:** errors across several developers in the same window. That is an upstream capacity event, not a user problem.

That one distinction saves hours of guesswork during a rollout, and it shows which seats justify a higher tier.

## Why "no telemetry, no Claude" beats enforcement scripts

Getting the first 24 developers onto telemetry is easy. Keeping it on for everyone is where most internal platforms fail. The first instinct in engineering orgs is a nightly compliance script that scans machines, pings people on Teams, and opens nagging tickets.

I proposed a simpler structural rule instead: **"no telemetry, no Claude."** Access to the managed Claude Code setup comes with the telemetry configuration. Leadership accepted it and rolled it out org-wide, so all Claude Code usage is now measured by default, with no enforcement script to babysit.

## Pair telemetry with pulse surveys and honesty rules

Telemetry tells you *how much* people use a tool. It never tells you *why* the quiet majority holds back. To close that gap, I ran two short internal pulse surveys alongside the rollout. Most respondents already used AI on most days, felt more effective, and reported saving hours every two weeks. But the most common blocker, named by more than half of respondents, was **distrust of AI output**.

That finding explained what telemetry could not. You do not fix distrust by pushing people to use more tokens. You fix it with `CLAUDE.md` context in repos, a clean internal MCP bundle, and written [rules for verifying AI-generated code](/writing/verify-ai-generated-code-gdpr/) that engineers trust.

Just as important are the **honesty rules** we attached to every leadership report and dashboard:

1. **Team aggregates only.** Never publish individual leaderboards or rank engineers by token spend or acceptance rate. Anthropic's built-in analytics page can show a leaderboard; keep it out of leadership reports.
2. **Label every estimate.** Keep measured system data apart from self-reported time savings and vendor estimates.
3. **Correlation, not attribution.** When delivery metrics move during a rollout, present them with the confounding factors, rather than claiming AI alone caused the change.

When developers see that telemetry is used to fix rate limits, right-size seats and unblock teams, not to police individuals, adoption stops being a political fight. The [case study](/work/health-tech-ai-enablement/) shows where this telemetry fits in the wider rollout.

## What to do next

If you run Claude Code on the Team plan with no usage data, start with three steps: verify OTel export on one machine with a local test rig (check the URL scheme), stand up a minimal collector in your existing cloud logging stack, and audit your first 1,000 rows before a chart goes in front of leadership.

If you want help setting up Claude Code telemetry, AI KPIs and an org-wide rollout, see how I run [AI enablement for engineering teams](/ai-enablement/), or start with an [AI-readiness audit](/ai-readiness-audit/) to agree on the right metrics before you build.
