# Costroid schemas

Open, versioned contracts for [Costroid](https://github.com/Costroid/costroid), the cost check for pull requests, and Costroid Platform.

| Contract                                         | What it fixes                                                                                                                  |
| ------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------ |
| [`tags/v0.9`](tags/v0.9/README.md)               | The same tags, plus what a change does to a resource's monthly cost at the SKU of the row. |
| [`tags/v0.8`](tags/v0.8/README.md)               | The same tags, plus the resource an infrastructure estimate prices, what the change adds to its monthly cost, and its project. |
| [`tags/v0.7`](tags/v0.7/README.md)               | The same tags, plus a workload a repository or a caller names, a cache row's uncached price, and the mapping to the FOCUS semantic conventions. |
| [`tags/v0.6`](tags/v0.6/README.md)               | The same tags, plus the value of `costroid/origin` that marks a recorded run's rows, which nothing sends or stores.            |
| [`tags/v0.5`](tags/v0.5/README.md)               | The same tags, plus where a session ran when it ran outside a CI run, and `costroid/repo` in lower case.                       |
| [`tags/v0.4`](tags/v0.4/README.md)               | The same tags, plus the repository's visibility as the CI system states it.                                                    |
| [`tags/v0.3`](tags/v0.3/README.md)               | The same tags, plus a work item, an experiment's arm and a team that a caller names.                                           |
| [`tags/v0.2`](tags/v0.2/README.md)               | The tags that join a FOCUS row to a pull request, and the mapping to OpenTelemetry.                                            |
| [`tags/v0.1`](tags/v0.1/README.md)               | The same tags, before the assumed cache lifetime.                                                                              |
| [`focus-row/v0.14`](focus-row/v0.14/README.md)   | One row per model request per token class, and one for the request's web searches: as v0.13, plus the change at each SKU of an estimate. |
| [`focus-row/v0.13`](focus-row/v0.13/README.md)   | One row per model request per token class: as v0.12, plus the id the bill writes for an estimate's resource.                   |
| [`focus-row/v0.12`](focus-row/v0.12/README.md)   | One row per model request per token class: as v0.11, with the tag set that names an estimate's resource, change and project.   |
| [`focus-row/v0.11`](focus-row/v0.11/README.md)   | One row per model request per token class: as v0.10, in FOCUS 1.5 with the columns v0.8 added, and a request key on every model request's row. |
| [`focus-row/v0.10`](focus-row/v0.10/README.md)   | One row per model request per token class: as v0.9, with `PricingCategory` `Dynamic` on an infrastructure estimate priced from a price the provider varies. |
| [`focus-row/v0.9`](focus-row/v0.9/README.md)     | One row per model request per token class: as v0.7, on FOCUS 1.4, with the tag set that names a workload and a cache row's uncached price. |
| [`focus-row/v0.8`](focus-row/v0.8/README.md)     | One row per model request per token class: as v0.7, in FOCUS 1.5, with the requester, the SKU price details and a request key. |
| [`focus-row/v0.7`](focus-row/v0.7/README.md)     | One row per model request per token class: as v0.6, plus the tag value that marks a recorded run's rows.                       |
| [`focus-row/v0.6`](focus-row/v0.6/README.md)     | One row per model request per token class: as v0.5, plus the tag that marks a row from a developer's machine.                  |
| [`focus-row/v0.5`](focus-row/v0.5/README.md)     | One row per model request per token class, in FOCUS 1.4, with a strict profile for readers that merge it with provider data.   |
| [`focus-row/v0.4`](focus-row/v0.4/README.md)     | The same row, before the repository's visibility.                                                                              |
| [`focus-row/v0.3`](focus-row/v0.3/README.md)     | The same row, before the strict profile and the tags a caller names.                                                           |
| [`focus-row/v0.2`](focus-row/v0.2/README.md)     | The same row, before the 30-minute and 12-hour cache write classes.                                                            |
| [`focus-row/v0.1`](focus-row/v0.1/README.md)     | The same row, before region and service tier columns.                                                                          |
| [`status/v0.1`](status/v0.1/README.md)           | What a run has spent while its agent works: spend per basis, cap, grade and counts.                                            |
| [`receipt/v0.2`](receipt/v0.2/README.md)         | The same counts, plus the commit they were written for and what the receipt leaves out.                                        |
| [`receipt/v0.1`](receipt/v0.1/README.md)         | The token counts of a developer's own agent sessions on one branch, posted on the pull request. It states no amount.           |
| [`result/v0.7`](result/v0.7/README.md)           | One object per Costroid report: its figures, the rows it was built from, the pull request's total and an agent's own figure.   |
| [`result/v0.8`](result/v0.8/README.md)           | One object per Costroid report: as v0.7, plus the recorded run a report shows in place of the pull request's own.              |
| [`result/v0.9`](result/v0.9/README.md)           | One object per Costroid report: as v0.8, plus the figures OpenCode and Copilot CLI state, each in its own unit.                |
| [`result/v0.10`](result/v0.10/README.md)         | One object per Costroid report: as v0.9, plus the infrastructure estimates, stated apart from the figures.                     |
| [`result/v0.11`](result/v0.11/README.md)         | One object per Costroid report: as v0.10, plus the P95 limit, a multiple of the P95 of the agent's earlier runs.               |
| [`result/v0.12`](result/v0.12/README.md)         | One object per Costroid report: as v0.11, plus the repository's own policy pack and its results.                               |
| [`result/v0.13`](result/v0.13/README.md)         | One object per Costroid report: as v0.12, plus the developer-machine sessions a receipt states, apart from the figures.        |
| [`result/v0.14`](result/v0.14/README.md)         | One object per Costroid report: as v0.13, plus a rule demoted by its override rate, read from a ledger.                        |
| [`result/v0.15`](result/v0.15/README.md)         | One object per Costroid report: as v0.14, plus whether the rows are a recorded run shipped with the program.                   |
| [`result/v0.23`](result/v0.23/README.md)         | One object per Costroid report: as v0.22, plus the charges by use that a free resource beside a planned one ends. |
| [`result/v0.24`](result/v0.24/README.md)         | One object per Costroid report: as v0.23, plus the plans a run left out because the change reaches more than it makes. |
| [`result/v0.25`](result/v0.25/README.md)         | One object per Costroid report: as v0.24, plus settings by the names a template, a Bicep file or a Pulumi program gives them, the CDK construct that makes a resource, and what a report takes from an earlier one on the same commit. |
| [`result/v0.26`](result/v0.26/README.md)         | One object per Costroid report: as v0.25, plus the earlier commit whose failed infrastructure limit a report keeps, and a plan that was not shown to be of the newest commit. |
| [`result/v0.27`](result/v0.27/README.md)         | One object per Costroid report: as v0.26, plus what the change does to the price of use, as a share, and what it asks of a Kubernetes cluster. |
| [`result/v0.28`](result/v0.28/README.md)         | One object per Costroid report: as v0.27, plus the projects whose infrastructure estimate was not available, and why. |
| [`result/v0.29`](result/v0.29/README.md)         | One object per Costroid report: as v0.28, plus what a figure, an estimate, a cluster and a receipt leave out. |
| [`result/v0.30`](result/v0.30/README.md)         | One object per Costroid report: as v0.29, plus the usage keys that an estimate with no figure waits for, the releases rendered without values that the job could not read, and a deployment that a change takes out. |
| [`result/v0.31`](result/v0.31/README.md)         | One object per Costroid report: as v0.30, plus the plans and the Kubernetes deployments that a month leaves out because the pull request does not change them. |
| [`result/v0.32`](result/v0.32/README.md)         | One object per Costroid report: as v0.31, plus the parts of an estimate that no price matched, apart from those charged for a use that nobody stated.          |
| [`result/v0.33`](result/v0.33/README.md)         | One object per Costroid report: as v0.32, plus what the month's runs on pull requests cost, and why a monthly budget had no whole month to read. |
| [`result/v0.22`](result/v0.22/README.md)         | One object per Costroid report: as v0.21, plus the web searches a figure holds and what they cost. |
| [`result/v0.21`](result/v0.21/README.md)         | One object per Costroid report: as v0.20, plus an estimate that does not hold every resource, a change set with no change, a commit with no project to plan, and settings that cost less, each with its project. |
| [`result/v0.20`](result/v0.20/README.md)         | One object per Costroid report: as v0.19, plus the limit on what a change adds to an estimate, and reports with no agent.      |
| [`result/v0.19`](result/v0.19/README.md)         | One object per Costroid report: as v0.18, plus the savings opportunities that name a resource the pull request changes.        |
| [`result/v0.18`](result/v0.18/README.md)         | One object per Costroid report: as v0.17, plus an estimate not available for want of a price key, and prices not built from any provider's list. |
| [`result/v0.17`](result/v0.17/README.md)         | One object per Costroid report: as v0.16, plus how well the prompt cache worked on each model, with its hit rate and cost efficiency. |
| [`result/v0.16`](result/v0.16/README.md)         | One object per Costroid report: as v0.15, plus an infrastructure budget in the currency it states.                             |
| [`result/v0.6`](result/v0.6/README.md)           | The same object, before an agent's own figure and two run reasons.                                                             |
| [`result/v0.5`](result/v0.5/README.md)           | The same object, before the rows' digests and the lifetime total.                                                              |
| [`integration/v0.23`](integration/v0.23/README.md) | What everything cost at Anthropic since the last bill, by its own count and at its list price. |
| [`integration/v0.22`](integration/v0.22/README.md) | Which merged pull requests were reverted by which, the six daily limits on what a CI job states, by name in `GET /quotas`, and a tenant with no region. |
| [`integration/v0.21`](integration/v0.21/README.md) | What a tenant counted on a day, such as its orders by product, from a nightly job on its side. |
| [`integration/v0.20`](integration/v0.20/README.md) | The bills of Anthropic and OpenAI from a scheduled run on the tenant's side, and how that run ended. |
| [`integration/v0.18`](integration/v0.18/README.md) | The match also answers the entries of a list of cheaper settings, each with the settings to write. |
| [`integration/v0.16`](integration/v0.16/README.md) | Rows of focus-row/v0.14, an estimate that priced nothing, and a month that is whole on a person's word. |
| [`integration/v0.15`](integration/v0.15/README.md) | Rows, merges and closures from a GitLab server the team runs itself.                                                         |
| [`integration/v0.14`](integration/v0.14/README.md) | A merge fact that a job on GitLab.com proves with its own ID token.                                                          |
| [`integration/v0.13`](integration/v0.13/README.md) | How much of a price each resource used last month, read from the bill, and rows of focus-row/v0.13.                          |
| [`integration/v0.12`](integration/v0.12/README.md) | Rows of focus-row/v0.12 with tags/v0.8: an estimate's row names its resource, its monthly change and its project.            |
| [`integration/v0.11`](integration/v0.11/README.md) | The opportunities a merged pull request names, and the read that says which open opportunities name a resource.                |
| [`integration/v0.10`](integration/v0.10/README.md) | Rows of focus-row/v0.11 with tags/v0.7: a workload, a cache row's uncached price, and an estimate at a Spot price.          |
| [`integration/v0.9`](integration/v0.9/README.md) | A pull request closed without a merge, its withdrawal when reopened, and a sweep of every closure.                             |
| [`integration/v0.8`](integration/v0.8/README.md) | Rows of focus-row/v0.8 in FOCUS 1.5, the refusal of bytes another batch holds, and an attesting run in any attempt.            |
| [`integration/v0.7`](integration/v0.7/README.md) | A gateway key attested by a protected run, its spend, and the pull request read from the run token.                            |
| [`integration/v0.6`](integration/v0.6/README.md) | A merge fact graded only from a protected branch and stored with that branch, and repository names compared in lower case.     |
| [`integration/v0.5`](integration/v0.5/README.md) | One fact per merged pull request, and a reconciliation result per credential and UTC day.                                      |
| [`integration/v0.4`](integration/v0.4/README.md) | A batch of token_verified rows bound to its run, and the refusal of a restatement from another run.                            |
| [`integration/v0.3`](integration/v0.3/README.md) | Rows of focus-row/v0.5 and tags of tags/v0.4, and the refusal of a strict-profile row.                                         |
| [`integration/v0.2`](integration/v0.2/README.md) | The run token, row identity, cost refusals and month-wide restatement.                                                         |
| [`integration/v0.1`](integration/v0.1/README.md) | Tenant identity, installation proof, tokens, exports and quotas, in OpenAPI 3.1.                                               |

## Why it exists

Costroid and Costroid Platform share nothing but these files. Any other tool can read the same rows or implement the same contract.

## Install

```sh
git clone https://github.com/Costroid/costroid-schemas
cd costroid-schemas
npm ci
```

Node.js 22 or later. The one dependency is [Ajv](https://ajv.js.org/), pinned in `package.json`.

## First command

```sh
node scripts/validate.mjs
```

It checks every file in `examples/` against its schema and confirms that every file in `examples/rejected/` fails. The last line reads:

```text
all examples match their schemas
```

## Versions

A version is a directory, and the version number is in every path. A published version never changes in place: a change is a new directory, and the old one stays.

Version numbers of one contract need not form one line. `focus-row/v0.8` is the row on FOCUS 1.5, and `focus-row/v0.9` is version 0.7 on FOCUS 1.4 with `tags/v0.7`. `focus-row/v0.10` stays on FOCUS 1.4 too. The two lines meet in `focus-row/v0.11`, on FOCUS 1.5 with `tags/v0.7`, `focus-row/v0.12` is that version with `tags/v0.8`, `focus-row/v0.13` adds `ResourceId` to it, and `focus-row/v0.14` adds web searches, with `tags/v0.9`.

## Licence

Apache-2.0. Costroid does not relicense this repository. Contributions are under the [Developer Certificate of Origin](CONTRIBUTING.md).
