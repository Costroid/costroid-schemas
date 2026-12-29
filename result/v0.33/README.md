# Costroid result object, version 0.33

One object per Costroid report: the figures of one run per currency and basis, the token counts by class, the web searches a figure holds, the grades, the cap the run was given and what is left or over, the digests of the rows, the pull request's total, what the month's pull requests cost, the agent's own figure in its own unit, the recorded run a report shows in place of the pull request's own, the infrastructure estimates a workflow added beside the agent's rows, the P95 limit, the repository's own policy pack and its results, the developer-machine sessions the pull request's author stated in a receipt, a rule demoted by its override rate, whether the rows are a recorded run shipped with the program, the infrastructure budget in the currency it states, what a change may add to an infrastructure estimate, whether an estimate holds only the resources that change, which projects have no estimate, what a figure, an estimate, a cluster and a receipt leave out, what the change does to the price of use, what it asks of a Kubernetes cluster, what the report takes from earlier ones, how well the prompt cache worked on each model, the savings opportunities that name a resource the pull request changes, the settings that give at least the same for a lower list price, the charges by use that a free resource beside a planned one ends, and a reason when there are no figures. The schema is [`result.schema.json`](result.schema.json).

`costroid run --json` and `costroid report --json` print it. The check run named `costroid` carries the same object in its output text, inside one fenced `json` block, and the pull request comment carries a copy. The object's `schema` field reads `costroid.result/0.33`.

