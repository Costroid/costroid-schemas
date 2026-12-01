# Per-PR tag convention, version 0.6

These tags join a FOCUS row to the pull request that caused it. They sit in the FOCUS `Tags` column. The schema is [`tags.schema.json`](tags.schema.json).

Version 0.6 is [version 0.5](../v0.5/README.md) plus one value of `costroid/origin`, `recording`: a row of a run that was recorded and is shipped with the program. Version 0.5 held every row that carries the tag to the tags of a row from a developer's machine, so a recorded run's rows, which are measured rows of a run, had no mark that a sender refuses. [Changes from 0.5](#changes-from-05) lists what changed.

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
| `costroid/repo_visibility`   | never                           | Closed, below                                                                                         |
| `costroid/origin`            | never                           | Closed, below                                                                                         |

`costroid/cost_source` is open, because the ledger does not know what kind of cost a row carries. This version defines `agent_stream` (the wrapper read the agent's own result stream), `agent_session_file` (the wrapper read the session or rollout file the agent wrote), `otlp` (the OTLP endpoint) and `provider_report` (the provider's usage or cost report). An adapter names itself.

## Closed vocabularies

### `costroid/cost_basis`

| Value             | Label           | The figure is                                                                                                                         |
| ----------------- | --------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| `measured`        | Measured        | Agent-reported tokens times the pinned catalog at list                                                                                |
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

## Tags a caller names

No writer of rows sets these three tags on its own. The caller names each one for a run, and the run writes it on every row. `costroid run` and `costroid ingest-run` take them as `--tag work_item=ENG-142`, `--tag arm=b` and `--tag team=platform`.

| Key                  | Value                                                                                                         |
| -------------------- | ------------------------------------------------------------------------------------------------------------- |
| `costroid/work_item` | An issue key: an upper-case project key, a hyphen and a number from 1, as in `ENG-142`. At most 64 characters |
| `costroid/arm`       | The arm of an experiment the run belongs to, as in `control` or `b`                                           |
| `costroid/team`      | The team the run is counted to                                                                                |

`costroid/work_item` matches `^[A-Z][A-Z0-9_]*-[1-9][0-9]*$`. That is the one form it takes. An issue numbered without a project key has no `costroid/work_item`.

`costroid/arm` and `costroid/team` take 1 to 128 characters from the allowlist every string from a pull request passes: letters, digits and `.`, `_`, `:`, `/`, `+` and `-`, opening with a letter or a digit. A value that opens with `sk-`, as provider keys do, is rejected, so a key pasted in place of a label never reaches a row.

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

`costroid/cost_source`, `costroid/cost_basis`, the two grades, `costroid/run_identity` and `costroid/assumed_ttl` have no OpenTelemetry attribute. They are facts about the ledger, not about the request. The token attributes in the `gen_ai` registry at the commit above state a cache write as one count, `gen_ai.usage.cache_write.input_tokens`, with no lifetime.

The three tags a caller names have no attribute in this mapping.

This version maps `costroid/repo_visibility` and `costroid/origin` to no attribute.

## Changes from 0.5

- `costroid/origin` takes a second value, `recording`: a row of a run that was recorded and is shipped with the program. A reader that judges or previews may read a recording as a run's rows, and says that the rows are recorded. No sender sends one and no ledger takes one.
- The values 0.5 fixed on every row that carries `costroid/origin` are fixed on a `developer_machine` row alone: `agent_session_file`, `list_equivalent`, `unattributed`, `unverified`, `none`, a session and no CI run. The schema's condition reads the tag's value, where the condition of 0.5 read the key.
- A `recording` row names its agent and its model. The schema fixes no other tag of it.
- Version 0.5 said that a row carrying the tag is never a run's row. That holds for a `developer_machine` row. A `recording` row is a run's row, of a run that is not the holder's own.
- No other key changes its meaning. A row that does not state `recording` is valid in 0.6 exactly when it is valid in 0.5, and reads the same.

## A reader of 0.5

What a reader of version 0.5 does with a row of version 0.6:

| Reader                                                           | What it does                                                                                                                                                                                                                 |
| ---------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| A validator of the 0.5 schema, on a `recording` row              | Refuses it: `recording` is outside the one value 0.5 lists, and a measured row also breaks the values 0.5 fixes beside the key. It never reads such a row as a run's                                                         |
| A validator of the 0.5 schema, on any other row                  | Accepts it as before                                                                                                                                                                                                         |
| A validator of [row version 0.6](../../focus-row/v0.6/README.md) | Refuses a `recording` row at its `Tags`, because that row version names tag set 0.5                                                                                                                                          |
| A reader that reads the key and not its value                    | Takes a `recording` row for a row from a developer's machine, as the text of 0.5 tells it to. It leaves the row out of every run's figure, or refuses the file. It does not say that the row is recorded                     |
| A sender or a ledger that refuses the key                        | Refuses a `recording` row as it refuses a row from a developer's machine. Integration contract version 0.7 fails the batch `ROW_ORIGIN_REFUSED`, and its sentence names a row from a developer's machine, whatever the value |
