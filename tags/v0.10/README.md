# Per-PR tag convention, version 0.10

These tags join a FOCUS row to the pull request that caused it. They sit in the FOCUS `Tags` column. The schema is [`tags.schema.json`](tags.schema.json).

Version 0.10 is [version 0.9](../v0.9/README.md) with a closer reading of one key. `costroid/sku_monthly_change` is what the change does to a resource's monthly cost at the price of the row, where version 0.9 stated it at the row's SKU. One SKU can have several prices, and a bill can state each of them on a line of its own. A row at 0 now stands for each price that a part leaves. The values still add up by SKU. [Changes from 0.9](#changes-from-09) lists what changed.

All names and figures in `examples/` are synthetic.

## The prefix

Every key starts with `costroid/`.

FOCUS 1.4 requires a provider-defined tag key to carry "a predetermined, provider-specified tag key prefix" and says that prefix should be publicly documented ([Tags, FOCUS 1.4](https://github.com/FinOps-Open-Cost-and-Usage-Spec/FOCUS_Spec/blob/v1.4/specification/datasets/cost_and_usage/columns/tags.md), retrieved 2026-11-01). This section is that documentation. The slash follows the example in the same document.

The prefix is reserved. A key under `costroid/` that this version does not define is rejected. A key without the prefix is a user-defined tag and passes through, with a string, number, boolean or null value. The hosted ingest path, `costroid serve`, is the exception. It drops every key outside the prefix before storage and counts it by name, because a free-form key and value are where content would hide.

A proposal to FOCUS for a neutral prefix would be a new version of this convention.

## The tags

Every value is a string. A tag with no value is omitted, never written as null or as a placeholder.

| Key                          | Required on                     | Value                                                                                                 |
| ---------------------------- | ------------------------------- | ----------------------------------------------------------------------------------------------------- |
| `costroid/repo`              | `exact` and `windowed` rows     | Host and path, no scheme, in lower case, the whole string with its host: `github.com/example/widgets` |
| `costroid/pr`                | `exact` rows                    | The pull request number                                                                               |
| `costroid/commit_sha`        | `exact` rows                    | The full head commit, lower case                                                                      |
| `costroid/workflow_run_id`   | `exact` rows                    | The CI run                                                                                            |
| `costroid/session_id`        | rows from a developer's machine | The agent session. A join, never a credential                                                         |
| `costroid/agent`             | model request rows              | `claude-code`, `codex`, `copilot`, `cursor`, `opencode`                                               |
| `costroid/agent_version`     | never                           | The agent's own version string                                                                        |
| `costroid/model`             | model request rows              | The model that served the request                                                                     |
| `costroid/cost_source`       | every row                       | What produced the figure                                                                              |
| `costroid/cost_basis`        | every row                       | Closed, below                                                                                         |
| `costroid/attribution_grade` | every row                       | Closed, below                                                                                         |
| `costroid/enforcement_grade` | every row                       | Closed, below                                                                                         |
| `costroid/run_identity`      | every row                       | Closed, below                                                                                         |
| `costroid/assumed_ttl`       | assumed cache writes            | Closed, below                                                                                         |
| `costroid/work_item`         | never                           | An issue key. [Tags a caller names](#tags-a-caller-names)                                             |
| `costroid/arm`               | never                           | An experiment's arm. [Tags a caller names](#tags-a-caller-names)                                      |
| `costroid/team`              | never                           | A team. [Tags a caller names](#tags-a-caller-names)                                                   |
| `costroid/workload`          | never                           | A workload. [Tags a caller names](#tags-a-caller-names)                                               |
| `costroid/uncached_unit_price` | never                         | A price, [below](#costroiduncached_unit_price)                                                        |
| `costroid/repo_visibility`   | never                           | Closed, below                                                                                         |
| `costroid/origin`            | never                           | Closed, below                                                                                         |
| `costroid/estimate_quality`  | rows priced from a price bundle | Closed, below. [Estimates priced from a price bundle](#estimates-priced-from-a-price-bundle)          |
| `costroid/price_bundle`      | rows priced from a price bundle | The bundle and its manifest. [Estimates priced from a price bundle](#estimates-priced-from-a-price-bundle) |
| `costroid/resource`          | never                           | A resource's address. [The resource an estimate prices](#the-resource-an-estimate-prices)             |
| `costroid/monthly_change`    | never                           | An amount. [The resource an estimate prices](#the-resource-an-estimate-prices)                        |
| `costroid/sku_monthly_change` | never                          | An amount. [The change at each price](#the-change-at-each-price)                                      |
| `costroid/project`           | never                           | A project. [The resource an estimate prices](#the-resource-an-estimate-prices)                        |

`costroid/cost_source` is open, because the ledger does not know what kind of cost a row carries. This version defines `agent_stream` (the wrapper read the agent's own result stream), `agent_session_file` (the wrapper read the session or rollout file the agent wrote), `otlp` (the OTLP endpoint) and `provider_report` (the provider's usage or cost report). An adapter names itself.

## Closed vocabularies

### `costroid/cost_basis`

| Value             | Label           | The figure is                                                                                                                         |
| ----------------- | --------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| `measured`        | Measured        | Agent-reported tokens and web searches times the pinned catalog at list                                                               |
| `list_equivalent` | List-equivalent | Tokens of an agent billed by seat or credit, times the published API rate. No invoice exists, and the figure is never shown as billed |
| `estimate`        | Estimate        | A call-site inventory times assumptions, or an infrastructure estimator's output                                                      |
| `billed`          | Billed          | The provider's figure from its usage and cost report                                                                                  |
| `derived`         | Derived         | Tokens times a rate derived from GPU cost and measured throughput                                                                     |

### `costroid/attribution_grade`

A grade is a property of the join, not of the agent. A session id joins a row and never earns `exact`: Anthropic's usage `session_id` is a Managed Agents id, null outside a managed session, so a Claude Code `session.id` cannot filter Anthropic's report ([usage analytics, Anthropic](https://platform.claude.com/docs/en/api/beta/organization/analytics/usage.md), retrieved 2026-11-01).

| Value          | The join                                                                                                               |
| -------------- | ---------------------------------------------------------------------------------------------------------------------- |
| `exact`        | A credential the wrapper controls ties the tokens to the pull request, and the provider's report can be filtered by it |
| `windowed`     | Actor, time window and repository are the only join                                                                    |
| `unattributed` | Anything else, including every row whose run identity was not token-verified                                           |

### `costroid/enforcement_grade`

A grade is never shown as stronger than it is. A gateway limit that fails open on store errors is recorded as `none` for that run.

| Value              | What held the run to its budget                                                       |
| ------------------ | ------------------------------------------------------------------------------------- |
| `gateway-precheck` | A per-job virtual key, checked before each request. The overshoot bound is on the row |
| `agent-flag`       | The agent's own budget flag, a client-side estimate that can pass the cap             |
| `wrapper-watchdog` | The wrapper priced the agent's event stream and stops the process at the cap          |
| `provider`         | Only the vendor's budget applies                                                      |
| `none`             | Nothing                                                                               |

### `costroid/run_identity`

| Value            | Meaning                                                  |
| ---------------- | -------------------------------------------------------- |
| `token_verified` | The run identity came from the CI system's OIDC ID token |
| `unverified`     | It did not                                               |

`unverified` forces `costroid/attribution_grade` to `unattributed`. The schema enforces this.

### `costroid/assumed_ttl`

A cache write's source did not state its lifetime, and an adapter's rule assigned one. A row whose source stated the lifetime omits this tag.

| Value | The rule assigned | The row's class   |
| ----- | ----------------- | ----------------- |
| `5m`  | Five minutes      | `cache_write_5m`  |
| `1h`  | One hour          | `cache_write_1h`  |
| `30m` | 30 minutes        | `cache_write_30m` |
| `12h` | 12 hours          | `cache_write_12h` |

This schema closes the values. [Row version 0.6](../../focus-row/v0.6/README.md#assumed-lifetimes) holds the value to the row's class and lists each source's rule.

### `costroid/uncached_unit_price`

The list price of uncached input for the request a cache row belongs to: the same model, service tier, region and context tier, from the catalog release that priced the row and on the same day. It is a decimal string in the row's `PricingUnit` and currency, so a cache row's tokens cost `PricingQuantity` times this price as uncached input. A writer looks the price up with the query that priced the row, with the class changed to `input_uncached`, and writes it on `cache_read` and `cache_write_*` rows alone. [Row version 0.9](../../focus-row/v0.9/README.md#what-caching-saved) holds the key to those classes.

The tag is absent when the catalog priced no uncached input for that query, and on rows of a writer that does not state it. A reader then has no uncached price for the row and says so: it never reads the row's own price, or 0, in its place.

A cost figure never reads the tag. It lets a reader state the Tokenomics Foundation's cache cost efficiency: 1 − the cost of the input as billed ÷ the cost of the same input uncached, both at list. `costroid/uncached_unit_price` has no OpenTelemetry attribute.

### `costroid/repo_visibility`

Who can read the repository the run belongs to, as the CI system states it to the job. A writer of rows reads it from the job and never asks the host. When the CI system does not state it, or states a value outside these three, the tag is omitted, never guessed.

| Value      | The repository is |
| ---------- | ----------------- |
| `public`   | Public            |
| `private`  | Private           |
| `internal` | Internal          |

| CI system      | Where the value comes from                                                                                           |
| -------------- | -------------------------------------------------------------------------------------------------------------------- |
| GitHub Actions | The event file at `GITHUB_EVENT_PATH`: `repository.visibility`, else `repository.private`, where `true` is `private` |
| GitLab CI      | The variable `CI_PROJECT_VISIBILITY`                                                                                 |

A row that states `costroid/repo_visibility` names its repository in `costroid/repo`: a writer that does not keep the repository's name does not keep its visibility either. The schema does not enforce this.

### `costroid/origin`

What a row is when it is not a run's own row to send and store: a row counted on a developer's machine, or a row of a recorded run. A row without the tag is a run's row, as is every row of an earlier version.

| Value               | The row is                                                                                                                             |
| ------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| `developer_machine` | Counted from a session on a developer's own machine. Costroid read the agent's session file there, and the developer stated the counts |
| `recording`         | A row of a run that was recorded and is shipped with the program, to hold a person's own settings to before any agent has run          |

A sender never sends a row that carries the tag and a ledger never takes one, whatever the value. [Integration contract version 0.7](../../integration/v0.7/README.md#failed-batches) fails a batch that holds one.

#### A row from a developer's machine

A `developer_machine` row is never a run's row, and a reader never adds it to a run's figure. It names its session, its agent and its model, and no CI run. Its other tags take one value each, and the schema enforces every one:

| Key                          | Value                | Why                                                                                           |
| ---------------------------- | -------------------- | --------------------------------------------------------------------------------------------- |
| `costroid/cost_source`       | `agent_session_file` | The agent's session file is what was read                                                     |
| `costroid/cost_basis`        | `list_equivalent`    | The session file does not state how the session was billed, so the row takes the weaker claim |
| `costroid/attribution_grade` | `unattributed`       | Nothing checked the join                                                                      |
| `costroid/run_identity`      | `unverified`         | No CI system's token names the session                                                        |
| `costroid/enforcement_grade` | `none`               | Costroid did not start the session, so no cap of its own held it                              |
| `costroid/workflow_run_id`   | Absent               | The session ran in no workflow                                                                |

`costroid/repo`, `costroid/pr` and `costroid/commit_sha` come from the CI system that read the counts, never from the developer's statement. The schema does not enforce this.

#### A recorded row

A recording is the rows of one run, each as the run wrote it, with `costroid/origin` added and nothing else changed. A `recording` row's other tags are the run's own: its source, its basis, its grades and, where the run named them, its CI run and its pull request. None takes a fixed value. The row names its agent and its model, and the schema enforces both, so an estimate's row is never part of a recording.

A reader that judges rows by a person's settings, or previews the report those rows would get, may read a recording as a run's rows. It says that the rows are recorded, and never states their figure as the spend of the person who holds the file. A recording stands alone: such a reader refuses a file that holds a recorded row beside a row without the tag.

A report on a pull request never reads a recording as the run's rows. It refuses the file whole, as it refuses a file that holds a row from a developer's machine. A job could otherwise tag its own run's rows and have their figure read as no spend of the pull request.

### `costroid/estimate_quality`

How much of an infrastructure estimate's part the plan itself stated. A part takes the worst value that applies.

| Value                 | The part                                                                                                   |
| --------------------- | ---------------------------------------------------------------------------------------------------------- |
| `complete`            | Every value it read came from the plan                                                                     |
| `assumed_usage`       | A quantity or a choice came from the usage file, or from the mapping's stated fallback                     |
| `defaulted_attribute` | A value the plan does not know until apply took the mapping's default, such as an unknown zone's region    |

A part that cannot be priced has no row, so this tag has no value for it. The estimator names such a part and leaves it out of every figure.

## Estimates priced from a price bundle

`costroid infra estimate` prices each part of a plan from a price bundle that `costroid prices build` wrote. Its rows carry two tags, both or neither, and their `costroid/cost_basis` is `estimate`. The schema enforces all three.

| Key                         | Value                                                                                                                                                      |
| --------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `costroid/estimate_quality` | Closed, [above](#costroidestimate_quality)                                                                                                                 |
| `costroid/price_bundle`     | The bundle id, 16 hexadecimal characters, then `@sha256:` and the SHA-256 of the bundle's `manifest.json`, lower case, as in `3f9a1c0d5e7b2468@sha256:0b5c…` |

The bundle id names the shards; the manifest's SHA-256 also covers when, from which price list versions and by whom the bundle was built. A reader with the bundle checks both before it trusts a figure. `examples/estimated-from-a-price-bundle.json` is such a row's tags.

An estimate from another estimator, such as HCP Terraform's, carries neither tag.

## The resource an estimate prices

An estimate has one row for each priced part of each resource, and one for each price that a part leaves. Four tags say in a form a program can read what `ChargeDescription` says in words. Only a row whose `costroid/cost_basis` is `estimate` carries them, and the schema enforces it.

| Key                       | On                                         | Value                                                                                          |
| ------------------------- | ------------------------------------------ | ---------------------------------------------------------------------------------------------- |
| `costroid/resource`       | Every row that prices a part of a resource | The resource's address in the plan, as in `aws_nat_gateway.main`                               |
| `costroid/monthly_change` | The first of a resource's rows             | The change in the resource's monthly list cost, as in `240.00` or `-32.85`, in the row's `BillingCurrency` |
| `costroid/sku_monthly_change` | Every row that prices a part of a resource | The change in that cost at the row's own price, [below](#the-change-at-each-price)         |
| `costroid/project`        | Every row, when the caller names a project | The project whose plan was priced, as in `network`                                             |

`costroid/monthly_change` is the resource's monthly cost after the change minus its cost before, over the parts that have a price. A part with no price, or with a price on one side of the change alone, is left out, because nobody knows what the change does to its cost. The other rows of the resource leave it out, so a reader takes it from the one row that has it and never adds it to `ListCost`. A resource the change removes has only rows of prices it leaves, each with a `ListCost` of 0, and its change is below zero.

A resource is its address within its project. One address in two projects is two resources, and so is one address in two estimates that name no project.

An address or a name is data from a pull request. A character outside the allowlist is replaced by `?`, and a text past the limit is cut and ends in `...#` and the first 12 hexadecimal digits of the SHA-256 of the whole text. A reader shows either as text and never as markup.

An estimate says what a plan would cost at list price. It is never a charge, and a reader that names one beside a bill says that it is an estimate.

`examples/estimated-resource-of-a-project.json` is the first row of a resource, and `examples/estimated-resource-that-costs-less.json` is one whose cost falls.

### The change at each price

`costroid/monthly_change` stands once for a resource, and a resource can be priced at several prices. `costroid/sku_monthly_change` says where the change falls. On each row it is the monthly list cost of the row's part at the row's price after the change, minus its cost at that price before it.

A price is a `SkuId` with a `ListUnitPrice`. One SKU can have several:

- **Steps.** A price list can state one price for the first units of a month and another for the units past them. Each step is a part of its own, with its own row.
- **Several products.** An Azure meter can hold several products, each with its own price. A resource that moves from one region to another can keep the meter and change the price.

A machine moves from a size of 30.00 a month to one of 100.00 and keeps its disk of 8.00:

| The row             | `ListCost` | `costroid/sku_monthly_change` | `costroid/monthly_change` |
| ------------------- | ---------- | ----------------------------- | ------------------------- |
| The size it takes   | 100.00     | 100.00                        | 70.00                     |
| The disk            | 8.00       | 0.00                          | Absent                    |
| The size it leaves  | 0.00       | -30.00                        | Absent                    |

A log group falls from 15,000 GB a month to 8,000 GB. The first 10,000 GB cost 0.50 each, and those past them 0.25, under one SKU:

| The row             | `ListUnitPrice` | `ListCost` | `costroid/sku_monthly_change` | `costroid/monthly_change` |
| ------------------- | --------------- | ---------- | ----------------------------- | ------------------------- |
| The first step      | 0.50            | 4000.00    | -1000.00                      | -2250.00                  |
| The step it leaves  | 0.25            | 0.00       | -1250.00                      | Absent                    |

A host moves to another region, where the same SKU costs 0.30 an hour in place of 0.25. It runs 744 hours:

| The row             | `ListUnitPrice` | `ListCost` | `costroid/sku_monthly_change` | `costroid/monthly_change` |
| ------------------- | --------------- | ---------- | ----------------------------- | ------------------------- |
| The price it takes  | 0.30            | 223.20     | 223.20                        | 37.20                     |
| The price it leaves | 0.25            | 0.00       | -186.00                       | Absent                    |

- A part that keeps its price has one row, which states the difference, or 0 where nothing changes.
- A part that takes another price has two rows: one of the price it takes, and one at 0 of the price it leaves. That holds where both are prices of one SKU.
- A part the change removes has one row at 0, of the price it had.
- A price at which a part cost nothing before the change leaves no row.
- A part with a price on one side of the change alone has a row where its price is after the change. The row leaves the key out, as `costroid/monthly_change` leaves the part out.

The values of a resource's rows add up to its `costroid/monthly_change`, and those of its rows with one `SkuId` to the change at that SKU. No value is above its row's `ListCost`, because no cost before the change is below zero. A reader adds neither key to `ListCost`.

A row does not say which version of the tag set wrote it. A reader that needs the change at a price, and not at a SKU, goes by the version of the contract its rows came by.

A resource none of whose rows carries the key is one whose sender does not state it, as every sender of version 0.8. A reader then knows the resource's change and not the price it falls at. Where one row of a resource carries it, a row that does not is one whose change nobody knows.

`examples/estimated-size-a-machine-takes.json`, `examples/estimated-disk-that-does-not-change.json` and `examples/estimated-size-a-machine-leaves.json` are the tags of the first table's rows. `examples/estimated-first-step-of-a-price.json` and `examples/estimated-step-a-part-leaves.json` are those of the second, and `examples/estimated-price-a-part-takes.json` and `examples/estimated-price-a-part-leaves.json` those of the third.

## Tags a caller names

No writer of rows sets these four tags on its own. The caller names each one for a run, and the run writes it on every row. `costroid run` and `costroid ingest-run` take them as `--tag work_item=ENG-142`, `--tag arm=b`, `--tag team=platform` and `--tag workload=payments-assist`. A repository can also name its workload once, as `workload` in its `costroid.yml`; a `--tag` for the run takes precedence.

| Key                  | Value                                                                                                         |
| -------------------- | ------------------------------------------------------------------------------------------------------------- |
| `costroid/work_item` | An issue key: an upper-case project key, a hyphen and a number from 1, as in `ENG-142`. At most 64 characters |
| `costroid/arm`       | The arm of an experiment the run belongs to, as in `control` or `b`                                           |
| `costroid/team`      | The team the run is counted to                                                                                |
| `costroid/workload`  | The workload the run is counted to: a lasting piece of work an agent does, such as `payments-assist`          |

`costroid/work_item` matches `^[A-Z][A-Z0-9_]*-[1-9][0-9]*$`. That is the one form it takes. An issue numbered without a project key has no `costroid/work_item`.

`costroid/arm`, `costroid/team` and `costroid/workload` take 1 to 128 characters from the allowlist every string from a pull request passes: letters, digits and `.`, `_`, `:`, `/`, `+` and `-`, opening with a letter or a digit. A value that opens with `sk-`, as provider keys do, is rejected, so a key pasted in place of a label never reaches a row.

A row without `costroid/workload` is counted to its agent, the value of `costroid/agent`. A writer never writes the agent's name into `costroid/workload`, so the tag on a row always means that someone named the workload.

These are the only keys a caller can add under the prefix. A free-form key is where content would hide, and the hosted ingest path drops every key outside the prefix.

## Mapping to OpenTelemetry

Stability is as stated in the OpenTelemetry registries retrieved on 2026-11-01: [`vcs`](https://github.com/open-telemetry/semantic-conventions/blob/v1.44.0/docs/registry/attributes/vcs.md) and [`cicd`](https://github.com/open-telemetry/semantic-conventions/blob/v1.44.0/docs/registry/attributes/cicd.md) at release v1.44.0, and [`gen_ai`](https://github.com/open-telemetry/semantic-conventions-genai/blob/244465e94b9d7167fa5ed5c31a4b2b49ab6ddee5/docs/registry/attributes/gen-ai.md) at commit `244465e`. The `gen_ai` namespace moved to its own repository, which has no tagged release yet. Release v1.44.0 of the main repository marks those attributes deprecated with a pointer to the move.

| Tag                        | OpenTelemetry attribute                              | Stability         | Conversion                 |
| -------------------------- | ---------------------------------------------------- | ----------------- | -------------------------- |
| `costroid/repo`            | `vcs.repository.url.full`                            | Release Candidate | The URL without its scheme |
| `costroid/pr`              | `vcs.change.id`                                      | Release Candidate | None                       |
| `costroid/commit_sha`      | `vcs.ref.head.revision`                              | Release Candidate | None                       |
| `costroid/workflow_run_id` | `cicd.pipeline.run.id`                               | Release Candidate | None                       |
| `costroid/session_id`      | `gen_ai.conversation.id`, then `session.id`          | Development       | None                       |
| `costroid/agent`           | `gen_ai.agent.name`                                  | Development       | Lower-case kebab           |
| `costroid/agent_version`   | `gen_ai.agent.version`                               | Development       | None                       |
| `costroid/model`           | `gen_ai.response.model`, then `gen_ai.request.model` | Development       | None                       |

The wrapper also sets `vcs.ref.base.revision` and `cicd.pipeline.task.run.id` on telemetry. They are join keys for telemetry and have no tag in this version.

`costroid/cost_source`, `costroid/cost_basis`, the two grades, `costroid/run_identity`, `costroid/assumed_ttl` and `costroid/uncached_unit_price` have no OpenTelemetry attribute. They are facts about the ledger, not about the request. The token attributes in the `gen_ai` registry at the commit above state a cache write as one count, `gen_ai.usage.cache_write.input_tokens`, with no lifetime.

`costroid/work_item`, `costroid/arm` and `costroid/team` have no attribute in this mapping. Nor do `costroid/estimate_quality`, `costroid/price_bundle`, `costroid/resource`, `costroid/monthly_change`, `costroid/sku_monthly_change` and `costroid/project`: they are facts about how the ledger priced a row.

### FOCUS semantic conventions

Two keys of the [FOCUS semantic conventions for OpenTelemetry](https://www.tokeneconomics.com/projects/focus-otel-semconv/), version 0.3 of 2026-12-10, a draft, are filled from this tag set. Both are marked "Define, pending SIG review" in that version, so a later version may rename them. The registry is [`FinOps-Open-Cost-and-Usage-Spec/focus-otel-semconv`](https://github.com/FinOps-Open-Cost-and-Usage-Spec/focus-otel-semconv), under the Community Specification License 1.0.

| Attribute           | Value                                                                                   | Absent when                        |
| ------------------- | --------------------------------------------------------------------------------------- | ---------------------------------- |
| `focus.workload.id` | `costroid/workload`, else `costroid/agent`                                              | The row states neither             |
| `focus.task.id`     | `costroid/repo`, then `#`, then `costroid/pr`, as in `github.com/example/widgets#1423` | The row does not state both tags   |

The task is the pull request. A pull request number repeats across repositories, so the value names the repository too. Neither `costroid/repo` nor `costroid/pr` can hold a `#`, so a reader splits the value at its one `#` and has both tags back as written. No tag holds the task id: it is made from the two tags each time.

A row with no pull request has no task id. The draft has a reader set the reserved value `UNLINKED` for telemetry with no task id; a writer of this tag set never writes it.

This version maps `costroid/repo_visibility` and `costroid/origin` to no attribute.

## Changes from 0.9

- `costroid/sku_monthly_change` is the change at the row's price, its `SkuId` and `ListUnitPrice`, and no longer at its `SkuId` alone. Where a SKU has one price the value is the same.
- A part that takes another price of the SKU it had has two rows, one of each price. It had one, which stated the difference of the two costs at the price it took, so nobody could say what the change does at either price.
- A step of a price is a part of its own, so a step that the change leaves has its row at 0. Version 0.9 did not say so.
- The sum by SKU is unchanged, and so are the key's name, its form and the rows that can carry it. A row is valid in 0.10 exactly when it is valid in 0.9.

## A reader of 0.9

What a reader of version 0.9 does with a row of version 0.10:

| Reader                                          | What it does                                                                                                |
| ----------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| A validator of the 0.9 schema                   | Accepts it as before                                                                                        |
| A reader that adds the key up by SKU            | Has the same sums                                                                                           |
| A reader that takes one row for each SKU        | Misses a part of the change where a part takes another price of its SKU. It adds the rows of the SKU up     |
| A reader that adds up `ListCost`                | Has the same sum, because a row of a price that is left is 0                                                |