A report writes version 0.33 when it holds the [`month`](#the-months-total), or when a `monthly_budget` result says that the month was read in part or not at all, and only then. Every other report writes what it wrote before: [`result/v0.32`](../v0.32/README.md) when it says which parts of its estimates no price matched, or that each resource they leave out is charged for a use that nobody stated or goes with the change, in [`no_price`](#what-an-estimate-leaves-out) of `left_out`, [`result/v0.31`](../v0.31/README.md) when it says what its estimates leave out because the pull request does not change it, in [`unchanged`](#what-an-estimate-leaves-out) of `left_out`, [`result/v0.30`](../v0.30/README.md) when it says one of three things: the parts that wait for a value in [`left_out`](#what-an-estimate-leaves-out) where no estimate has a figure, the releases of a [deployment](#kubernetes) that were rendered without values nobody could read, in `values_not_read`, with the sources of values that no release shows, in `sources_not_read`, or that a deployment is `gone`, [`result/v0.29`](../v0.29/README.md) when it states something it [leaves out](#what-is-left-out) in another field, [`result/v0.28`](../v0.28/README.md) when an entry of its [`estimates`](#estimates) holds `projects`, [`result/v0.27`](../v0.27/README.md) when it holds [`price_of_use`](#the-price-of-use) or [`kubernetes`](#kubernetes), [`result/v0.26`](../v0.26/README.md) when its [`earlier`](#earlier-reports) names a `failed_head_sha`, or when its [estimate](#estimates) was not available for the reason `other_commit`, [`result/v0.25`](../v0.25/README.md) when an [opportunity](#opportunities) names its `setting` in a form that no attribute of Terraform has, such as `Properties.EngineVersion`, when one or a [cheaper setting](#cheaper-settings) names the [`construct`](#the-construct) that makes its resource, when an opportunity's figure is of the [quality](#opportunities) `defaulted_attribute`, or when it holds [`earlier`](#earlier-reports), [`result/v0.24`](../v0.24/README.md) when its [estimate](#estimates) was not available for the reason `past_most`, [`result/v0.23`](../v0.23/README.md) when it holds [`avoidable_charges`](#avoidable-charges), [`result/v0.22`](../v0.22/README.md) when one of its figures holds [`web_searches`](#web-searches), [`result/v0.21`](../v0.21/README.md) when an entry of its [`estimates`](#estimates) states [`covers`](#estimates), because it does not hold every resource, or was not available for the reason `infrastructure_unchanged` or `no_project`, when an [opportunity](#opportunities) names its `project`, or when the object holds [`cheaper_settings`](#cheaper-settings), [`result/v0.20`](../v0.20/README.md) when its verdict holds an [`infrastructure_increase`](#the-infrastructure-increase) result, when its workflow states that it [runs no agent](#a-workflow-that-runs-no-agent), or when its estimate was not available for the reason `plan_failed`, [`result/v0.19`](../v0.19/README.md) when it holds `opportunities`, [`result/v0.18`](../v0.18/README.md) when its estimate was not available for the reason `price_key_not_set` or `prices_not_built`, [`result/v0.17`](../v0.17/README.md) when its rows hold an agent's input row, [`result/v0.16`](../v0.16/README.md) when its verdict holds an `infrastructure_budget` result, [`result/v0.15`](../v0.15/README.md) when its rows are a recording, [`result/v0.14`](../v0.14/README.md) when it holds a demoted rule, [`result/v0.13`](../v0.13/README.md) when it holds a receipt, [`result/v0.12`](../v0.12/README.md) when it holds a pack, [`result/v0.11`](../v0.11/README.md) when it holds a `run_p95` result, and otherwise [`result/v0.10`](../v0.10/README.md) when it states an estimate and [`result/v0.9`](../v0.9/README.md) when it does not. A version 0.33 object holds `no_price`, `unchanged`, `not_priced`, the `left_out` of a figure or a receipt, `web_searches_left_out`, `projects`, `price_of_use`, `kubernetes`, the reason `past_most`, avoidable charges, web searches, opportunities, cheaper settings, a prompt-cache figure, an infrastructure budget, an infrastructure increase, the reason `no_agent`, a receipt, a pack, a `run_p95` result, a demoted rule or a recording's `rows_origin` only when the report does, and holds `estimates` and `estimates_omitted` together, and `cache` and `cache_omitted` together or not at all.

A check run carries a version 0.33 object, unless its rows are a recording, as in version 0.15.

No release of Costroid writes version 0.33 yet, and every example is synthetic. In `month-over-its-budget.json` three earlier runs cost USD 2.00 each and this one USD 1.50, against a budget of USD 7. In `month-within-its-budget-on-unverified-rows.json` this one cost USD 0.50. `month-read-in-part.json` and `month-read-in-part-and-over-its-budget.json` leave out what could not be read, and `month-not-read.json` read nothing. `month-over-its-budget-in-a-withheld-copy.json` withholds amounts.

## Figures are never summed across a currency or a basis

Each entry of `figures` is one currency, one cost basis, one attribution grade and one enforcement grade. Amounts and token counts are decimal strings, never JSON numbers. A reader adds two entries only when their `currency` and `cost_basis` match.

`tokens` holds every class the figure's rows name, with the values of the `SkuMeter` column of [`focus-row/v0.3`](../../focus-row/v0.3/README.md). `reasoning_output` and `cached_input_reported` repeat tokens that `output` and `cache_read` count.

## What is left out

A figure is of what it holds. Where the comment says that something is left out, the object says it in a field of its own:

| What is left out                                                             | Where                                                                    |
| ---------------------------------------------------------------------------- | ------------------------------------------------------------------------ |
| Web searches that no row prices                                              | [`web_searches_left_out`](#web-searches-left-out) of a figure            |
| Resources and parts of an estimate, and what the change does to some of them | [`left_out`](#what-an-estimate-leaves-out) of an entry of `estimates`    |
| The same by name, with the usage-file key that states each                   | [`left_out`](#what-an-estimate-leaves-out) at the top                    |
| Parts that no price matched, and which of them had one before the change     | `no_price` of [`left_out`](#what-an-estimate-leaves-out) at the top      |
| Plans and deployments that the pull request does not change                  | `unchanged` of [`left_out`](#what-an-estimate-leaves-out) at the top     |
| Whole plans, projects and resources outside the plan                         | `reason`, `projects` and `covers` of [`estimates`](#estimates)           |
| Values of a release that the job could not read                              | `values_not_read` of a [deployment](#kubernetes)                         |
| Values that the job could not read and that no release shows                 | `sources_not_read` of a [deployment](#kubernetes)                        |
| Volumes and load balancers of a cluster                                      | `not_priced` of a [deployment](#kubernetes)                              |
| Pods that an operator makes                                                  | `custom_resources` of a [deployment](#kubernetes), with a `note` or none |
| Work on the pull request that a receipt does not hold                        | [`left_out`](#what-a-receipt-leaves-out) of a receipt                    |
| Entries past the most a list holds                                           | The count beside the list, whose name ends in `_omitted`                 |

A field that is absent says that the report counted nothing left out. It does not say that the figure is whole: an input that states no count is an input the report knows less of.

## Web searches

A model provider charges for a search of its own web search tool beside the tokens, and a search has a row of its own, under [`focus-row/v0.14`](../../focus-row/v0.14/README.md#web-searches). `web_searches` stands on a figure whose rows hold one:

| Key         | What it holds                                                        |
| ----------- | -------------------------------------------------------------------- |
| `count`     | How many searches the figure's rows count, as a decimal string       |
| `list_cost` | What they cost at list. It is a part of the figure's own `list_cost` |

A reader never adds `web_searches.list_cost` to `list_cost`. The figure less it is what the tokens cost. `validate.mjs` holds the part to be no more than the whole.

Everything that reads the figure's cost counts the searches: the cap, the pull request's total and each rule of the policy. A report of an earlier version left them out of its cost, so a total, an average or a baseline that holds such a report reads low by its searches.

`web_searches` is absent when no row is a search. That is not to say that the agent searched nothing: a writer that reads no count of searches, or has no price for one, writes no row for it. A search is no token, so `tokens` never holds one.

A copy that withholds amounts carries no `web_searches`, because the count and a public price give the cost. It is then of the version it would have without them.

### Web searches left out

Rows of a writer that has no price for a search, or that an earlier release wrote, note the searches and price none. `web_searches_left_out` stands on a figure whose rows do:

| Key         | What it holds                                                                                          |
| ----------- | ------------------------------------------------------------------------------------------------------ |
| `count`     | How many searches the figure leaves out, as a decimal string                                           |
| `list_cost` | What they cost at list. It is no part of the figure's `list_cost`. Absent where some of them have none |
| `unpriced`  | How many of them the catalog states no price for. Absent where it prices each                          |

The figure and `web_searches_left_out.list_cost` together are what the run cost at list. No budget of the policy counts them, and neither do `cap` and `lifetime`. Where `unpriced` is present, the run cost more than the figure and nobody knows by how much. `validate.mjs` holds `unpriced` to be no more than `count`.

A copy that withholds amounts states an empty object. It says that searches are left out, and not how many, because the count and a public price give an amount.

## The rows

`rows_sha256` names the rows the report read, an estimate's rows included: the SHA-256 of each row's `x_CostroidRowId`, sorted by byte, each followed by a line feed, as lower-case hex. Two objects with the same `rows_sha256` report the same rows, whatever order or line endings their files gave them. It is null when there are no figures, and when a row names no `x_CostroidRowId` of 64 lower-case hex digits.

`rows_file_sha256` is the SHA-256 of the rows file, byte for byte, as the report read it. It is null when the report could not read the file to its end.

Both can be checked by hand against the rows file:

```sh
jq -r .x_CostroidRowId costroid-rows.jsonl | LC_ALL=C sort | sha256sum
sha256sum costroid-rows.jsonl
```

## The pull request's total

`lifetime` holds the totals the pull request comment states under the figures: the reports on every commit of the pull request, this run's included, added up per currency and basis. Nothing is added across a currency or a basis. `figures` holds at most 10 totals, sorted by currency, then by basis, and `figures_omitted` counts the rest.

Reports with the same `rows_sha256` count once. An object of an earlier version states no `rows_sha256`, so it counts once per check run. `may_repeat` is `true` when a total holds two or more reports and one of them states no digest, so a report over the same rows can be counted twice. `capped` is `true` when the host listed as many commits as it lists, 250 on GitHub, so a later commit can be missing. `unread` counts the check runs whose object could not be read or added up.

Any job of the repository can post a check run named `costroid`, so a total read from check runs is a claim. `lifetime` is null off a pull request, when the earlier reports could not be read, and in a copy that withholds amounts.

## The month's total

`month` holds what the agents' runs on the repository's pull requests cost in one calendar month, up to one check run:

```json
{
  "period": "2026-12",
  "list_cost_usd": "6",
  "reports": 3,
  "through_check_run_id": 84120077001,
  "through": "2026-12-14T09:12:44Z"
}
```

It is there for the next report. GitHub numbers check runs in the order it creates them, so a report that finds a `month` takes its sum and adds the check runs after `through_check_run_id`. A report that finds none reads the whole month. `through` is when GitHub started that check run, at least 10 minutes before the report ran, so one that was posted while the report read is left for the next.

`month` is not the figure a budget is held to. That is the `cost_usd` of [`monthly_budget`](#the-monthly-budget), which adds the runs after `through_check_run_id` and this one.

| Key              | What it says                                                                                                                                                                                                  |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `period`         | The calendar month, in UTC                                                                                                                                                                                    |
| `list_cost_usd`  | The figures in USD added up at list, over every basis                                                                                                                                                         |
| `reports`        | How many reports the sum holds. One `rows_sha256` counts once, in the month GitHub started the first check run that stated it                                                                                 |
| `other_currency` | `true` when a report states a cost in another currency, which the sum leaves out. Absent otherwise                                                                                                            |
| `in_part`        | `true` when the sum leaves out a report that could not be read, one with figures and no `rows_sha256`, or a pull request past the most a report reads. The sum can then only read low. Absent for a whole one |

The sum holds the runs on pull requests, open, merged or closed, into any branch. A run on a schedule or on a push to a branch with no pull request is not in it. Neither is a report on rows that a fork's own workflow wrote, which spent the fork's key and are the fork's claim. A run that this repository started on a fork's pull request, as with a comment, is in it. The two are told apart by [`ci_run`](#the-ci-run), which the first leaves null.

Any job of the repository can post or change a check run named `costroid`, so `month` is a claim, as `lifetime` is. It can show the month over a budget and never within it. Of several, a reader takes the one with the largest sum.

`validate.mjs` holds `period` to be the month of `policy.evaluated_at`, and `through` and `through_check_run_id` to come before the report.

`month` is absent where the report read no month, as where `costroid.yml` sets no monthly budget. On a repository that withholds amounts from its comment no object holds it, that of the check run included.

## Copies that withhold

`amounts` reads `shown` in the check run's object and in what both commands print. The comment's copy reads `withheld` on a public repository whose `costroid.yml` sets `comment.show_cost: false`, or when that setting cannot be read. A withheld copy carries no `list_cost`, no `tokens`, a null `cap`, a null `lifetime` and a null `agent_stated`. A receipt's figures in a withheld copy carry no `list_cost`, and its `left_out` no `web_searches`. A demoted result keeps `demoted` in a withheld copy, because it holds counts and an instant, not an amount. A prompt-cache entry in a withheld copy keeps `hit_rate`, and carries no `tokens`, no `prompt_cost`, no `uncached_equivalent` and no `cost_efficiency`. An `infrastructure_increase` result in a withheld copy keeps `unpriced_changes`, a count, and carries no `limit_amount` and no `increase_amount`. A withheld copy carries no `web_searches`, and an empty `web_searches_left_out` where the figure leaves some out. Its `left_out` names parts without a price. It carries no `price_of_use`, and its `kubernetes` states no cost of a node. An estimate in a withheld copy keeps `covers`, a word and not an amount. An opportunity in a withheld copy keeps its `setting`, `value`, `value_until` and `change`, and the change carries no `list_cost_decrease`. A withheld copy carries no `cheaper_settings` and no `avoidable_charges`.

## The cap

`cap` is the cap the run was given, as the report was told it. It is stated in USD, never in turns. It is compared with one figure: the figures in USD, when they share one basis. `remainder` is the amount minus the cost and `overshoot` the cost minus the amount, and one of them is `0`. `overshoot_tokens` counts the billed tokens of the request that took the cost past the amount and of every request that ended after it. `enforcement_grade` is the weakest grade of the figures, so a cap is never shown as held more firmly than it was.

The cap is not the policy's budget. The policy reads its budget from `costroid.yml`, and `policy.results` states it as `limit_usd` beside the rule `run_budget`. Either can be present without the other.

## The check run id

The report creates the check run, then writes the check run's id into the check run's own object as `check_run_id`. The comment's copy names it as well. When that second write fails, the check run's object has no `check_run_id` and the comment's copy still names it.

## Reasons

When `state` is not `reported`, `figures` is empty, `rows` is `0` and `reason` is one of `no_rows_file`, `empty_rows_file`, `rows_path_not_a_file`, `rows_file_unread`, `invalid_row`, `fork_no_rows`, `agent_skipped` or `no_agent`. `fork_no_rows` is a fork's pull request whose workflow run left no rows file, as the follow-up that posts its check finds it. `agent_skipped` is a pull request whose agent job the CI system skipped, as the report was told. `no_agent` is a workflow that [runs no agent](#a-workflow-that-runs-no-agent), as the workflow states it. `reason_line` names the line of an `invalid_row`.

`run_reason` says why the run wrote no rows, when the run stated why: `no_usage` when the agent ended and reported no usage, `concurrent_run` when another run held the agent's state directory and this run never started its agent, `reader_refused` when the reader refused the agent's stream or its execution file, `agent_error` when the agent ended with an error and wrote no rows, `artifact_refused` when the report refused the artifact that carried the rows, because it held an entry besides the rows file and the run's object. The report states `artifact_refused` itself, and no release writes it yet. It appears only when `state` is not `reported`. `costroid run` and `costroid ingest-run` write their object beside the rows file they created, and the report reads `run_reason` from that object. A report from an older release ignores a `run_reason` it does not know.

`reader_error` is the reader's first error line, beside `reader_refused` and nowhere else. The error can quote the agent's stream, so every character outside letters, digits, the space and `.,:;()'=_/+-` is replaced by `?`, and the line is cut at 160 bytes. The comment shows it inside a code span.

## The agent's end

`agent_error` is null, or the class of error the agent ended with: `authentication_failed`, `billing_error`, `rate_limit`, `invalid_request`, `server_error` or `unknown`. The class is read from the agent's own result fields, never from its text, so the object carries no word the agent wrote. An agent can fail after some requests, so `agent_error` can sit beside figures. When the rows file holds no rows, `agent_error` comes with the run reason `agent_error`, and the run reason `agent_error` always comes with a class.

`agent_skipped` is null when the report was not told the agent job's result, `false` when it was told the job ran, and `true` when the CI system skipped the job. `true` comes only with the reason `agent_skipped`, and no run reason, because no run took place.

## The CI run

`ci_run` is the CI run that wrote the object, as `GITHUB_RUN_ID` and `GITHUB_RUN_ATTEMPT` state it: `{"id": 19203384756, "attempt": 1}`. It is a claim the environment makes, and nothing verifies it. It is null when the environment names no run, and on every CI system other than GitHub Actions in this version.

## Estimates

`estimates` holds the figures of the estimate rows, apart from `figures`: `{"source": "infrastructure", "currency": "EUR", "charge_period_start": "2026-12-01T00:00:00Z", "charge_period_end": "2027-01-01T00:00:00Z", "cost_basis": "estimate", "list_cost": "25.488", "rows": 1}`. An estimate row states a cost source, names no agent and states the basis `estimate`, as each row `costroid ingest-run --from focus` writes from a workflow's own FOCUS cost file does. A row is an agent's when it names an agent, with the tag `costroid/agent`, or states no cost source.

Each entry is the exact sum of `ListCost` over the estimate rows that share a currency, a source and a charge period. `source` is the rows' `costroid/cost_source`. `charge_period_start` and `charge_period_end` are the period the rows state, in UTC to the second, the end exclusive. `cost_basis` is always `estimate`. A row that states a cost source and names no agent at another basis is no estimate: the comment states it, and `estimates` does not. Entries are sorted by currency, then period and source. `estimates` holds at most 20 figures, and `estimates_omitted` counts the rest.

`covers` says that a figure does not hold every resource the configuration makes, and what it holds. It has two values:

- `changes`: the figure is the cost of the resources the change creates, changes or removes, and of no other. A Terraform plan lists the resources that stay as they are, and the change set of an AWS CloudFormation stack does not, so nothing but the changed ones can be priced from it. The month's cost of the whole stack is then the figure and what the other resources cost, which the object does not state. What the change adds is the same either way, because a resource that stays as it is adds nothing.
- `part`: the figure is the cost of some of the resources, because the input says that it leaves others out. A Terraform plan made with `-target` does, and so do one that ended in an error or defers a change, and an Azure what-if with warnings. The resources left out can cost money and can change, so neither the month's cost nor what the change adds is whole.

`covers` is absent when the figure holds all of them, as when a change set creates every resource of a new stack. It is absent too when the input leaves resources out and does not say so, because a writer states what the input states and guesses nothing: a plan of OpenTofu, or of Terraform before 1.8, does not state whether it is complete. One is `part` only when the state it holds names a resource that the plan has no action for. It says nothing of parts with no price, which a figure leaves out in every case. A figure added up from estimates of both kinds states `part`.

An estimate the workflow named that was not there, or that could not be made, is one entry after the figures, with its source and a reason from a closed list: `{"source": "infrastructure", "reason": "no_file"}`. The reasons:

- `no_file`: the file was not there, because the step that writes it did not run or wrote nothing, as on a fork's pull request that gets no secret.
- `not_a_plan_file`: the plan the workflow names is neither terraform show -json output nor a saved plan file.
- `plan_failed`: the plan ended in an error, so it holds nothing to price, as the job log says.
- `plan_unreadable`: Costroid could not read the plan or its usage file, as the job log says.
- `no_terraform`: the plan is a saved plan, and neither terraform nor tofu is on the runner's PATH to read it.
- `show_failed`: terraform show -json could not read the saved plan, as the job log says.
- `no_price_bundle`: the prices the workflow names hold no price bundle.
- `prices_not_built`: the prices the plan needs could not be built, as the job log says, and the cache kept none.
- `price_key_not_set`: the plan's Google Cloud resources need an API key to be priced, and the step had none, as on a fork's pull request that gets no secret.
- `nothing_priced`: no resource of the plan is one Costroid prices yet, as the job log says.
- `infrastructure_unchanged`: the change set holds no change, so the template changes nothing in the stack and there is nothing to price. Nothing failed.
- `no_project`: no project of the pull request was planned at this commit, so there is nothing to price. Nothing failed. A report writes it so that the figures of an earlier commit do not stand as the newest.
- `past_most`: the change reaches more plans than one run makes, and the plans left out have no estimate. The figures beside it are of the ones the run made, so they are not the whole. No budget and no limit on an increase counts as kept.
- `other_commit`: a person's comment or review started the run, and nothing shows that the plan is of the newest commit of the pull request. Such a run starts on the default branch, so a plan made before the pull request's commit is checked out is of another commit. The job log says what was found.

The entry carries no amount, no currency and no period. An object holds at most one.

`projects` names the projects that have no estimate, each with its own reason, where a workflow prices several plans. A project is a directory of configuration, a stack or a deployment, by the name the workflow gives it. It names the first five, and `projects_omitted` counts the rest:

```json
{
  "source": "infrastructure",
  "reason": "prices_not_built",
  "projects": [
    { "project": "network", "reason": "plan_failed" },
    { "project": "jobs", "reason": "prices_not_built" }
  ],
  "projects_omitted": 2
}
```

`projects` is absent when the workflow gave its plans no name. It is absent too when one of several estimates that were not there has no name, because a list that lacks one would read as the whole. `infrastructure_unchanged` and `no_project` are no reasons of a project: nothing failed there. A withheld copy keeps `projects`, because a name is no amount.

`rows`, `figures`, `cap`, `lifetime`, `policy` and every other field read the agent's rows alone, as in version 0.9. Costroid never adds an estimate to a figure, a cap, a pull request's total or a budget, never compares the two, and never adds one currency to another. A reader adds two estimates only when their currency and charge period match.

A copy that withholds amounts states each figure's source, currency, period, basis, `covers`, `left_out` and rows, without `list_cost`.

### What an estimate leaves out

An estimate prices what it can. A figure of `estimates` counts the rest in its own `left_out`, as its rows state it:

```json
{ "resources": 2, "resources_read": 14, "parts": 3, "one_sided_change": "-12.41" }
```

| Key                | What it holds                                                                                                                                                               |
| ------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `resources`        | The resources of which `list_cost` holds nothing: no price matched them, or their every part waits for a value that nobody stated                                           |
| `resources_read`   | How many resources the estimate read, those among them. The two stand together                                                                                              |
| `parts`            | The parts left out of the other resources                                                                                                                                   |
| `one_sided_change` | By how much a month the figure differs through parts with a price on one side of the change alone. What the change does to their cost is not known. A signed decimal string |

`left_out` at the top names what the estimates leave out, for all of them together:

```json
{
  "resources_by_use": 4,
  "parts": [
    {
      "project": "edge",
      "resource": "aws_lb.web",
      "part": "capacity units",
      "usage_key": "lcu_hours",
      "currency": "USD",
      "unit_price": "0.0095",
      "unit": "LCU-Hrs"
    }
  ],
  "parts_omitted": 2,
  "unpriced_changes": [{ "project": "shop", "resource": "aws_db_instance.orders", "part": "storage" }],
  "unpriced_changes_omitted": 3,
  "no_price": {
    "parts": 7,
    "resources": 2,
    "had_price": 1,
    "named": [
      { "project": "shop", "resource": "aws_db_instance.orders", "had_price": true },
      { "project": "edge", "resource": "aws_autoscaling_group.workers", "usage_key": "instance_type" },
      { "project": "shop", "resource": "aws_instance.web[0]", "part": "root volume" }
    ]
  },
  "unchanged": { "plans": 2, "kubernetes": true }
}
```

- `parts` are the parts that wait for a value. `usage_key` is the key of the usage file that states it: a quantity for most keys, and a word for a few, as `instance_type`. `unit_price` is what one `unit` costs at list. Stating the key makes the next estimate hold the part. A resource whose every part waits is in `resources` of its figure, and its parts are named here all the same. A part that no price matched is in `no_price`.
- `resources_by_use` counts the resources with no fixed monthly charge whose use nobody stated, where there are two or more. The job's log names their keys. `parts` holds no part of theirs.
- `unpriced_changes` are the parts that the change adds or changes and that have no price, or one on one side of the change alone. An entry without `part` is of a resource that no increase holds anything of. Its parts that wait for a value are in `parts` too. Where the report had no room to name one, `unpriced_changes_omitted` stands alone. `unpriced_changes` of the [infrastructure increase](#the-infrastructure-increase) counts them in the figures the rule read.
- `no_price` is [what no price matched](#parts-that-no-price-matched).
- `unchanged` is what the job could have read and did not, because the pull request does not change it. `plans` counts the Terraform plans of the job's list, and `kubernetes` is `true` where the job lists Kubernetes deployments and the pull request changes none. No figure holds what they cost, so `list_cost` is not the month of the repository, and a budget for the month was held against a part of it. What the change adds is exact all the same. Nothing failed: a plan that failed is in `projects` of its [estimate](#estimates).

Each list holds at most five entries. The count beside `parts` and `unpriced_changes` is of the rest, and `no_price` counts all of its own. The job's log names every one. The lists and the counts of a figure come from two files, the note of the job that priced the plans and its rows, so one can be there without the other.

`left_out` at the top stands beside `estimates`. Where none of them has a figure, it holds `parts` and `parts_omitted` alone. An estimate that is not available for the reason `nothing_priced` can be one whose every part waits for a value, and `parts` then says which key to state:

```json
{
  "estimates": [{ "source": "infrastructure", "reason": "nothing_priced" }],
  "left_out": {
    "parts": [
      {
        "resource": "azurerm_backup_protected_vm.main",
        "part": "backup storage",
        "usage_key": "backup_gb",
        "currency": "USD",
        "unit_price": "0.0224",
        "unit": "GB-Months"
      }
    ]
  }
}
```

Without `left_out`, no part of such an estimate waits for a quantity alone. The job's log names the resources, and the key where a price depends on one. `no_price` never stands there, because it says what a figure lacks. A copy that withholds amounts keeps it without `currency`, `unit_price` and `unit`, and a figure's own without `one_sided_change`. Nothing here is an amount that a reader adds to a figure.

A resource that is free, or that is billed as a part of another, is not left out, and no field counts it.

### Parts that no price matched

`resources` of a figure counts two kinds of resource together. One is charged for its use, which nobody stated, and a value in the usage file gives it a cost. The other has no price that matches it, and a value in the usage file helps only where the price depends on that value, as on `instance_type`. `no_price` tells the second kind apart, and holds the parts of other resources that no price matches either:

| Key         | What it holds                                                                                                                                                   |
| ----------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `parts`     | How many parts the infrastructure has after the change that no price matched. A whole resource is one part                                                      |
| `resources` | How many of them are a whole resource. Absent for none                                                                                                          |
| `had_price` | How many of them had a price before the change. Absent for none                                                                                                 |
| `named`     | The first five: those that had a price before the change, then whole resources, then the rest. An entry without `part` is a whole resource. Absent for no entry |

The month holds none of these parts, whether the pull request changes them or not. One with `had_price` is a cost that the change took out of the figure and that has not ended, as when a new instance type has no price. The month then reads lower than it is, and so does what the change adds. A part that is charged for a use nobody stated is counted here in this case alone, and `parts` of `left_out` can name its key. `had_price` says nothing of the prices themselves: a part whose price is missing on both sides of the change does not hold it.

An entry of `named` with a `usage_key` has a price that depends on a value which nobody stated, as the price of a group of servers depends on the `instance_type` that its policy leaves open. Stating the key can give the part a price. Of a whole resource it is the first such key. For an entry without one the report knows no key that prices the part. `parts` of `left_out` can still name another part of the same resource, which a quantity prices.

`parts` is `0` where a figure leaves `resources` out and each of them is charged for a use that nobody stated, or goes with the change. `no_price` then holds nothing else, and a budget for the month lacks no price. Without `no_price`, the report knows no more than the counts of the figure, as with rows of another estimator.

`unpriced_changes` lists what the change adds or changes, and `no_price` what the month lacks. A part that the change adds with no price is in both.

A report that [repeats the estimates of an earlier one](#earlier-reports) repeats `no_price`, so its line on a budget says what the first one said.

`validate.mjs` holds `resources`, `had_price` and the number of entries to be no more than `parts`, and no kind to have more entries than its count.

## The price of use

A figure of `estimates` holds no use that nobody stated: how often a function runs, how much a gateway sends. A change can still move what that use costs, as a function given twice the memory does. `price_of_use` says by how much, as a share, and only where the share holds whatever the use is.

```json
{
  "resources": 9,
  "moves": [
    {
      "resource": "aws_dynamodb_table.orders[\"eu\"]",
      "type": "aws_dynamodb_table",
      "count": 1,
      "usage_key": "read_request_units",
      "price": "starts"
    },
    {
      "type": "aws_lambda_function",
      "count": 8,
      "usage_key": "average_duration_ms",
      "price": "moves",
      "percent": "100",
      "least_percent": "33.33"
    }
  ]
}
```

`resources` counts the resources whose use costs another amount. Each entry of `moves` is one key of the usage file and one kind of move, for one resource or for several of a type that move alike. `resource` names the one, with its `project` where the estimate names projects, and `count` counts the several. `moves` holds at most 5, and `moves_omitted` counts the rest.

| `price`  | What a unit of the use costs                                            | `percent` |
| -------- | ----------------------------------------------------------------------- | --------- |
| `starts` | Nothing before the change, and something after it                       | absent    |
| `moves`  | Another share of what it did                                            | present   |
| `varies` | Something else, and how much it moves depends on how much of it is used | absent    |
| `ends`   | Nothing after the change                                                | absent    |

`percent` is how much more the same use costs, and is below zero where it costs less: `"100"` is twice as much. Where that depends on how much is used, `percent` is the most and `least_percent` the least. `validate.mjs` holds the one to be no more than the other. Both are decimal strings.

A share is no amount of money. A reader adds it to no figure, and no rule of the policy reads it. `price_of_use` stands only beside a figure of `estimates`. A copy that withholds amounts carries none.

## Kubernetes

`kubernetes` is what the change asks of the clusters it is deployed to. Costroid reads the manifests that a chart or an overlay renders to, on the base branch and with the change, and adds up what the pods request. Nothing is asked of a cluster.

It is no charge. A cluster's bill moves when a node is added or removed, which it does for many changes together. So no entry of `estimates`, no limit and no total holds anything of it.

`deployments` holds one entry for each cluster or environment that the workflow renders, at most 5, and `deployments_omitted` counts the rest. A key that is absent stands for nothing: no request, no volume, no workload.

| Key                                            | What it holds                                                                                                                                                                           |
| ---------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `name`                                         | What the workflow calls the deployment. Absent where it renders one alone                                                                                                               |
| `unread`                                       | `true` when the manifests of this commit could not be read, and nothing else is stated                                                                                                  |
| `new`                                          | `true` when there were no manifests before the change, so all of it counts as new                                                                                                       |
| `gone`                                         | `true` when there were manifests before the change and the deployment's command prints none after it, so all of it counts as less. It may only have moved to another file |
| `least`, `most`                                | What the pods that run all the time request together, before the change and after it, with each autoscaler at its least and at its most                                                 |
| `each_node`                                    | What the pods of DaemonSets request on every node. It is in neither `least` nor `most`                                                                                                  |
| `workloads`, `workloads_omitted`               | The first ten workloads that the change moves, and how many more there are                                                                                                              |
| `workloads_unchanged`                          | How many it leaves alone                                                                                                                                                                |
| `volume_bytes`, `load_balancers`               | The storage that the manifests claim, and the load balancers that a cloud makes for their Services, Ingresses and Gateways, before and after. A cloud bills both apart from the nodes   |
| `custom_resources`, `custom_resources_omitted` | Resources of other kinds that hold containers or requests. An operator makes their pods, so what those request is in no number here. `note` says why where Costroid does count the kind |
| `values_not_read`, `values_not_read_omitted`   | The first five releases that the change moves and that are rendered without values this check could not read, and how many more there are                                               |
| `sources_not_read`, `sources_not_read_omitted` | The first five sources of values that this check could not read and that no release shows, and how many more there are                                                                  |
| `priced`                                       | What of it `estimates` prices, or why it prices nothing of it. Absent when `costroid.yml` states no cluster                                                                             |
| `not_priced`                                   | What of the volumes and load balancers has no price, and the key that cures it. Absent when all have one                                                                                |
| `node`                                         | The machine the room is priced on. Absent when `costroid.yml` names none                                                                                                                |

`cpu_millis` is in thousandths of a vCPU and `memory_bytes` in bytes. Both are JSON integers, because neither is money. `devices` counts GPUs and the like by the name the scheduler knows.

`priced` is of its own deployment. One report can hold the estimate of one cluster and miss that of the next, and `priced` of the next is then `not_available`.

`not_priced` says that volumes or load balancers which the change moves have no price, so that `priced` never stands alone where some are out. `of` is `all` or `part`. `config_key` names the key that cures it, in the deployment's entry under `kubernetes` in `costroid.yml`:

| `config_key`              | What is missing                                                                                                                       |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| `region`                  | `costroid.yml` states no region for the deployment, so `priced` is absent and nothing was priced                                      |
| `storage_classes.default` | A volume claim names no storage class, and nothing says which disk the cluster's default one makes. `no_default_class` is then `true` |
| absent                    | Something no key states, as a class whose disk Costroid does not know. The job's log names each and says why                          |

`not_priced` is absent where `priced` says by itself that no price was asked for or that there was none.

`values_not_read` is of a release that takes values which this check did not read, as a HelmRelease of Flux with `valuesFrom` or a release of a helmfile. A Kustomization of Flux stands there for its own manifests, where one of them falls back on another value for a variable that the check did not read:

```json
{
  "kind": "HelmRelease",
  "namespace": "shop",
  "name": "billing",
  "values_from": [{ "type": "object", "kind": "Secret", "namespace": "shop", "name": "billing-values" }]
}
```

Its pods are in every number here, rendered with the values that could be read. Where one that was not read sets a number of pods or a request, the cluster runs another. `values_from` says where those values are:

| `type`           | What holds the value                                                                                         | `name`                                  |
| ---------------- | ------------------------------------------------------------------------------------------------------------ | --------------------------------------- |
| `object`         | An object of the cluster, with its `kind` and `namespace`, that the repository lacks or holds encrypted      | Of the object                           |
| `secret_store`   | A store that a reference names, as `ref+vault://`                                                            | The kind of the store, as `vault`       |
| `variable`       | A variable of the environment that the job does not hold                                                     | Of the variable                         |
| `encrypted_file` | A file that the repository holds encrypted                                                                   | Absent. The job's log names the file    |

It holds at most five sources and `values_from_omitted` counts the rest. No value is stated, and no path in a store. Where the report had no room to name a release, `values_not_read_omitted` stands alone. A release that the change does not move is not listed.

`sources_not_read` holds such sources by themselves, each in the same form. A template can compare a value or turn it into a number, as `{{ requiredEnv "PODS" | int }}` of a helmfile does. The number is then 0, and no release shows that it is not the one the cluster gets. So any number of pods and any size of the deployment can rest on it. It stands where the change moves something of the deployment, or adds or takes away such a source. A source that `values_not_read` names is not repeated, and `sources_not_read_omitted` counts those past five. Where the report had no room to name one, the count stands alone.

The `note` of a custom resource has one value. `operator_refuses` is a resource whose operator refuses to run fewer pods than it does, as the operator of RabbitMQ does. The change asks for fewer and nothing happens, so the pods stay as they are and no number here holds a decrease.

A workload states its pods `before` and `after`: `least` and `most` are how many, and `each` is what one requests, counted as the scheduler counts it. `validate.mjs` holds `least` to be no more than `most`. `runs` says when they run. The pods of a Job run `at_times`, so no number of the deployment holds them. `notes` are what a reader has to know of a workload, from a closed list that the schema explains.

### What the room is worth

`node` is one machine of the kind the cluster runs on, as `costroid.yml` names it. `cost` is what it costs in `month`, in `currency`: on demand at list price, or at the price the team states where `price_stated` is `true`. The object states no worth, because it is worked out from two shares that are never added:

- The vCPUs the change asks for, as a share of the node's, times `cost`.
- The memory it asks for, as a share of the node's, times `cost`.

A cluster adds a node when it runs out of one of the two. So the room is worth the first where nodes run out of CPU first, and the second where they run out of memory first. Neither is a charge, and a reader adds neither to a figure.

A node without a cost says why in `unpriced`. In a copy that withholds amounts the reason is `withheld`, and the node's size is left out with its cost.

## Earlier reports

A host shows the newest check of a name on a commit, so a second report on a commit would hide what the first one said. Two kinds of report keep it, and `earlier` names the check run each thing is from:

- **A run that a person started with a comment or a review.** Its report is the newest check on a commit that a push reported, or the first on a commit that the agent of the run pushed. It keeps a failure, and the estimates and the clusters that it did not read itself.
- **Any other run**, as a second workflow on the same push. It keeps a failure on its own commit that it does not clear, in `failed_check_run_id`, and nothing else. A later attempt of the run that failed clears the failure when it judges the rules that failed.

| Key                       | What it says                                                                                                                                                        |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `failed_check_run_id`     | This check run failed, and one more run does not clear it. `policy.conclusion` is `failure` because of it, whatever `policy.results` holds                          |
| `failed_head_sha`         | The commit `failed_check_run_id` is on, when it is an earlier commit of the pull request and not the report's own                                                   |
| `estimates_check_run_id`  | `estimates`, `estimates_omitted`, `left_out` and `price_of_use` are this check run's, on the same commit. This run made no plan of its own, so it had none to state |
| `kubernetes_check_run_id` | `kubernetes` is this check run's, on the same commit. This run read no manifests                                                                                    |

`failed_check_run_id`, `estimates_check_run_id` and `kubernetes_check_run_id` each stand alone, and all can name one check run. A report that takes nothing has no `earlier`, as the first report on a commit that a person pushed.

Estimates, the price of use and what a change asks of a cluster are never taken from another commit. A failure is taken from one in a single case, and `failed_head_sha` then names that commit: an infrastructure rule failed there, and neither this commit nor one between the two has an estimate that could say otherwise. GitHub starts no workflow for a push made with a job's own token, so no plan runs on a commit that an agent pushed so. Without this, the agent's own push would clear the limit. The failure ends with an estimate of the newest commit, with an approval of it, with a report that a push starts, and when the policy no longer holds the rule. The rule's own result in `policy.results` is `unproven` with the reason `no_estimate`, because this commit has nothing to judge. `failed_head_sha` never stands beside `estimates_check_run_id`, and never equals `head_sha`, which `validate.mjs` holds.

`failed_check_run_id` names the check run that failed, not the last one that repeated it. `policy.results` holds the results of this run, so none of them need be a `fail`. An approval of the commit turns `conclusion` to `neutral`, as it does for any failure, and `policy.conclusion` stays `failure`. A failure that no policy found, as `artifact_refused`, is kept too.

Beside `estimates_check_run_id`, the results of `infrastructure_budget` and `infrastructure_increase` are those of the same check run, when both reports have the rule. A failure that its warn-only period held is a `fail` once the period has ended. The rows of the estimates are not among this report's: `rows`, `rows_sha256` and `rows_file_sha256` leave them out. A reader that adds estimates up counts them once, under the check run named.

A check run is a claim of a job of the repository, as in [the pull request's total](#the-pull-requests-total). A withheld copy keeps `earlier`, because it holds no amount.

## Opportunities

A savings opportunity is a finding on Costroid Platform that someone in the organization follows: a kind of waste, read from the bill, and the resources it names. `opportunities` holds the open ones that name a resource the pull request changes. The report asks the platform with `POST /opportunity-matches` of [`integration/v0.11`](../../integration/v0.11/README.md#the-opportunity-match), sends the ids the bill writes for those resources, and works out from the plan what the change does about each answer.

```json
{
  "read_at": "2026-12-21T20:40:11Z",
  "entries": [
    {
      "address": "module.db.aws_db_instance.orders",
      "opportunity_id": "3f6c2a8e-91d4-4b0f-a2e7-5c18d9b04e61",
      "name": "AWS RDS Extended Support (USD)",
      "pattern": "AWS RDS Extended Support",
      "state": "offer",
      "setting": "engine_version",
      "value": "15",
      "value_until": "2028-03-01T00:00:00Z",
      "change": {
        "currency": "USD",
        "charge_period_start": "2026-12-01T00:00:00Z",
        "charge_period_end": "2027-01-01T00:00:00Z",
        "cost_basis": "estimate",
        "list_cost_decrease": "297.6",
        "quality": "complete",
        "price_bundle": "4f1c09d27ab3e865@sha256:c3a1f0e2c3a1f0e2c3a1f0e2c3a1f0e2c3a1f0e2c3a1f0e2c3a1f0e2c3a1f0e2"
      }
    }
  ],
  "entries_omitted": 0,
  "plan_disagrees": 0,
  "resources": {
    "asked": 1,
    "no_bill_id": 0,
    "no_rule": 2,
    "past_bound": 0,
    "unchanged": 11
  }
}
```

Each entry is one resource and one opportunity. `setting` is the setting's name in the form the resource is written in, as `path` is of a [cheaper setting](#cheaper-settings): `engine_version` in Terraform, `Properties.EngineVersion` in a CloudFormation template, `properties.version` in a Bicep file and `engineVersion` in a Pulumi program. `state` says what the change does:

| `state` | When                                                                                                                        | `setting` and `value` | `change` or `change_reason` |
| ------- | --------------------------------------------------------------------------------------------------------------------------- | --------------------- | --------------------------- |
| `offer` | The change leaves the part of the cost the pattern names, and giving `setting` the value `value` would end it               | present               | one of the two              |
| `acts`  | The change ends that part, by a setting, a replacement or a deletion                                                        | absent                | absent                      |
| `named` | The opportunity names the resource, and the release names no setting for it: it knows none, or the plan marks one sensitive | absent                | absent                      |

`value_until` says until when the value keeps the cost away, exclusive: PostgreSQL 15 leaves standard support when February 2028 ends. It stands only beside the `value` of an offer, and is absent when the value has no end date.

`change.list_cost_decrease` is what the resource would cost less with the one setting changed: its cost after the planned change, less its cost with the setting changed too. Both are priced from the bundle `price_bundle` names, at list price, over the same charge period. The figure is always above zero. It is Costroid's estimate of a change the plan does not make, so it is in no estimate and no total, and a reader never adds it to one. It is never the platform's figure: the platform's answer states no amount, and a verified saving is measured from the bill after the change is merged.

`change.quality` is the worst of the parts priced. `defaulted_attribute` says that one of them is priced on a default, because the plan does not state a value. Before version 0.25 such an offer had no figure.

An offer without a figure says why in `change_reason`:

- `unsupported`: a part of the resource has no price, as it is or with the setting changed. It is never counted as zero.
- `defaulted_attribute`: a part is priced on a default, because the plan does not state a value. A writer of version 0.25 or later states the figure and its quality in place of this reason, which stays in the list for an offer that an earlier release worked out.
- `not_lower`: the resource costs no less with the setting changed.

`plan_disagrees` counts the answers left out because the plan's own price of the resource before the change holds no part the pattern names. The finding is older than an upgrade, or the plan's region is not the bill's.

`resources` counts the plan's resources of a type Costroid prices, each once. `asked` counts the changed ones with a bill id to ask about, at most 200, and `past_bound` the ones past it. `no_bill_id` counts the changed ones whose id is not known, as for a resource the change creates. `no_rule` counts the changed ones of a type whose id on the bill no rule gives. `unchanged` counts the ones the pull request does not change. Costroid does not ask about those, so an opportunity can name one of them and the object does not say so. An empty `entries` says that no open opportunity names an asked resource, and nothing about the rest.

When nothing was read, `opportunities` holds `not_read` and `resources` alone. `not_read` is one of:

- `no_token`: the step had no integration token.
- `fork`: the pull request comes from a fork, whose steps get no secret.
- `scope`: the token does not hold `opportunities:read`.
- `version`: the platform does not speak a version of the contract that answers opportunities.
- `unreachable`: the platform gave no answer in time, or one the report could not read.
- `withheld`: the repository is public, or not known to be private, and its `costroid.yml` does not turn opportunities on.
- `no_resource`: no changed resource has a bill id to ask about.

None of them changes the check's conclusion. The object never states the id the bill writes, because it can hold an account number. `address`, `name` and `pattern` come from the plan and the platform, so every character outside an allowlist is replaced by `?`.

`project` names the project whose plan holds the resource, when a workflow prices several and names them. Two projects can hold one address. It is absent when the estimate names none.

Entries are sorted by `address`, then `opportunity_id` and `project`, each by byte. `entries` holds at most 20, and `entries_omitted` counts the rest.

### The construct

A CDK program is written in constructs, and the logical ids of the template it makes are not in it. `construct` is the path of the construct that makes the resource, as the template states it under `aws:cdk:path`: `Shop/Orders/Resource` is the database that the construct `Orders` of the stack `Shop` makes. The CDK writes the path unless `--path-metadata` is off. `construct` stands beside `address`, on an opportunity and on a cheaper setting, and its characters are cleaned as an address's are. It is absent where the change set has no template beside it, where the template states no path, and for a resource the change deletes.

## Cheaper settings

Some settings give at least what the planned one gives, for a lower list price: an EBS volume of type `gp3` in place of `gp2`, or a database version that no longer pays for extended support. `cheaper_settings` holds the ones Costroid found for resources the pull request adds or changes. Each comes from a rule, and each rule from the provider's own page. Nothing is asked of Costroid Platform.

```json
{
  "entries": [
    {
      "address": "aws_ebs_volume.data",
      "instances": 2,
      "rule": "ebs_gp2_to_gp3",
      "already_runs": false,
      "settings": [
        { "path": "type", "from": "gp2", "to": "gp3" },
        { "path": "iops", "from": null, "to": 3000 },
        { "path": "throughput", "from": null, "to": 250 }
      ],
      "page": "https://docs.aws.amazon.com/ebs/latest/userguide/general-purpose.html",
      "page_read": "2026-12-21",
      "check": [],
      "until": null,
      "change": {
        "currency": "USD",
        "charge_period_start": "2026-12-01T00:00:00Z",
        "charge_period_end": "2027-01-01T00:00:00Z",
        "cost_basis": "estimate",
        "list_cost_decrease": "35.7",
        "quality": "complete",
        "price_bundle": "4f1c09d27ab3e865@sha256:c3a1f0e2c3a1f0e2c3a1f0e2c3a1f0e2c3a1f0e2c3a1f0e2c3a1f0e2c3a1f0e2"
      }
    }
  ],
  "entries_omitted": 0,
  "not_offered": { "condition_unknown": 1, "turned_off": 0 }
}
```

An entry is one block of the configuration, one rule and one set of values. The resources a `count` or a `for_each` makes of the block are one entry when the rule gives them the same values, and `instances` counts them. `project` names the project whose plan holds the block, as on an [opportunity](#opportunities).

`settings` belong together. The first is the one the offer is about, and the others keep what the resource had: a `gp3` volume without `throughput` set has less than a large `gp2` volume. `path` is the name the setting has in the form the resource is written in. `from` is what the plan states now, and null when it states nothing.

`change` has the form an [opportunity's](#opportunities) has. Its `list_cost_decrease` is the cost after the planned change less the cost with every one of `settings` changed too, summed over the instances. It is Costroid's estimate of a change the plan does not make, so it is in no estimate and no total, and it is not a verified saving. Each entry is worked out alone. Two entries can name one resource, and a reader never adds their figures. There is no entry where a part has no price on one side, or where the other settings cost no less. A part with no price that the settings end is no obstacle: the figure leaves it out, so it is the least they take off. `quality` is that of the parts the settings change.

`already_runs` says that the resource exists before the change and is not replaced. `check` says what a person looks at first:

- `client_library`: the application's client, and the modules it calls, work with the other engine.
- `engine_upgrade`: the application or the workloads run on the other version.
- `image_drivers`: the machine image holds the drivers the other machine type needs.

An empty `check` says that the rule leaves nothing to a person. `until` says until when the values keep the cost away, exclusive, and is null when they have no end date.

`not_offered` counts what has no entry. `condition_unknown` counts the resources where the plan does not state a value a rule reads, once each. `turned_off` counts the offers that `comment.cheaper_settings` in `costroid.yml` leaves out, once per resource and rule. A rule that does not apply, or whose other setting costs no less, is not counted.

`cheaper_settings` is absent when there is no entry and nothing to count, when no plan was priced, and in every copy that withholds amounts. The verdict never reads it.

## Avoidable charges

Some charges by use end once a free resource stands beside the planned one. Data that goes to Amazon S3 through a NAT gateway is billed for each GB, and the same data through a gateway endpoint is not. A plan does not say how much data there is, so there is no monthly figure to state. `avoidable_charges` states the price of one unit in its place.

```json
{
  "entries": [
    {
      "address": "aws_nat_gateway.main",
      "instances": 1,
      "rule": "nat_gateway_data_to_s3",
      "already_runs": false,
      "charge": {
        "currency": "USD",
        "pricing_unit": "GB",
        "list_unit_price": "0.052",
        "price_bundle": "4f1c09d27ab3e865@sha256:c3a1f0e2c3a1f0e2c3a1f0e2c3a1f0e2c3a1f0e2c3a1f0e2c3a1f0e2c3a1f0e2"
      },
      "add": {
        "type": "aws_vpc_endpoint",
        "settings": [
          {
            "path": "service_name",
            "to": "com.amazonaws.eu-central-1.s3"
          },
          {
            "path": "vpc_endpoint_type",
            "to": "Gateway"
          }
        ]
      },
      "page": "https://docs.aws.amazon.com/vpc/latest/privatelink/vpc-endpoints-s3.html",
      "page_read": "2026-12-20",
      "check": ["source_ip_policy"]
    }
  ],
  "entries_omitted": 0
}
```

An entry is one block of the configuration and one rule. `instances` counts the resources a `count` or a `for_each` makes of the block. `project`, `address` and `already_runs` are those of a [cheaper setting](#cheaper-settings).

`rule` says what the charge is for:

- `nat_gateway_data_to_s3`: the data that resources behind the NAT gateway exchange with Amazon S3 buckets of the same Region.
- `nat_gateway_data_to_dynamodb`: the data that they exchange with Amazon DynamoDB tables of the same Region.

`charge` holds the list price of one `pricing_unit` and the bundle it comes from. It holds no quantity and no total, and a reader makes none: how much of the gateway's data goes that way is in no plan and in no usage file. It is in no estimate, and the verdict never reads it.

`add` is the free resource, its `type` and `settings` in the form the plan is written in. What it is attached to, as the VPC and the route tables, is left to the person who adds it.

`check` says what a person looks at first:

- `open_connections`: a connection that is open over the old route breaks when the resource is added. It is there only where `already_runs` is true.
- `source_ip_policy`: a policy that lets a caller in by its public IP address sees a private one from then on.

There is an entry only where the plan holds the network the resource stands in and shows no such free resource in it. One that another configuration made is not seen, so a comment says what the plan shows and not that there is none.

Entries are sorted by `address`, then `rule` and `project`, each by byte. `entries` holds at most 20, and `entries_omitted` counts the rest. `avoidable_charges` is absent when there is no entry, when no plan was priced, and in every copy that withholds amounts. The settings of `costroid.yml` that turn a cheaper setting off for a resource turn these off too.

## The policy

`policy` is present when a policy ran, and `conclusion` names the check's conclusion. `policy.conclusion` is `success`, `neutral` or `failure`. Each entry of `policy.results` names a rule from a closed list: `run_budget`, `run_cost_threshold`, `run_increase`, `run_increase_percent`, `run_p95`, `pr_budget`, `monthly_budget`, `infrastructure_budget`, `infrastructure_increase`, `model_allowlist`, `attribution` and `customer_pack`. `limit_usd`, `cost_usd`, `baseline_usd` and `p95_usd` are amounts in USD, and `limit_amount` and `increase_amount` are amounts in `limit_currency`. The comment's copy drops all six when it withholds amounts. Under `pr_budget`, `cost_usd` is the pull request's total in USD, this run included, and under [`monthly_budget`](#the-monthly-budget) the month's. `limit_percent` is the increase over the baseline in percent, and `models` names at most 10 models outside `policy.models`. `policy.trust` is `unverified` for rows a file in the agent's own job wrote, and `token_verified` for rows whose run identity was checked against the job's OIDC token. A budget rule never concludes `success` on `unverified` rows. `pack_sha256` and `config_sha256` name the rules and the `costroid.yml` the verdict came from, and `config_ref` the commit that file was read at: the head of the pull request's base branch when the report ran, or the event's base commit when that head could not be read. `warn_only` says whether the warn-only period held a failure back.

## The monthly budget

`monthly_budget` holds what the runs on the repository's pull requests cost in a calendar month, in UTC, to `policy.monthly_budget_usd` in `costroid.yml`:

```json
{
  "rule": "monthly_budget",
  "outcome": "fail",
  "reason": "over_limit",
  "limit_usd": "7",
  "cost_usd": "7.5"
}
```

`cost_usd` is the month's total in USD at list, over every basis, this run included. `in_part` is `true` when the total leaves out what could not be read, so the month cost at least `cost_usd`, and is absent otherwise. No other rule's result carries it. Where the repository withholds amounts from its comment, the check run's object leaves `cost_usd` out of this result too.

| `reason`            | `outcome`                                  | When                                                                                                 |
| ------------------- | ------------------------------------------ | ---------------------------------------------------------------------------------------------------- |
| `no_month`          | `unproven`                                 | Nothing of the month was read, as off a pull request, or when the host refused or was late to answer |
| `no_rows`           | `unproven`                                 | This run left no rows, so it added nothing to the month                                              |
| `over_limit`        | `fail`, or `warn` with `held_by_warn_only` | The total is over the budget, `in_part` or not                                                       |
| `month_in_part`     | `unproven`                                 | The total is not over the budget, and it leaves out what could not be read                           |
| `other_currency`    | `unproven`                                 | The total is not over the budget, and a run of the month has a cost in another currency              |
| `unverified_rows`   | `unproven`                                 | The total is within the budget, and it rests on `unverified` rows, as every total of check runs does |
| `unattributed_rows` | `unproven`                                 | The total is within the budget, and a ledger could not tie a row to its run                          |
| `unmeasured_spend`  | `unproven`                                 | The total is within the budget, and only the agent's job counted a part of it                        |
| `within_limit`      | `pass`                                     | The total is within the budget, on rows and counts that a ledger checked                             |

The first that applies is the one stated. `no_month` and `month_in_part` are reasons of this rule alone. `no_ledger`, which earlier versions state under this rule, is not written any more.

## The infrastructure budget

`infrastructure_budget` holds the estimates of [`estimates`](#estimates) to `policy.infrastructure_budget` in `costroid.yml`: an amount a calendar month, in the one currency the setting states beside it. Its result names the budget in two keys that only this rule's result and that of [`infrastructure_increase`](#the-infrastructure-increase) carry, and states none of the USD keys:

```json
{
  "rule": "infrastructure_budget",
  "outcome": "fail",
  "reason": "over_limit",
  "limit_amount": "20",
  "limit_currency": "USD"
}
```

`limit_currency` is an ISO 4217 code and is always present. `limit_amount` is the budget's amount, present beside amounts that are shown, and dropped from a copy that withholds them. The result states no estimate's amount: each entry of `estimates` states its own.

The rule holds each entry of `estimates` for one whole calendar month in `limit_currency` to `limit_amount`, and never adds two entries together: two sources can price the same resource. Its reasons are a closed list of seven:

| `reason`          | `outcome`                                  | When                                                                                                                                      |
| ----------------- | ------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------- |
| `over_limit`      | `fail`, or `warn` with `held_by_warn_only` | An entry for a month in `limit_currency` is over `limit_amount`, whatever else the estimates hold                                         |
| `other_currency`  | `unproven`                                 | No entry is over, and an estimate is in another currency                                                                                  |
| `other_period`    | `unproven`                                 | No entry is over, every estimate is in `limit_currency`, and one is for a period other than a calendar month                              |
| `no_estimate`     | `unproven`                                 | The rows hold no estimate                                                                                                                 |
| `changes_only`    | `unproven`                                 | No entry is over, every estimate is for a month in `limit_currency`, and one [`covers`](#estimates) only the resources that change        |
| `part_only`       | `unproven`                                 | No entry is over, every estimate is for a month in `limit_currency`, none covers only the changes, and one covers `part` of the resources |
| `unverified_rows` | `unproven`                                 | Every entry is within the budget, and the rows are `unverified`                                                                           |
| `within_limit`    | `pass`                                     | Every entry is within the budget, and the rows are `token_verified`                                                                       |

An estimate in another currency is never converted and its amount is never compared with `limit_amount`, higher or lower. A refused figure is better than a wrong one, so beside such an estimate the rule cannot pass. An estimate of the resources that change is compared all the same. Over the budget by themselves, they put the month over it whatever the rest costs. Under it they prove nothing, so the rule says `changes_only` and never that the budget holds. An estimate of `part` of the resources is held the same way, and the rule then says `part_only`. `changes_only` is a reason of this rule alone. `no_estimate`, `other_period` and `part_only` are the reasons of this rule and of `infrastructure_increase` alone. An estimate is a row a workflow step wrote, so like the agent's rows it can show a change over its budget and never within it: on `unverified` rows the rule is `unproven` at best. The rule is never demoted, because no ledger records its failures.

## The infrastructure increase

`infrastructure_increase` holds what the pull request adds to the estimates of [`estimates`](#estimates) to `policy.infrastructure_increase` in `costroid.yml`: an amount a calendar month, in the one currency the setting states beside it. Its result states the limit as the budget's does, the increase it compared and how much of the change that increase leaves out:

```json
{
  "rule": "infrastructure_increase",
  "outcome": "fail",
  "reason": "over_limit",
  "limit_amount": "40",
  "limit_currency": "USD",
  "increase_amount": "45.85",
  "unpriced_changes": 3
}
```

`increase_amount` is the estimate after the change minus the estimate before it, over the parts of the plan that have a price on both sides of the change. A resource the change creates cost nothing before it, and one it removes costs nothing after it. So a new resource counts in full, a removed one takes its cost off, and a replaced one counts by the difference. The amount is a decimal string, and below zero when the change takes cost off. When the rule compared several estimates, each from its own source, it is the largest of their increases, never their sum. It is absent when the rule compared none, and from a copy that withholds amounts. No entry of `estimates` states a change, so this is the one place the object states it.

`unpriced_changes` counts what `increase_amount` leaves out: the parts the change adds that have no price, and the parts it changes that have a price on one side of the change only. A part with no price on either side is not counted, and neither is one charged only for its use. The count is absent when there is none, and a copy that withholds amounts keeps it. It never changes the outcome. The comment names the first of the parts, and so does [`left_out`](#what-an-estimate-leaves-out).

The rule compares each entry of `estimates` for one whole calendar month in `limit_currency`. Its reasons are a closed list of eight:

| `reason`          | `outcome`                                  | When                                                                                                                                                                 |
| ----------------- | ------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `over_limit`      | `fail`, or `warn` with `held_by_warn_only` | The change adds more than `limit_amount` to an entry for a month in `limit_currency`, whatever else the estimates hold                                               |
| `other_currency`  | `unproven`                                 | No increase is over, and an estimate is in another currency                                                                                                          |
| `other_period`    | `unproven`                                 | No increase is over, every estimate is in `limit_currency`, and one is for a period other than a calendar month                                                      |
| `no_estimate`     | `unproven`                                 | The rows hold no estimate                                                                                                                                            |
| `no_prior_cost`   | `unproven`                                 | No increase is over, every estimate is for a month in `limit_currency`, and one does not state the cost before the change                                            |
| `part_only`       | `unproven`                                 | No increase is over, every estimate is for a month in `limit_currency` and states the cost before the change, and one [`covers`](#estimates) `part` of the resources |
| `unverified_rows` | `unproven`                                 | Every increase is within the limit, and the rows are `unverified`                                                                                                    |
| `within_limit`    | `pass`                                     | Every increase is within the limit, and the rows are `token_verified`                                                                                                |

A `limit_amount` of `0` lets no change add cost. An estimate that covers only the resources that change is compared as any other, because the resources it leaves out add nothing. One that covers `part` of them is compared too, and `increase_amount` holds only what the change adds to that part. Over the limit, the rule says so. Under it, the resources left out can still add more, so the rule says `part_only` and never that the increase is within the limit. The rule and `infrastructure_budget` are independent, and a verdict can hold both. This one too is never demoted, because no ledger records its failures.

## A workflow that runs no agent

A workflow can price a Terraform plan and run no coding agent. Its report has an infrastructure estimate to state and no run to miss, so `state` is `no_rows` and `reason` is `no_agent`. `figures` is empty and `rows` is `0`, as in every object that is not `reported`, and the estimate stands in [`estimates`](#estimates).

`agent_skipped` and `agent_error` are null and `run_reason` is absent, because no job of an agent exists. The rules that read an agent's run conclude `unproven`, or judge the pull request's earlier runs alone. `infrastructure_budget` and `infrastructure_increase` judge the estimate as beside an agent's rows, so either can fail the check. When the plan could not be priced, the entry of `estimates` says why, and with no entry the job left nothing.

The reason is the workflow's own word. A report never writes it when the rows file holds an agent's rows.

## The prompt cache

`cache` says how well the prompt cache worked: one entry per agent, model, currency and cost basis whose rows hold input tokens. The two figures follow the Tokenomics Foundation's ["AI Tokenomics Prompt Cache Explainer"](https://www.tokeneconomics.com/cache-explainer/) ([CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)):

- `hit_rate` is cache reads over all input tokens: `cache_read` over `cache_read`, every `cache_write_*` class and `input_uncached`, in tokens.
- `cost_efficiency` is 1 minus `prompt_cost` over `uncached_equivalent`. `prompt_cost` is the `ListCost` of the input rows. `uncached_equivalent` is what the same tokens cost as uncached input: the `ListCost` of the `input_uncached` rows, and each cache row's `PricingQuantity` times the uncached price it states in `costroid/uncached_unit_price` of [`tags/v0.7`](../../tags/v0.7/README.md).

Definition adapted from "AI Tokenomics Prompt Cache Explainer", Tokenomics Foundation, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), https://www.tokeneconomics.com/cache-explainer/. Changed: the actual prompt cost is read at list prices for every basis, and each figure covers one agent on one model, in one currency and at one basis.

```json
{
  "agent": "claude-code",
  "model": "claude-opus-5-5",
  "currency": "USD",
  "cost_basis": "measured",
  "state": "figured",
  "catalog_versions": ["0.4.6"],
  "tokens": {
    "cache_read": "28767",
    "cache_write_5m": "5959",
    "input_uncached": "4"
  },
  "prompt_cost": "0.0355644",
  "uncached_equivalent": "0.13892",
  "hit_rate": "0.8283",
  "cost_efficiency": "0.7440",
  "assumed_ttl": [],
  "fallback_rows": 0,
  "unpriced_rows": 0
}
```

Both figures are decimal strings rounded to four places, half to even, never JSON numbers and never percentages. `hit_rate` is between `0.0000` and `1.0000`. `cost_efficiency` is at most `1.0000` and below zero when the cache writes cost more than the reads saved. A figure that rounds to zero is written `0.0000`, never `-0.0000`. `prompt_cost` and `uncached_equivalent` stand beside the efficiency so a reader can compute it again. Output, reasoning and `cached_input_reported` tokens are not input to a cache, and `tokens` holds the input classes alone.

`state` says what the entry can state:

| `state`           | `hit_rate` | `cost_efficiency` and `uncached_equivalent` | When                                                                                                                                               |
| ----------------- | ---------- | ------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| `figured`         | present    | present beside amounts that are shown       | Every cache row states its uncached price                                                                                                          |
| `unpriced`        | present    | absent                                      | A cache row states no uncached price, and `unpriced_rows` counts them, or that price is zero                                                       |
| `no_cache_prices` | absent     | absent                                      | The rows hold no cached token, and the catalog that priced them prices no cache for the model                                                      |
| `no_input`        | absent     | absent                                      | The rows hold no input token                                                                                                                       |
| `release_unread`  | absent     | absent                                      | The rows hold no cached token, and the report does not carry the catalog release that priced them, so it cannot tell whether the model has a cache |

`no_cache_prices` is no hit rate of zero: the model had no cache to read. `release_unread` says nothing about the cache either way, and `catalog_versions` names the release the report could not read. Neither state holds a `cache_read` or `cache_write_*` count. A `figured` entry of `0.0000` and `0.0000` is a true zero: the catalog prices a cache for the model, and the run read and wrote none, so its input cost what it would have cost uncached. `assumed_ttl` names the lifetimes an adapter assigned to cache writes whose lifetime the agent did not state, from `costroid/assumed_ttl`, so the efficiency holds only if the provider billed that lifetime. `fallback_rows` counts the input rows priced at the catalog's fallback.

Entries are sorted by currency, then cost basis, then `prompt_cost` from the most. A copy that withholds amounts sorts them by currency, cost basis, agent and model, so neither its order nor which entries it leaves out tells which model cost more. `cache` holds at most 20 entries, and `cache_omitted` counts the rest. Nothing is added across two entries, and `rows`, `figures`, `cap`, `lifetime` and `policy` read as in version 0.16.

## The P95 limit

`run_p95` holds a run to a multiple of the P95 of the agent's earlier runs. It runs only when `costroid.yml` sets `policy.max_p95_factor`, a decimal of at least 1. Beside `cost_usd`, its result carries three keys that no other rule's does:

```json
{
  "rule": "run_p95",
  "outcome": "fail",
  "reason": "over_baseline",
  "cost_usd": "0.001619725",
  "p95_usd": "0.0006",
  "limit_factor": "1.5",
  "baseline_runs": 20
}
```

`cost_usd` is the run's cost in USD. `p95_usd` is the nearest-rank P95, in USD, of the agent's latest 20 runs on pull requests merged into the base branch. The pull request's own runs never count. `limit_factor` is `policy.max_p95_factor`, at least 1 and below 10,000, written in its shortest form, so `1.50` reads `1.5`, and `baseline_runs` the number of runs the baseline holds. A run that costs more than `p95_usd` times `limit_factor` fails with `over_baseline`, or warns with `held_by_warn_only` while the warn-only period runs. The object states the P95 and the factor, never their product, whose scale can pass the 12 fractional digits an amount holds.

The rule needs all 20 runs. With fewer, the nearest-rank P95 is the highest cost, so one costly run would set the limit. Below 20 runs the rule does not run: it is `unproven` with `no_baseline`, `baseline_runs` counts the runs it found, and there is no `p95_usd`. Beside a `p95_usd`, `baseline_runs` is 20.

A run within the limit passes, with `within_limit`, only when the rows and the baseline are both `token_verified`. Otherwise it is `unproven`, never `pass`. Any job of the repository can post a check run named `costroid`, so a baseline read from check runs is a claim, as `lifetime` is.

## The policy pack

`policy_pack` in `costroid.yml` names one Rego file in the repository, such as `policy_pack: .costroid/policy.rego`. Costroid reads it at `config_ref`, the commit it read `costroid.yml` at, so a pull request cannot change the pack that judges it. `policy.pack` names the file and holds what the pack returned:

```json
{
  "path": ".costroid/policy.rego",
  "sha256": "fd234a9085f3d8c077d02dc60067ae40824b66a8d8155a9d9df38dd635cbf218",
  "results": [
    {
      "rule": "no_opus_on_docs",
      "outcome": "fail",
      "reason": "model_on_docs_change",
      "message": "Opus models are not used on a change to docs/ alone."
    }
  ]
}
```

`path` is relative to the repository's root, has no `.` or `..` segment, ends `.rego` and is at most 256 characters. `sha256` is the SHA-256 of the bytes read, and of zero bytes when none were, as `config_sha256` is. `pack_sha256` keeps its meaning: it names Costroid's own rules.

A pack's results sit in their own array, `pack.results`, and never in `policy.results`. So the closed lists stay closed: `policy.results` names only the rules and reasons this page lists, and a reader that switches on them meets no id a release has not listed. A pack rule named `run_budget` is still the pack's, because of where it sits.

Each pack result holds the pack's own `rule` and `reason`: a lower-case letter, then at most 62 lower-case letters, digits and underscores. `outcome` is `warn` or `fail`. A pack has no word for pass, and a result that states another outcome faults the pack. `message` is optional text from the pack: every character outside letters, digits, the space and `.,:;()'=_/+-` is replaced by `?`, the text is cut at 160 bytes, and the comment shows it inside a code span. `held_by_warn_only` is `true` on a pack's `fail` that the warn-only period held to `warn`. `pack.results` holds at most 32.

A pack only adds warnings and failures. Its results can move the conclusion up the order `success`, `neutral`, `failure`, never down, and no pack result changes an entry of `policy.results`.

When the pack did not run to its end, `policy.results` holds one result of the rule `customer_pack` that says why, and `pack.results` is empty:

| `reason`       | `outcome`                                                          | When                                                                                                                                                                  |
| -------------- | ------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `pack_unread`  | `unproven`                                                         | The file is absent or too large, or the host did not answer.                                                                                                          |
| `pack_invalid` | `unproven`                                                         | The file does not parse or compile, calls a built-in a pack may not call, or declares a package other than `costroid.pack`. `line` names the line the compiler named. |
| `pack_bound`   | `fail`, or `warn` with `held_by_warn_only` in the warn-only period | The pack passed its evaluation bound or its deadline, the rows passed the input it accepts, or it returned more than 32 results.                                      |
| `pack_result`  | `fail`, or `warn` with `held_by_warn_only` in the warn-only period | A result has another outcome, a field that is not a string, or an id outside the pattern.                                                                             |

The first two are faults the base branch alone can cause, so the rule is `unproven` and the check concludes `neutral`, or `failure` when another rule fails. The last two are faults the pull request's rows can cause, so they fail the check: a rows file built to stall the pack, or to run it past its deadline, cannot turn a failing run into a neutral one. A `customer_pack` result carries no amount.

## Receipts

`receipts` holds the receipt the pull request's author posted as a comment, under [`receipt/v0.1`](../../receipt/v0.1/README.md), apart from `figures` and `estimates`. This is the entry of `receipt-beside-the-run.json`:

```json
{
  "comment": {
    "id": 2471000001,
    "created_at": "2026-11-20T16:42:07Z",
    "sha256": "09a3ca8ff98a5921fc951e52265e8de2ef3739115f1603dfc09c44171906df13"
  },
  "sessions": 2,
  "first_day": "2026-11-18",
  "last_day": "2026-11-20",
  "figures": [
    {
      "currency": "USD",
      "cost_basis": "list_equivalent",
      "list_cost": "11.4619213",
      "rows": 12
    }
  ]
}
```

A receipt states token counts and no price. The report prices the counts at the catalog its own binary loads, and builds rows from them that carry `costroid/origin` `developer_machine` under [`tags/v0.5`](../../tags/v0.5/README.md#costroidorigin). Each entry of `figures` is the exact sum of `ListCost` over those rows in one currency, and `rows` counts them. `cost_basis` is always `list_equivalent`, because a session file does not state how the session was billed. `sessions` counts the sessions the receipt states, and `first_day` and `last_day` are the first and last UTC day of its entries.

`comment` pins the comment the figures came from: its `id`, its `created_at` as the host states it, and `sha256`, the SHA-256 of its body, byte for byte, as the host returned it, in lower-case hex. A receipt posted, edited or deleted after a report leaves that report's object as it was. The next report reads the comments again. The object names no login.

The report reads the newest receipt the pull request's author posted, and no other account's. `receipts` holds at most one entry in this version.

A receipt the report refused is one entry with the comment and a reason from a closed list, and carries no amount and no sessions. This is the entry of `receipt-edited.json`:

```json
{
  "comment": {
    "id": 2471000001,
    "created_at": "2026-11-20T16:42:07Z",
    "sha256": "09a3ca8ff98a5921fc951e52265e8de2ef3739115f1603dfc09c44171906df13"
  },
  "reason": "receipt_edited"
}
```

| `reason`               | The report read none of the receipt's sessions, because                                      |
| ---------------------- | -------------------------------------------------------------------------------------------- |
| `receipt_edited`       | The comment was edited after it was posted. A new count is a new comment                     |
| `receipt_other_branch` | The receipt names another branch than the pull request's                                     |
| `receipt_invalid`      | The comment is not a valid receipt under `receipt/v0.1`                                      |
| `receipts_off`         | `costroid.yml` on the base branch turns receipts off, so the report did not read the receipt |

`rows`, `figures`, `cap`, `lifetime`, `estimates` and `policy` read none of a receipt's rows, and neither `rows_sha256` nor `rows_file_sha256` names one, because the report writes those rows to no file. Costroid never adds a receipt's figure to a figure, a cap, a pull request's total or a budget, never compares the two, and never adds one currency to another. Nothing checked a receipt's counts, and a receipt is never evidence that a pull request was cheap: sessions it leaves out cannot be seen.

A copy that withholds amounts states each receipt's comment, sessions, days and `left_out`, and each figure's currency, basis and rows, without `list_cost`.

### What a receipt leaves out

A receipt is of one machine and of Claude Code alone, and it never prices a web search. `left_out` counts what else of the work on the pull request it does not hold. A key is absent for none:

| Key                       | What it counts                                                                                       |
| ------------------------- | ---------------------------------------------------------------------------------------------------- |
| `sessions`                | Sessions past what one comment holds                                                                 |
| `sessions_unread`         | Sessions it could not read                                                                           |
| `sessions_in_the_run`     | Sessions that the run's own rows also hold. `figures` of the object holds them, and no receipt's     |
| `requests_without_branch` | Requests with no branch recorded                                                                     |
| `requests_without_time`   | Requests with no time recorded                                                                       |
| `requests_unnamed`        | Requests of sessions it could not name                                                               |
| `web_searches`            | Web searches of the sessions it holds. A withheld copy leaves the key out                            |
| `commits_since`           | The pull request's commits after the one it was written for                                          |
| `commit_not_listed`       | `true` when the pull request lists no such commit, as after a rebase. `commits_since` is then absent |
| `other_accounts`          | The other accounts with commits on the pull request. No session of theirs is in it                   |

They are the receipt's own words and the host's list of commits, and nothing checked the first. A copy that withholds amounts keeps each count but `web_searches`: their number times a public price is an amount. A refused receipt has no `left_out`.

## A demoted rule

A version 0.33 object holds `demoted` only when its verdict came from a ledger, as in version 0.14, and never beside a [recording's](#rows-of-a-recording) rows. The infrastructure budget and the infrastructure increase are never demoted.

`demoted` marks a rule that warns where it would fail, because reviewers approved more than one in five of the pull requests it failed. This is the result of `rule-demoted.json`:

```json
{
  "rule": "run_budget",
  "outcome": "warn",
  "reason": "over_limit",
  "limit_usd": "0.001",
  "cost_usd": "0.001619725",
  "demoted": {
    "reason": "override_rate",
    "approved": 7,
    "failing": 20,
    "until": "2026-12-21T09:00:00Z"
  }
}
```

Demotion is the one step that lowers an outcome of Costroid's, and it lowers one only from `fail` to `warn`. A demoted result's `outcome` is `warn`. Its `reason` stays the rule's own, `over_limit` or `over_baseline`, so the result still says the run is over its limit. It never carries `held_by_warn_only`: demotion already made it a warning, so the warn-only period has nothing to hold back. `demoted-in-the-warn-only-period.json` shows the two side by side.

Only a rule that holds a cost to a limit can be demoted: `run_budget`, `run_cost_threshold`, `run_increase`, `run_increase_percent`, `run_p95` and `pr_budget`. `model_allowlist`, `customer_pack` and a pack's own results never are. Each rule is demoted on its own record, so a demoted rule can stand beside one that fails, as in `demoted-beside-a-failing-rule.json`.

`failing` counts the pull requests into one base branch on which the rule failed under its present limit: the latest 20 within 90 days since the rule was last re-armed. The record is kept per base branch, whose `costroid.yml` sets the limit, so a failure on a pull request into another branch neither counts nor re-arms the rule. `approved` counts those of them on which an approval was recorded for a head commit the rule failed on. A pull request counts once, however many pushes and approvals it had, and the pull request being judged never counts. The rule is demoted when `approved` times 5 is more than `failing`, with `failing` at least 10: 3 of 10 demotes, 2 of 10 does not, and 4 of 20 does not. The schema holds that rule for each value of `failing`, and holds `approved` at most `failing`. The approvals also come from at least 2 accounts, a count the object does not state. It names no approver.

`until` is when the demotion ends, in UTC: 30 days after the verdict that first crossed the threshold. The rule is re-armed then, or sooner when its limit changes on the base branch, because the record is of that limit. After a re-arm the window starts empty. `until` is after `policy.evaluated_at`: a demotion whose end has passed is no demotion, and the rule fails as written. JSON Schema cannot compare two instants, so [`validate.mjs`](../../scripts/validate.mjs) holds this for every version from 0.14 on. `reason` is a closed list of one, `override_rate`.

A demoted rule warns, and a warning never concludes `success`. Beside a demoted result, `conclusion` and `policy.conclusion` are `neutral` or `failure`, and `conclusion` is never null, because a demoted rule reaches only a check that has concluded.

Demotion is read from a ledger's own record of failing verdicts and approvals, and from nothing else. The record counts the pull requests on which the rule failed the check, never one on which the warn-only period held the failure to a warning: nothing failed there, so there was nothing to approve. Demotion is never read from check runs, because any job of the repository can post a check run named `costroid`, and a record a branch can write must never relax a rule. So an object written without a ledger never carries `demoted`, and no rule is demoted on a report that uses no account.

## A reader of 0.32

What a reader of version 0.32 or earlier does with a version 0.33 object:

| Reader                                                       | What it does                                                                                                                                                   |
| ------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Any reader, on a report that holds nothing 0.33 adds         | Sees no 0.33 object. The report writes 0.32 or earlier, as before.                                                                                             |
| A validator of the 0.32 schema or an earlier one             | Refuses the object whole at `schema`. It never reads half of one.                                                                                              |
| An earlier Costroid adding up a pull request's total         | Refuses the unknown schema. The check run counts in `lifetime.unread`, and joins no total and no baseline. A total that leaves a report out can only read low. |
| An earlier `costroid approve`                                | Refuses the object and posts nothing. A check that concluded `failure` stays `failure`.                                                                        |
| A reader that ignores `schema` and reads the fields it knows | Every field of 0.32 keeps its meaning. It can take the total of a month read in part for the whole month's.                                                    |

## The agent's own figure

`agent_stated` is a figure the agent stated about its own run, in the agent's own unit: `{"unit": "AIC", "quantity": "7.47", "source": "gh-aw"}`. It is null when the agent stated none, and in a copy that withholds amounts.

Three agents state one, each in one unit:

| `source`   | `unit`     | What the agent states                                                                                                                                                                                                                                                                           |
| ---------- | ---------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `gh-aw`    | `AIC`      | Its AI credits: the last `ai_credits_total` of the agent job's token-usage records, added to the last of the threat detection job's. gh-aw prices its credits itself. When the threat detection job made requests and states no credits, the run's total is unknown and `agent_stated` is null. |
| `opencode` | `USD`      | Its own price for the run: the `part.cost` of each `step_finish` line it printed, added up. OpenCode prices each step from its own price list. When a step states no cost as a number, `agent_stated` is null.                                                                                  |
| `copilot`  | `nano-AIU` | The `totalNanoAiu` of its `session.shutdown` event, as it wrote it, `0` included. When the session file holds no `session.shutdown`, `agent_stated` is null.                                                                                                                                    |

Costroid never converts a stated figure, never adds it to an amount in `figures`, `cap` or `lifetime`, never compares it with one, and keeps every digit the agent wrote. OpenCode's figure is in USD and still is not Costroid's figure: a reader never adds it to an entry of `figures` in USD and never sets the two against each other.

Copilot CLI's recorded run on the user's own provider key stated `0`, and each of its requests stated an `aiCreditsStatus` of `unavailable`. Copilot's own types define that as "No AI-credit amount was reported for the observed calls. Numeric zero is not a zero-cost claim." (`dist/generated/session-events.d.ts` in `@github/copilot-sdk` 1.0.26, the release for Copilot CLI 1.0.103, read 2026-11-09).

`unit` and `source` are closed lists, and each source states one unit: `gh-aw` in `AIC`, `opencode` in `USD`, `copilot` in `nano-AIU`. `quantity` is a decimal string, never a JSON number.

## A recorded run

`recorded` names a run recorded earlier whose rows the figures are, in place of the pull request's own: `{"run_id": 42368537950, "date": "2026-11-07"}`. `run_id` is the CI run that wrote the rows, `GITHUB_RUN_ID` on GitHub Actions, and `date` the day it was recorded, as `YYYY-MM-DD`. `costroid report --recorded` writes it, and the check, the comment and the job summary then open with a line that says the figures are that run's, not the pull request's. It is null on every other report.

A recorded run spent nothing on the pull request, so a reader never adds its figures to the pull request's: `lifetime` is null beside it, and the pull request's total leaves such a report out. A copy that withholds amounts states `recorded` too, because it is no amount.

A recorded run shipped with the program is another thing. [`rows_origin`](#rows-of-a-recording) states it, and `recorded` is null beside it.

## Rows of a recording

`rows_origin` says what the rows are when they are not a run's own. It mirrors the row tag `costroid/origin` of [`tags/v0.6`](../../tags/v0.6/README.md#costroidorigin).

| `rows_origin` | The rows are                                                                                        |
| ------------- | --------------------------------------------------------------------------------------------------- |
| `null`        | A run's own, as on every report a job posts                                                         |
| `"recording"` | The rows of a recorded run shipped with the program: every row states `costroid/origin` `recording` |

`developer_machine` is never a value. Rows from a developer's machine are a receipt's, and never a result's figures.

An object states `rows_origin` only when it is `"recording"`. The field is no longer required, and admits `null` as version 0.15 did, so a reader of either reads it the same.

Beside `"recording"`, the schema holds five things:

- `state` is `reported`. `rows_origin` says what every row states, so a report that read no row, or not every row, cannot state it.
- `recorded` is null. `recorded` names a CI run whose rows a report shows in place of a pull request's own, and a recording's rows stand in for no pull request's.
- `lifetime` is null. A recording spent nothing on any pull request, so it joins no pull request's total.
- The object names no `check_run_id`, because no job posts a recording's object.
- No result in `policy.results` carries `demoted`. A rule is demoted only on a ledger's record, and no ledger judges a recording.

A reader never adds the figures of an object that states `"recording"` to a pull request's total or to a baseline, as for an object with `recorded`: they are the figures of a run that spent nothing for the person who reads them. A reader that words the verdict says that the figures are a recorded run's.

## Changes from 0.32

- `month` at the top holds what the month's runs on pull requests cost, up to one check run. The next report starts from it.
- A `monthly_budget` result states the month's total in `cost_usd`, and says with `in_part` that the total leaves something out.
- `policy.results` can give two more reasons under `monthly_budget`: `month_in_part` and `no_month`.
- A version 0.33 object holds one of these, and what version 0.32 added only when the report states it. Any other report writes 0.32 or earlier.
- No field of 0.32 changes its meaning.
