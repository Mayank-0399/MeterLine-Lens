# Developer log

Short notes on how the app works and why a few choices were made. The dated delivery story is in [BUILD_LOG.md](BUILD_LOG.md).

## Cost calculation

The engine in src/lib/cost-engine.ts starts with input and output token costs. It then evaluates the selected model, cache, batch, routing and optional capacity discount. The breakdown follows the same order. This makes it easier to spot double counting.

The current model stays in the scenario until the user opts into a switch. A suggested model can still be shown for review. Routing only applies to the chosen share of easy requests.

## Draft intake

The intake route sends the description to OpenAI only when the user asks for a draft. The response must pass the schema before it can be reviewed. Missing fields stay visible for editing. If the request fails, the description stays in the form and manual entry still works.

The server limits body size, output size and call time. Redis reserves a small budget before a call. Without the required services, intake stops safely.

## Reports and contact details

Report creation recalculates on the server. Public snapshots use numbered workload names. Email and contact details go into a separate record. A failed email can still return the saved report link.

## Interface work

The workspace uses three dark themes with shared CSS variables. The cost chart compares current spend with the selected scenario. The recommendation cards show the same numbers, the routing split and eligible models. The carousel supports buttons, keyboard navigation and swiping.

The UI uses the system font stack. SF Pro is used where the operating system provides it. Reduced-motion settings turn down animation.

## Release notes

On 27 December, main at 3b58ba0 was deployed to [Vercel](https://meterline-lens.vercel.app). The production deployment reached Ready and the page loaded in a browser. The canonical APP_URL was set and the build was redeployed.

The calculator works without service keys. AI intake, saved reports and email still need the matching production credentials and a live check.
