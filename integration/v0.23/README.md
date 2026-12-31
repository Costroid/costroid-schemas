# Integration contract, version 0.23

How Costroid and Costroid Platform identify a tenant, authenticate, move FOCUS rows, merge facts, closures, reverts, reconciliation results and attested gateway keys, match savings opportunities to the resources a pull request changes, state an estimate that priced nothing, take a provider's bill and what it costs since, take what a tenant counted each day, and report quotas. The contract is [`openapi.json`](openapi.json), OpenAPI 3.1. Both products implement it, and there is no second contract.

Version 0.23 is [version 0.22](../v0.22/README.md) with one change: [the costs so far](#the-costs-so-far) say what everything cost at Anthropic since the last bill, by Anthropic's own count and at its list price. [Changes from 0.22](#changes-from-022) lists the change and its reason.

All names and figures in `examples/` are synthetic.

## The runs of one key

Three runs take part in one gateway key, and this contract names each one the same way throughout.

- **The run a key is for**: the pull request's own run, whose agent spends on the key. Its run id and attempt name it in the audience and the body of both credential writes, and its rows carry the key in `SubAccountId`.
- **The attesting run**: a protected run that `workflow_run` starts when the run a key is for is requested, on its first attempt, or in progress, on a later one. GitHub sends no `requested` for a re-run: a recorded GitHub Actions run, 45377542436 (2026-11-24), was started by a second attempt's `in_progress`, and no `requested` came. It mints the key, and its token signs the attestation. The attesting run is its repository and run id: a job of it run again is a later attempt of the same attesting run.
- **The closing run**: a protected run that `workflow_run` starts when the run a key is for has completed. It reads the gateway's settled figure, and its token signs the spend.

The attesting run and the closing run are two runs, each with a run id of its own.

## Versions

The version is in the path: `/api/integration/v0.23`. A published version never changes in place. A later version is a new directory here and a new path there.

The rows of this version are [`focus-row/v0.14`](../../focus-row/v0.14/README.md) with the tag set [`tags/v0.9`](../../tags/v0.9/README.md). They declare FOCUS 1.5, and `Costroid-Focus-Version` states `1.5`. The rows of versions 0.13 to 0.15 were `focus-row/v0.13` with `tags/v0.8`, those of version 0.12 were `focus-row/v0.12` with the same tag set, those of versions 0.10 and 0.11 were `focus-row/v0.11` with `tags/v0.7`, those of versions 0.8 and 0.9 were `focus-row/v0.8` with `tags/v0.6`, all on FOCUS 1.5 too, and the rows of version 0.7 were `focus-row/v0.6`, on FOCUS 1.4. No integration version names `focus-row/v0.7`, `focus-row/v0.9` or `focus-row/v0.10`. A sender never sends them by a version before 0.13, and a ledger that does not know FOCUS 1.5 refuses them whole, under [Failed batches](#failed-batches).

### A path the platform does not mount

A platform gives one answer for a path it does not mount: 404, with the body `{"error":{"code":"NOT_FOUND","message":"No such route."}}`, [`examples/Error.not-mounted.json`](examples/Error.not-mounted.json). It answers so on every path under `/api/integration/` whose version it does not speak, and on every path under that root while its integration paths are shut, for every method, with or without a token. Inside a version it speaks, with its paths open, a route that version does not define answers as that version says.

A sender that meets this answer warns and goes on, and never fails a check on it. A platform that does not speak this version and a platform whose paths are shut answer alike, and nothing in the sender's work is wrong.

### Between the two sides

A sender asks `GET /identity` and sends by the newest version both sides speak.

| Sender | Platform | What happens |
| ------ | -------- | ------------ |
| 0.23 | 0.22 | `GET /identity` of version 0.23 answers 404 `NOT_FOUND`, so the sender goes by version 0.22. That version takes no costs so far, so the sender says that none went. Its bill goes as before |
| 0.23 | 0.21 or earlier | The same, and what version 0.22 says of that version |
| 0.22 or earlier | 0.23 | Everything is read as that version says |
| 0.23 | 0.23 | Every rule below applies |

A ledger that compares the rows with a provider's bill reads the searches on both sides before it takes a batch of version 0.16 or later. One that sets the bill's searches aside, because no row held them, would find the runs dearer than the bill.

A sender may send by different versions on different paths. A sender that sends its rows by version 0.7 can send its closures, reverts and sweeps by this version. A statement is read by the version of the path it came on.

### Statements stored under an earlier version

A ledger records the version each statement came under, and never infers it from the statement's shape. A reconciliation row or an attestation a ledger stored under an earlier version reads on this version's path as that version defined it. A version 0.7 reconciliation row has no `compared_at`, and on this version's path it answers with `compared_at` null. An attestation stored under version 0.7 counts for its attesting run in any attempt, under [The attestation](#the-attestation). A ledger that speaks several versions answers a stored statement on each version's path in that version's shape. A merge fact stored with `opportunities` answers without them on the path of version 0.10 or earlier, and a merge document sent on such a path is compared with the held one by the four keys that version has. A fact stored as `token_verified` under a GitLab job's run token answers so on every version's path. A fact stored as `instance_verified` answers as `unverified`, with `ref` null, on the path of version 0.14 or earlier, which has no such grade.

## Identity

Costroid Platform owns identity. An organization is one tenant, shared by both products. Its region is fixed at sign-up. A platform that the tenant runs on its own server has no region, and its `GET /identity` leaves `region` out: [`examples/Identity.own-server.json`](examples/Identity.own-server.json). On the path of an older version, which demands two letters, it answers `zz`, a code that ISO 3166 leaves to its users.

`GET /identity` answers the tenant, the account that issued the token, the token and the installations bound to the tenant, active and ended. An account appears by id and role, and no address leaves through this contract.

A person's sign-in is not part of this version. It stays on the platform's own pages.

Neither product implements the binding rules below yet. They are fixed here first, so both sides build one thing.

### Installation ids

An installation ties one SCM owner to a tenant. Its id is a kind, a colon and the SCM's own number, or for a GitLab server the tenant runs, the server's host. A comment link carries it.

| Id                                   | Who binds it                                            | What follows the colon    | Proof                                                                                         |
| ------------------------------------ | ------------------------------------------------------- | ------------------------- | --------------------------------------------------------------------------------------------- |
| `github:58120394`                    | An account with the GitHub App installed                | The App installation's id | App attestation                                                                               |
| `github-owner:7204411`               | A GitHub account whose repositories run only the Action | `repository_owner_id`     | CI proof                                                                                      |
| `gitlab-namespace:4410287`           | A GitLab.com namespace                                  | `namespace_id`            | CI proof                                                                                      |
| `gitlab-instance:gitlab.example.com` | A tenant that runs its own GitLab server                | The server's host         | None. An administrator states it, under [A GitLab the tenant runs](#a-gitlab-the-tenant-runs) |

A repository that runs only the Action has no App installation id, so its tenant binds the owner.

Only numbers bind by proof. GitHub states that its ids "do not change between renames of entities" ([OpenID Connect reference](https://docs.github.com/en/actions/reference/security/oidc), retrieved 2026-11-01). A name can be given up and taken by a stranger, so `repository_owner`, `repository`, `actor`, `namespace_path` and `project_path` prove nothing. `sub` proves nothing either: on GitHub its format depends on when the repository was created (same page).

GitLab's `namespace_id` is the "Namespace ID of the project running the job" ([ID token reference](https://docs.gitlab.com/ci/secrets/id_token_authentication/), retrieved 2026-11-01). A tenant binds each namespace its projects run in.

Azure DevOps has no id in this version, because no proof exists for one.

One owner belongs to one tenant at a time, across every kind of id a proof binds. A tenant may hold both kinds for one GitHub owner, because the App and the Action can run side by side.

#### A GitLab the tenant runs

A number of a GitLab server names something on that server alone, and its administrator can give a project any path. No claim it signs can prove a tenant's right to an owner. So the whole server is one installation, `gitlab-instance:` and its host, and it is stated, not proven: an administrator of the organization states it on the platform's own page, and ends it there.

The host is the server's `CI_SERVER_HOST` in lower case, with no port and no path. The platform refuses the host of a service that is not one tenant's own, such as `github.com` and `gitlab.com`.

`GET /identity` lists such an installation as [`examples/Installation.stated.json`](examples/Installation.stated.json) does. `proof_kind` is `stated`, `owner_id` is the host, and `proven_at` is the instant it was stated. `PUT` and `DELETE /installations/{installation_id}` answer 403 `INSTALLATION_STATED` for every such id, held or not. The kind alone decides it once the scope passes, and no proof is read. So a CI job of such a server needs no `installations:write`.

Two tenants can state one host, and neither displaces the other. Each statement opens only its own tenant to its own rows, and it takes nothing from anyone. The table under [Who holds an owner](#who-holds-an-owner) has no part in it.

Every path that takes `Costroid-Installation-Id` takes the id. The only path that reads a run token from the server is `PUT /merges/{merge_id}`, under [From a GitLab the tenant runs](#from-a-gitlab-the-tenant-runs). For it the tenant states two more things on the same page: the issuer its server puts in `iss`, and the server's public signing keys. The platform never calls the address, so a server behind a firewall works as any other.

### Proofs

`PUT /installations/{installation_id}` carries one proof, a compact JWS signed with RS256. Its claims must name the tenant behind the bearer and the installation in the path.

A proof is a signed statement. It opens nothing at the SCM. No SCM credential, user token or App private key crosses this contract. The platform never stores or logs a proof. It keeps the owner's id, the repository or project id for its audit log, the kind of proof and the issue time, and it drops every other claim.

The audience is the tenant: `https://app.costroid.com/tenants/<tenant_id>`, one string. Nothing else in either product uses this audience, so a token minted to send rows fails here.

#### CI proof

A job asks its CI system for an ID token with that audience: `core.getIDToken(audience)` under `id-token: write` on GitHub, [`id_tokens`](https://docs.gitlab.com/ci/yaml/#id_tokens) with `aud` on GitLab (retrieved 2026-11-01). The CI system signs it, and the platform verifies it against the issuer's published keys.

| Requirement | GitHub Actions                                                      | GitLab.com                                                                    |
| ----------- | ------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| `iss`       | `https://token.actions.githubusercontent.com`                       | `https://gitlab.com`                                                          |
| Owner       | `repository_owner_id`                                               | `namespace_id`                                                                |
| Repository  | `repository_id`                                                     | `project_id`                                                                  |
| Run         | `event_name` is `schedule`, or `push` with `ref_protected` `"true"` | `ref_protected` is `"true"`, `pipeline_source` is `push`, `web` or `schedule` |

The run requirement exists because a job chooses its own audience, and a file a job can write proves nothing. The tenant must come from a file that passed the owner's branch rules.

On GitHub, "Scheduled workflows will only run on the default branch" ([events reference](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows), retrieved 2026-11-01). A `push` can be to any branch, so it counts only with `ref_protected` `"true"`. An absent or `"false"` value answers `INSTALLATION_PROOF_UNPROTECTED_RUN`.

GitHub's [OpenID configuration](https://token.actions.githubusercontent.com/.well-known/openid-configuration) lists `ref_protected` in `claims_supported` (retrieved 2026-11-01). The claim reference does not describe it. Real tokens carry it as a string. A recorded GitHub Actions run 44907953360 (2026-11-21), a push to a branch that is not protected, printed the string `"false"`. Recorded runs 45109326900 and 45109345722 (2026-11-23), on a default branch a ruleset protects, printed the string `"true"`.

Every other event is refused, whatever its `ref_protected`. A `workflow_dispatch` can name any branch. A `pull_request_target` run sits on the default branch, but a pull request starts it. A `pull_request` is refused the same way, from a fork or not.

On GitLab, `ref_protected` is a claim. In a merge request pipeline `namespace_id` names the source project's namespace, so a fork proves only itself.

#### App attestation

A GitHub webhook is signed with HMAC-SHA256 under a shared secret ([Validating webhook deliveries](https://docs.github.com/en/webhooks/using-webhooks/validating-webhook-deliveries), retrieved 2026-11-01), so only a holder of that secret can check it. The platform has no such secret and needs none. Costroid's hosted service checks the webhook and signs a short statement with an RS256 key held in a KMS. The platform holds only the public keys, which rotate with an overlap.

A webhook names no tenant, and GitHub warns that the setup URL's `installation_id` can be spoofed ([About the setup URL](https://docs.github.com/en/apps/creating-github-apps/registering-a-github-app/about-the-setup-url), retrieved 2026-11-01). So the service signs only when all of these hold:

1. A signed delivery no older than 600 seconds, either `installation` with action `created` or `unsuspend`, or `installation_repositories`, names the installation. These are acts of installing or configuring it ([webhook events](https://docs.github.com/en/webhooks/webhook-events-and-payloads), retrieved 2026-11-01).
2. A person completes GitHub's user authorization on the service, and that user's id equals the delivery's `sender.id`. A delivery from the `ghost` account signs nothing.
3. The audience comes from `GET /identity` under the token of the tenant that person acts for.

The user token stays on the service and ends with the check.

#### The window

A proof is accepted for at most 600 seconds after `iat`, never past `exp`, with 60 seconds of clock skew either way. GitHub's example token lives 300 seconds ([OpenID Connect concepts](https://docs.github.com/en/actions/concepts/security/openid-connect), retrieved 2026-11-01). A GitLab token lives as long as the job's timeout, and the example in its ID token reference lives 3,600 seconds, so `exp` alone is not enough.

A proof issued before an installation's last change is expired. A proof from before an uninstall cannot restore it.

#### Self-hosted Costroid

A self-hosted Costroid shares no key with Costroid's hosted service, and it needs none. A CI proof is signed by the SCM, so it verifies the same from any sender. A self-hosted Costroid on github.com or GitLab.com binds `github-owner` or `gitlab-namespace`.

`github:` ids are hosted only. A self-hosted service's own App attestation answers `INSTALLATION_PROOF_ISSUER_UNTRUSTED`, because a service any tenant can run can say anything. A proof from GitHub Enterprise Server or self-managed GitLab answers the same: their ids are not unique across instances, and an issuer a tenant could name would prove that tenant's own claims. A self-managed GitLab is stated instead, under [A GitLab the tenant runs](#a-gitlab-the-tenant-runs).

### Who holds an owner

The first valid proof binds. After that, one table decides. A binding by CI proof is current for 7 days after `proven_at`. A job renews it by sending a newer proof, and a daily schedule is enough. A stale binding keeps working: staleness only stops it defending the owner. A binding by App attestation does not go stale. It ends.

| The owner is held by                                   | The proof                 | Answer                                                         |
| ------------------------------------------------------ | ------------------------- | -------------------------------------------------------------- |
| This tenant, under this id                             | Any                       | 200. A valid newer proof moves `proven_at`, nothing else moves |
| This tenant, under the other kind of id                | Valid                     | 200, bound                                                     |
| Nobody, or a binding that ended                        | Valid, newer than the end | 200, bound                                                     |
| Another tenant, CI proof, current                      | CI proof                  | 409 `INSTALLATION_BOUND_ELSEWHERE`                             |
| Another tenant, CI proof, stale                        | CI proof                  | 200, the holder is displaced                                   |
| Another tenant, CI proof, any age                      | App attestation           | 200, the holder is displaced                                   |
| Another tenant, App attestation                        | CI proof                  | 409 `INSTALLATION_BOUND_ELSEWHERE`                             |
| Another tenant, App attestation, the same installation | App attestation           | 409 `INSTALLATION_BOUND_ELSEWHERE`                             |
| Another tenant, App attestation, another installation  | App attestation, newer    | 200, the holder is displaced                                   |

An App outranks a CI proof because installing it is an act of an owner or repository administrator ([Installing a third-party App](https://docs.github.com/en/apps/using-github-apps/installing-a-github-app-from-a-third-party), retrieved 2026-11-01), while a CI proof shows only that a scheduled or protected run happened.

The real owner always has a way through. On GitHub, installing the App beats a CI binding at once, and an uninstall followed by a reinstall clears an App binding held by anyone. On GitLab, the owner removes the access that produced the rival proof, and that binding stops being renewed and goes stale in 7 days.

A displacement ends every binding the holder has for that owner. The displaced tenant keeps its rows. It sees `displaced` in `GET /identity`, and its next export under that id answers `INSTALLATION_NOT_BOUND`.

### Uninstalls and transfers

An uninstall or a suspension ends the binding. The hosted service reads GitHub's signed `installation` delivery and calls `DELETE /installations/{installation_id}` with the tenant's token. The binding becomes `revoked`, exports under it answer `INSTALLATION_NOT_BOUND`, and the tenant keeps its rows. A `github-owner` binding of the same tenant is untouched. If the delivery never arrives, the binding stays listed and a new installation displaces it.

A reinstall needs a new attestation, whatever id GitHub gives it, and a proof from before the uninstall is refused.

A repository transfer changes `repository_owner_id`. A project transfer changes `namespace_id`. The new owner is a new binding, for whichever tenant proves it. The old binding stays with its tenant.

A sale of an organization changes no id. The holder stays until a rule above moves it, and on GitHub a reinstall does.

A binding never moves rows between tenants. It decides which tenant may send rows under an id from now on. Rows already stored stay where they are, under the id they carry. A tenant that gives up an owner to another tenant keeps its history, and the other tenant starts empty.

### What a binding proves

A binding by proof proves one thing. At `proven_at`, a trusted issuer signed that an installer of the App, or a scheduled or protected run under this owner, named this tenant.

It does not prove:

- That the prover administers the whole owner today. A CI proof shows a run, and a repository administrator can install the App.
- That the tenant owns every repository under the owner.
- That any row is true. A row's grades carry that claim, and an exported row is judged on its own.
- Who a person is. Binding carries no person's identity across this contract.
- Anything at the SCM. A binding grants no access to it.

A `gitlab-instance:` installation proves nothing. It records what an administrator of the tenant stated.

A comment link's installation id is a label for measurement. It is never a proof.

### Refusals

Every refusal is typed, and `openapi.json` carries an example of each. The platform checks the proof before it reads who holds the owner, so a refusal tells a caller with no valid proof nothing about the holder.

| Code                                   | Status | Meaning                                                                                           |
| -------------------------------------- | ------ | ------------------------------------------------------------------------------------------------- |
| `INSTALLATION_PROOF_MISSING`           | 400    | The body holds no proof, or no compact JWS                                                        |
| `INSTALLATION_STATED`                  | 403    | The id is a `gitlab-instance:`, which an administrator states and ends on the platform's own page |
| `INSTALLATION_PROOF_ISSUER_UNTRUSTED`  | 403    | The issuer is not GitHub Actions, GitLab.com or Costroid's hosted service                         |
| `INSTALLATION_PROOF_SIGNATURE_INVALID` | 403    | Not RS256, an unknown key id, or a failed signature                                               |
| `INSTALLATION_PROOF_AUDIENCE_MISMATCH` | 403    | The audience is not this tenant's                                                                 |
| `INSTALLATION_PROOF_EXPIRED`           | 403    | Outside the window, or issued before the installation's last change                               |
| `INSTALLATION_PROOF_CLAIMS_INVALID`    | 403    | A stable id is absent or is not a number                                                          |
| `INSTALLATION_PROOF_UNPROTECTED_RUN`   | 403    | The run could start without the owner's branch rules                                              |
| `INSTALLATION_PROOF_SUBJECT_MISMATCH`  | 403    | The proof names another installation than the path                                                |
| `INSTALLATION_BOUND_ELSEWHERE`         | 409    | The proof is valid, and another tenant holds the owner under a rule the proof does not beat       |
| `INSTALLATION_PROOF_KEYS_UNAVAILABLE`  | 503    | The issuer's keys cannot be read. Retry the same proof inside its window                          |

`examples/BindingCase.*.json` and `examples/rejected/BindingCase.*.json` are test vectors for these rules. Each states what one request sees and what it must answer, and `scripts/validate.mjs` runs them. An implementation runs the same files.

### Threats

| Threat       | What the attacker does                                                            | The rule that answers it                                                                                                                                                                                                                                                                                                                                         |
| ------------ | --------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Squat        | A stranger names `github:58120394` first                                          | No binding without a proof, and only the SCM or the hosted service signs one. The stranger gets `INSTALLATION_PROOF_MISSING` or `INSTALLATION_PROOF_SUBJECT_MISMATCH`, and no binding exists to block anyone                                                                                                                                                     |
| Inside squat | A writer on one repository, with a tenant of their own, binds the owner           | GitHub needs a schedule from the default branch or a push to a protected ref, GitLab a protected ref. If the writer can still get there, for example under a ruleset that matches every branch, the App displaces them at once. On GitLab the owner removes the access and the binding goes stale in 7 days                                                      |
| Replay       | A captured proof is sent again                                                    | The audience fixes the tenant, the path must match the proof, and the window is 600 seconds. A replay by the tenant it names changes nothing. A proof older than the installation's last change is refused                                                                                                                                                       |
| Stolen proof | A proof leaks from a job log or a request                                         | It names one tenant, so it is useless without that tenant's bearer with `installations:write`. With both, it can only bind the owner to the tenant it already names. It opens nothing at the SCM                                                                                                                                                                 |
| Uninstall    | The App is removed, and an old binding or proof lingers                           | The binding ends `revoked` on the signed delivery, and the tenant keeps its rows. Exports under it answer `INSTALLATION_NOT_BOUND`. If the delivery is lost, a new installation displaces it. An older proof is `INSTALLATION_PROOF_EXPIRED`                                                                                                                     |
| Transfer     | A repository, a project or an organization changes hands                          | A new owner id is a new binding. A sale keeps the id, and a reinstall clears the old holder. Rows never move                                                                                                                                                                                                                                                     |
| Forged rows  | A workflow that can read the integration token sends rows for a run it never made | A `token_verified` row must name the run and the repository of the run token beside it, and under a `pull_request` run token its pull request, or the batch fails. A row without a run token stays `unverified`. No row an agent's job wrote is budget evidence, under [What a row proves](#what-a-row-proves), and no row reads `exact` without an attested key |

The remaining risks are stated. An owner whose default branch takes unreviewed pushes gives every writer a CI proof. `ref_protected` does not mean the default branch: a ruleset that matches every branch makes any writer's push protected, so the App still outranks that proof and displaces its holder. A private repository on a plan with no branch protection still needs `schedule` or the App. A repository administrator can install the App and hold the owner until an organization owner reinstalls it. A person who approves a change to a workflow file can be misled into naming a stranger's tenant. A holder of the integration token can restate a batch of `unverified` rows it did not send. A merge fact's `pull_request` and `merged_at` are the sender's reading of the host, and a `token_verified` grade does not prove them, under [What the run token proves](#what-the-run-token-proves). A protected branch that is not the default branch also grades a merge fact `token_verified`, so the fact carries its branch, under [What the grade costs](#what-the-grade-costs). A reconciliation result is the sending tenant's statement about its own key, and the platform reads no provider report to check it, under [What it proves, and the scope](#what-it-proves-and-the-scope). An attestation's own threats are under [Threats to an attestation](#threats-to-an-attestation), and what no rule here proves is under [What stays impossible](#what-stays-impossible). Whoever administers a tenant's own GitLab can sign any claim with its key, so an `instance_verified` fact is worth what the tenant's control of that server is worth, under [What the run token proves](#what-the-run-token-proves).

## Tokens

Every request carries an integration token as a bearer: `costroid_it_` followed by 43 URL-safe characters. A tenant administrator issues one on the platform, which shows the secret once and stores only its SHA-256.

A token belongs to one tenant, carries one or more scopes and expires.

| Scope                   | Allows                                                            |
| ----------------------- | ----------------------------------------------------------------- |
| `identity:read`         | `GET /identity`                                                   |
| `installations:write`   | `PUT` and `DELETE /installations/{installation_id}`               |
| `rows:write`            | `PUT` and `GET /exports/{batch_id}` and `/estimates/{estimate_id}` |
| `merges:write`          | `PUT` and `GET /merges/{merge_id}`, and every path of `/closures`, `/reverts` and `/sweeps` |
| `credentials:write`     | `PUT /credentials/{key_id}` and `PUT /credentials/{key_id}/spend` |
| `reconciliations:write` | `PUT` and `GET /reconciliations`                                  |
| `opportunities:read`    | `POST /opportunity-matches`                                       |
| `usage:read`            | `POST /usage-readings`                                            |
| `bills:write`           | `PUT` and `GET /bills/{source}/{month}` and `PUT /bill-runs/{source}` |
| `unit_counts:write`     | `PUT /unit-counts/{metric}/{day}`                                 |
| `quotas:read`           | `GET /quotas`                                                     |

A token minted before version 0.11 holds no `opportunities:read`, one minted before version 0.13 holds no `usage:read`, one minted before version 0.20 holds no `bills:write`, one minted before version 0.21 holds no `unit_counts:write`, and nothing adds a scope to a token that exists: an administrator issues a new one.

`usage:read` stands apart from the other scopes. It reads the bill, so a token holds it alone or not at all, no page that issues tokens selects it by itself, and no pull request's job is given a token that holds it, under [Who reads usage](#who-reads-usage). `bills:write` stands apart in the same way, because the run that holds it holds a provider's administrator key too, under [Who sends a bill](#who-sends-a-bill). `unit_counts:write` does too, because a count changes what a product seems to cost, under [Who sends counts](#who-sends-counts).

`/tokens/current` reads and revokes the token in use, and `POST /tokens/current/rotate` replaces it. The old token works until `previous_token_expires_at`, so a client can switch without a gap.

An absent, unknown, expired or revoked token answers one `AUTH_TOKEN_INVALID`. The answer does not say which.

This token authenticates one product to the other. It says which tenant sends, never which run. A CI proof is a separate token with a separate audience, under Identity, and so is the run token below.

## The run token

A CI job that sends rows also sends its own ID token in `Costroid-Run-Token`. The integration token says which tenant the rows are for. The run token says which run sent them, and on a `pull_request` run which pull request. A job on GitLab.com sends one with a merge fact, a closure, a revert and a sweep alone, under [From GitLab.com](#from-gitlabcom) and [A closure, a revert and a sweep from GitLab.com](#a-closure-a-revert-and-a-sweep-from-gitlabcom), and the rest of this section is about GitHub Actions.

The job asks GitHub Actions for an ID token with the audience `https://app.costroid.com/tenants/<tenant_id>/rows`, under `id-token: write` ([OpenID Connect reference](https://docs.github.com/en/actions/reference/security/oidc), retrieved 2026-11-01). The audience ends in `/rows`, so a run token never passes as a CI proof, and a CI proof never passes as a run token.

The platform verifies the token as it verifies a CI proof: RS256 against GitHub's published keys, the issuer `https://token.actions.githubusercontent.com`, this tenant's rows audience, and the same window of 600 seconds after `iat`, never past `exp`, with 60 seconds of clock skew. It reads five claims, all strings: `repository`, `repository_id`, `repository_owner_id`, `run_id` and `run_attempt`. It never stores or logs the token.

Each path reads more claims, and each claim a path reads is a string. A claim of another type fails verification, `RUN_TOKEN_INVALID`. The credential paths are the exception for the three claims that make a run protected: any value but their own, of any type, answers `CREDENTIAL_RUN_UNPROTECTED`, under [The order of checks](#the-order-of-checks).

| Path                                      | Claims read beyond the five                                                     | Under                                                         |
| ----------------------------------------- | ------------------------------------------------------------------------------- | ------------------------------------------------------------- |
| `PUT /exports/{batch_id}`                 | `event_name` and `ref`, both required                                           | [The pull request](#the-pull-request)                         |
| `PUT /estimates/{estimate_id}`            | `event_name` and `ref`, both required                                           | [The estimate that priced nothing](#the-estimate-that-priced-nothing) |
| `PUT /merges/{merge_id}`                  | `sha`, `ref`, `ref_type` and `ref_protected`                                    | [The merge fact](#who-sends-it-and-what-the-run-token-proves) |
| `PUT /credentials/{key_id}` and its spend | `event_name`, `ref` and `ref_protected`, all required, under their own audience | [The order of checks](#the-order-of-checks)                   |
| `PUT /reconciliations`                    | None                                                                            | [The reconciliation result](#what-it-proves-and-the-scope)    |

Recorded GitHub Actions runs 45108986156, 45109004242 and 45109345722 (2026-11-23) printed each of these claims as a string.

| Check                                                                                                                                   | Answer                                         |
| --------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------- |
| The header is present and fails verification                                                                                            | 403 `RUN_TOKEN_INVALID`, nothing stored        |
| `repository_owner_id` is not the owner of the installation in `Costroid-Installation-Id`                                                | 403 `RUN_TOKEN_OWNER_MISMATCH`, nothing stored |
| A `token_verified` row names a `costroid/workflow_run_id` other than `run_id`                                                           | The batch fails `ROW_IDENTITY_MISMATCH`        |
| A `token_verified` row names a `costroid/repo` other than `github.com/` and `repository`, lower-cased under [Letter case](#letter-case) | The batch fails `ROW_IDENTITY_MISMATCH`        |
| The token names pull request `n`, and a `token_verified` row names a `costroid/pr` other than `n`                                       | The batch fails `ROW_IDENTITY_MISMATCH`        |
| The token names no pull request                                                                                                         | Each row's `costroid/pr` is stored as sent     |
| A batch without the header holds a `token_verified` row                                                                                 | The batch fails `RUN_TOKEN_MISSING`            |
| A batch without the header holds only `unverified` rows                                                                                 | Ingests. Its rows stay `unverified`            |

The owner of a `github-owner:` installation is its number. The owner of a `github:` installation is the account the App is installed on, the `owner_id` its binding stored. The two synchronous checks run before the body is stored. The row checks run on ingest, so their codes arrive in `GET /exports/{batch_id}`, and a batch that fails them stores no row.

`PUT /merges/{merge_id}` takes a run token from GitLab, GitLab.com or a tenant's own. `PUT` and `DELETE /closures/{closure_id}` and `/reverts/{revert_id}` and `PUT /sweeps/{sweep_id}` take one from GitLab.com, and under a `gitlab-instance:` installation answer every run token `RUN_TOKEN_OWNER_MISMATCH`. Every other path refuses one of either: `RUN_TOKEN_OWNER_MISMATCH` under a `gitlab-namespace:` or a `gitlab-instance:` installation, whose kind alone decides it there, and `RUN_TOKEN_INVALID` under any other. So a GitLab job sends its rows without the header, and they stay `unverified`. GitLab's token names no merge request, so it could prove the pipeline of a row and not the merge request the row is filed under.

### The pull request

A token names pull request `n` only when its `event_name` is `pull_request` and its `ref` is `refs/pull/<n>/merge`. [`examples/ExportRunTokenClaims.json`](examples/ExportRunTokenClaims.json) names pull request 1423. Under such a token, a `token_verified` row whose `costroid/pr` is not `n` fails its batch `ROW_IDENTITY_MISMATCH`, with the sentence `"2 token_verified row(s) name another pull request than the run token."`, [`examples/ExportBatch.failed-row-pull-request-mismatch.json`](examples/ExportBatch.failed-row-pull-request-mismatch.json). A batch whose rows also name another run or repository gets the same sentence, because it is the one a reader can act on without this contract open. A batch that also holds a row stating `costroid/origin` fails `ROW_ORIGIN_REFUSED` instead, under [Failed batches](#failed-batches).

Under any other token the batch is not refused for its pull request. Each row's `costroid/pr` is stored as the sender's statement, and no such row reads `exact`. [`examples/ExportRunTokenClaims.pull-request-target.json`](examples/ExportRunTokenClaims.pull-request-target.json) is such a token.

| Event                                                                                          | The token's `ref`            | Where it was read                                                                                           | The pull request |
| ---------------------------------------------------------------------------------------------- | ---------------------------- | ----------------------------------------------------------------------------------------------------------- | ---------------- |
| `pull_request`                                                                                 | `refs/pull/<n>/merge`        | A recorded GitHub Actions run 45108986156 (2026-11-23), and the events page                                 | From the token   |
| `pull_request`, closed and merged                                                              | The base branch              | The events page, which gives a merged close the base branch's ref. No token read                            | Stated           |
| `pull_request_review`, `pull_request_review_comment`                                           | `refs/pull/<n>/merge`        | The events page. No token read                                                                              | Stated           |
| `pull_request_target`                                                                          | The default branch           | The events page: it runs "in the context of the default branch of the base repository"                      | Stated           |
| `merge_group`                                                                                  | The merge group's ref        | The events page, which gives no form. No token read                                                         | Stated           |
| `push`                                                                                         | The pushed branch            | A recorded run 44894920019 (2026-11-21)                                                                     | Stated           |
| `workflow_dispatch`                                                                            | The branch or tag dispatched | A recorded run 45109326900 (2026-11-23)                                                                     | Stated           |
| `workflow_run`, `schedule`, `issue_comment`, `check_run`, `check_suite`, `repository_dispatch` | The default branch           | Recorded runs 45109004242 and 45109345722 (2026-11-23) for `workflow_run`, and the events page for the rest | Stated           |

The events page is [Events that trigger workflows](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows), retrieved 2026-11-23. A `pull_request_review` run's `ref` is a pull request's merge ref, and its pull request is still stated: the rule reads `event_name` and `ref` together.

GitHub's `workflow_run` event lists a run's pull requests, and a head that belongs to two pull requests names both. A `pull_request` run names one, in its `ref`. Rows are filed under the pull request their own run's token names, never under both, so no figure is counted twice.

### The head commit

The export path never takes a head from a run token. On a `pull_request` run the token's `sha` is the merge commit, not the pull request's head: run 45108986156 printed it so. `costroid/commit_sha` is the sender's statement on this path. A row reads `exact` only when its stated head equals the head a protected run attested, under [What a ledger grades](#what-a-ledger-grades), and that head is GitHub's event's, not the sender's.

## Letter case

A repository's name is compared in lower case. GitHub can name a repository `Example/Widgets` in the run token's `repository`. A sender writes `costroid/repo` and a merge document's `repo` in lower case, the whole string with its host: `github.com/example/widgets`.

The platform lower-cases the whole string it builds from the token, `github.com/` followed by `repository`, host included, before it compares. The comparison is made in six places:

- The row check: a `token_verified` row's `costroid/repo` against the run token, under [The run token](#the-run-token). A row that differs fails its batch `ROW_IDENTITY_MISMATCH`.
- The merge check: a merge document's `repo` against the run token, under [Who sends it, and what the run token proves](#who-sends-it-and-what-the-run-token-proves). Under a GitLab.com token the string is `gitlab.com/` followed by `project_path`, and under a token of a tenant's own GitLab the stated host, `/` and `project_path`. A document that differs answers `MERGE_FACT_IDENTITY_MISMATCH`.
- The estimate check: the `repo` of a statement against the run token, under [The estimate that priced nothing](#the-estimate-that-priced-nothing). A statement that differs answers `ESTIMATE_IDENTITY_MISMATCH`.
- The join of a merge fact to rows: the rows' `costroid/repo`, lower-cased whole, against the fact's `repo`, under [What it says](#what-it-says).
- The join of an attested key to rows: the attestation's `repo`, built from the attesting run's token, against the repository of the rows' run token, under [What a ledger grades](#what-a-ledger-grades).
- The restatement: the repository of the run token that sent a batch's active rows against the repository of the run token that restates it, under [A batch belongs to one attempt](#a-batch-belongs-to-one-attempt).

What a sender wrote is not lower-cased for it. A `token_verified` row whose `costroid/repo` holds an upper-case letter never equals the lower-cased token, so its batch fails `ROW_IDENTITY_MISMATCH`. A merge document whose `repo` holds an upper-case letter answers `MERGE_FACT_INVALID`, because the form of `repo` admits none. Both are refused for one reason: two spellings of one repository would read as two repositories.

So a run token for `Example/Widgets` admits rows of `github.com/example/widgets`. [`examples/RunTokenClaims.upper-case-repository.json`](examples/RunTokenClaims.upper-case-repository.json) is such a token. A merge document with `github.com/Example/widgets`, [`examples/rejected/MergeDocument.MERGE_FACT_INVALID.upper-case-repo.json`](examples/rejected/MergeDocument.MERGE_FACT_INVALID.upper-case-repo.json), is refused.

[`tags/v0.9`](../../tags/v0.9/README.md) writes `costroid/repo` in lower case, and its schema refuses an upper-case letter. The platform's checks on a batch are the ones above: an `unverified` row is not refused for its case, and the join reads it lower-cased.

## What a row proves

A run token proves which repository and which run sent a batch, and on a `pull_request` run which pull request. It proves nothing about the counts in it. The rows file is written by the agent's own job, and an agent that can run commands can rewrite it.

So a row is budget evidence only when its spend was measured outside the agent's job: by a gateway's own count of spend on the run's key, or by the provider's own report reconciled with the rows (`costroid/cost_source` `provider_report`, `costroid/cost_basis` `billed`).

This version carries the gateway's count beside the rows, never in them, under [The spend](#the-spend). An attested gateway count is the gateway's figure on the run's key, written once by a protected run, in the gateway's own prices. A reader shows it beside the rows, never as their figure and never added to it.

Every other row, `token_verified` or not, is attributed and shown in its own basis. It may raise a budget alert. It never shows that a budget held.

## What a ledger grades

The grade is the ledger's, read from the evidence it holds when it reads. It is never taken from a row's `costroid/attribution_grade`, which stays stored as sent. A row and its key's attestation can arrive in either order, and the grade is the same.

A row reaches its run and its attempt through its batch, whose run token names both. Its key is its `SubAccountId`.

| Evidence                                                                                                                                                            | `run_identity`   | Grade              |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------- | ------------------ |
| No run token; or the row states `unverified`, or no `costroid/run_identity`                                                                                         | As stated        | `unattributed`     |
| A run token that names no pull request. The row's pull request is stated                                                                                            | `token_verified` | `windowed`         |
| A `pull_request` run token for `n`. The row's key is not attested, is attested for another repository, run or attempt, or is the row's `costroid/session_id`        | `token_verified` | `windowed`         |
| A `pull_request` run token for `n`, and the row's key is attested for the token's repository, run and attempt. The row's stated head differs from the attested head | `token_verified` | `windowed`         |
| A `pull_request` run token for `n`, and the row's key is attested for the token's repository, run and attempt. The row's stated head equals the attested head       | `token_verified` | `exact`            |
| Any of the above, and the row states `windowed`                                                                                                                     | As above         | At most `windowed` |
| A row received on version 0.6 or earlier                                                                                                                            | As stored        | At most `windowed` |

A batch that came with a run token can hold `unverified` rows, as a sender marks a row that names another run than its token. Such a row is stored, is not held to the token, and reads `unattributed`, as [`tags/v0.9`](../../tags/v0.9/README.md) says of every row whose run identity was not token-verified. [`examples/IngestCase.an-unverified-row-beside-the-runs-rows.json`](examples/IngestCase.an-unverified-row-beside-the-runs-rows.json) is such a batch.

An attested key is one that `PUT /credentials/{key_id}` stored. That path takes a statement from a run of a protected branch alone, so a ledger holds no attestation from any other run.

A sender may lower a row and never raise it. A row that states `windowed` reads `windowed` at most. A stated `exact` or `unattributed` changes nothing, because the grade is the ledger's.

A row that claims more than its evidence is stored and shown at the ledger's grade, beside its basis, and is never refused for it. A row whose stated run, repository or pull request is not its `pull_request` run token's fails its batch `ROW_IDENTITY_MISMATCH`, because that is a false join, not a weak one.

### What `exact` proves

A row that reads `exact` proves three things. A run of a protected branch, started by `workflow_run`, attested that the row's key is for this run and attempt. The row was sent under this run's own token, which names its pull request. The row's head is the head GitHub's event named to the attesting run.

It proves nothing about the row's counts, which the agent's job wrote, and nothing about spend on any other credential. It is never reached where the default branch cannot be protected. [What stays impossible](#what-stays-impossible) lists the rest.

## The export endpoint

`PUT /exports/{batch_id}` sends one CSV of [FOCUS rows](../../focus-row/v0.14/README.md). The tenant comes from the token, never from the body. The rows carry the [tag set](../../tags/v0.9/README.md) in their `Tags` column, and it needs no mapping. [`examples/FocusRow.export-body.csv`](examples/FocusRow.export-body.csv) is a body, and `scripts/validate.mjs` checks each of its rows against `focus-row/v0.14` and the rule of [A run's rows alone](#a-runs-rows-alone). Its rows carry the three tags a caller names and `costroid/repo_visibility`. Each states the head that [`examples/CredentialAttestation.json`](examples/CredentialAttestation.json) attests, and eight of them spend on its key.

### Default rows only

The body holds rows in the row contract's [default profile](../../focus-row/v0.14/README.md#profiles), the profile its CSV form writes. A row that carries `x_CostroidMeasuredCost` is in the strict profile: its `EffectiveCost` is 0, and its figure is in that column. Such a row fails the batch `ROW_PROFILE_STRICT`. Send the default row, which keeps the figure in `EffectiveCost`.

### A run's rows alone

A row that states `costroid/origin` fails its batch `ROW_ORIGIN_REFUSED`, and the batch stores nothing. Such a row counts a developer's own session on their machine, or is a row of a recorded run shipped with the program, under [`tags/v0.9`](../../tags/v0.9/README.md#a-recorded-row). Neither is the sending run's own row, and this path takes a run's own rows alone. [`examples/rejected/FocusRow.ROW_ORIGIN_REFUSED.developer-machine.json`](examples/rejected/FocusRow.ROW_ORIGIN_REFUSED.developer-machine.json) and [`examples/rejected/FocusRow.ROW_ORIGIN_REFUSED.recording.json`](examples/rejected/FocusRow.ROW_ORIGIN_REFUSED.recording.json) are such rows, and [`examples/ExportBatch.failed-row-origin.json`](examples/ExportBatch.failed-row-origin.json) is the batch each fails. The failure's sentence in this version names both kinds of row. Version 0.7's sentence, which names a row from a developer's machine alone, stands for version 0.7.

### A row's charge period

A row of a model request covers that request, or a run or turn of an agent that states one figure for it. Its charge period is never longer than the run and can cross 00:00 UTC.

A row whose `costroid/cost_basis` is `estimate` covers the period its estimator states: a whole UTC month, from its first instant to the next month's, or whole UTC days. It can start after the day it is sent, up to one year after. This path takes estimate rows beside a run's rows, as Costroid's export sends them. An estimate row states what has not happened: its `EffectiveCost` is 0, and a reader never takes its period as a period that was billed. An estimate row states `costroid/run_identity` `unverified`, or names its run, repository and pull request as every `token_verified` row does. [`examples/FocusRow.export-body-with-an-estimate.csv`](examples/FocusRow.export-body-with-an-estimate.csv) is the body above with one estimate row for November 2026 beside rows of 14 October 2026. An estimate priced from a price the provider varies states `PricingCategory` `Dynamic`. [`examples/FocusRow.export-body-of-a-whole-run.csv`](examples/FocusRow.export-body-of-a-whole-run.csv) holds one, beside the cache write, output and web search rows of an agent that reports one total per run, which name a workload. Its tags name the resource, its monthly change, the change at the row's SKU and the project, as [`tags/v0.9`](../../tags/v0.9/README.md#the-resource-an-estimate-prices) defines them.

An estimate that priced no part has no row. A row at 0 would say that the change costs nothing, and a reader that adds up rows could not tell the two apart. Such an estimate is stated under [The estimate that priced nothing](#the-estimate-that-priced-nothing).

### One request's rows

A row of `focus-row/v0.14` that is not an estimate's names its request, or the turn or run its agent reports, in `x_CostroidRequestKey`. A ledger may keep one request's cache writes once by it; this version asks no ledger to.

### The batch id

From GitHub Actions the batch id is `<repository_id>-<run_id>-<run_attempt>`, for example `903114-16873409921-1`. A retry of one run's send restates its batch. A re-run attempt runs the agent again, so it adds a batch. Another sender chooses its own id, unique within the tenant.

The batch id decides what a request means.

| Request                                                                 | Effect                                                                                                                                                   |
| ----------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| A new `batch_id`, whose bytes no other active batch of the tenant holds | Adds rows                                                                                                                                                |
| A new `batch_id`, whose bytes another active batch of the tenant holds  | 409 `EXPORT_BATCH_HELD_ELSEWHERE`, nothing stored, under [The same bytes under another batch id](#the-same-bytes-under-another-batch-id)                 |
| The same `batch_id`, the bytes it last accepted                         | Answers 200 and changes nothing, under no run token or any run token of the tenant that verifies, before the batch's attempt is read, so a retry is safe |
| The same `batch_id`, different bytes                                    | Replaces every row of the earlier bytes, in every month they named, once the new bytes ingest                                                            |

A run token that does not verify is refused first. The repeat rule answers next: a request whose bytes are the bytes its batch last accepted answers 200 whatever verifying run token it carries, and is never `EXPORT_BATCH_RUN_BOUND`. The bytes a batch last accepted are the newest it took, whether they have ingested, are ingesting or failed. [`examples/RestatementCase.the-same-bytes-from-a-later-attempt.json`](examples/RestatementCase.the-same-bytes-from-a-later-attempt.json) is a repeat under a later attempt's token.

Once its scope, size, digest and installation pass, a request is judged in this order, and the first that applies answers: the run token; the repeat, 200; `EXPORT_BATCH_HELD_ELSEWHERE`; `EXPORT_BATCH_BUSY`; `EXPORT_BATCH_RUN_BOUND`.

A restatement is month-wide. When the earlier bytes named October and November and the new bytes name November only, the batch's October rows are retired with the rest. A batch's rows never replace another batch's.

### A batch belongs to one attempt

A batch whose active rows hold `token_verified` rows belongs to its run and its attempt. Only a request whose run token names the same run, repository and attempt restates it, the repository compared in lower case. Any other request answers 409 `EXPORT_BATCH_RUN_BOUND` and stores nothing.

A batch holds the rows of one run attempt. A ledger reads a row's attempt from its batch, and no row states its attempt. A later attempt of a run never restates a batch an earlier attempt sent. It sends a batch of its own, and both stand. Each attempt ran the agent and spent, so each attempt's rows belong in the total, and a grade reads the attempt. A restatement within one attempt is as above.

A batch whose rows are all `unverified` restates as before. A restatement that fails ingest leaves the earlier rows active and the batch bound. A sender that meets `EXPORT_BATCH_RUN_BOUND` keeps the rows and warns, and does not retry under the same batch id.

`EXPORT_BATCH_RUN_BOUND` answers `"This batch holds token_verified rows. Only a run token of the same run, repository and attempt restates it; a later attempt sends a batch of its own."`, [`examples/ExportRefusal.EXPORT_BATCH_RUN_BOUND.json`](examples/ExportRefusal.EXPORT_BATCH_RUN_BOUND.json).

`examples/RestatementCase.*.json` and `examples/rejected/RestatementCase.*.json` are test vectors for this rule. Each states one restatement the platform sees and what it must answer, and `scripts/validate.mjs` runs them. [`examples/rejected/RestatementCase.EXPORT_BATCH_RUN_BOUND.a-later-attempt.json`](examples/rejected/RestatementCase.EXPORT_BATCH_RUN_BOUND.a-later-attempt.json) is a later attempt that restates an earlier attempt's batch.

### The same bytes under another batch id

A request whose bytes equal the active bytes of another batch of the tenant answers 409 `EXPORT_BATCH_HELD_ELSEWHERE`, naming that batch, and stores nothing. Its sentence is `"These rows are held already, as batch <batch_id>. Send them again under that batch id."`, [`examples/ExportRefusal.EXPORT_BATCH_HELD_ELSEWHERE.json`](examples/ExportRefusal.EXPORT_BATCH_HELD_ELSEWHERE.json).

A later attempt that sends an earlier attempt's rows again, as a re-run of a sending job alone does, sends them under the earlier batch id, where they are answered 200. No true batch is refused: every row names its run, so two runs never write the same bytes. The rule catches identical bytes alone. A row sent again inside other bytes is not caught, and is stored a second time.

`examples/ExportCase.*.json` and `examples/rejected/ExportCase.*.json` are test vectors for a batch id the tenant does not hold. `examples/RestatementCase.*.json` and `examples/rejected/RestatementCase.*.json` hold the same rule for a batch id it holds. `scripts/validate.mjs` runs both.

### Tags outside the prefix

The platform drops every `Tags` key outside `costroid/` before storage, whatever its value, because a free-form key and value are where content would hide. `dropped_tag_keys` counts the dropped entries across the batch. No dropped name or value is kept.

### Refusals

A request is refused before anything is stored.

| Code                                  | Status | Meaning                                                                                                                                                                  |
| ------------------------------------- | ------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `TOOL_INPUT_INVALID`                  | 400    | The batch id in the path is malformed, or a header is missing or malformed                                                                                               |
| `AUTH_TOKEN_INVALID`                  | 401    | The token is absent, unknown, expired or revoked                                                                                                                         |
| `AUTH_TOKEN_SCOPE`                    | 403    | The token lacks `rows:write`                                                                                                                                             |
| `RUN_TOKEN_INVALID`                   | 403    | The run token fails verification, or its `event_name` or `ref` is absent or not a string                                                                                 |
| `RUN_TOKEN_OWNER_MISMATCH`            | 403    | The run token names another owner than the installation                                                                                                                  |
| `NOT_FOUND`                           | 404    | The platform does not mount this version                                                                                                                                 |
| `INSTALLATION_NOT_BOUND`              | 409    | This tenant holds no active binding of the installation, including a revoked or displaced one                                                                            |
| `EXPORT_BATCH_BUSY`                   | 409    | Other bytes of this batch are ingesting                                                                                                                                  |
| `EXPORT_BATCH_RUN_BOUND`              | 409    | The batch's active rows hold `token_verified` rows, the bytes are not the ones it last accepted, and the run token is absent or names another run, repository or attempt |
| `EXPORT_BATCH_HELD_ELSEWHERE`         | 409    | Another active batch of the tenant holds these bytes                                                                                                                     |
| `FILE_TOO_LARGE`                      | 413    | The body exceeds `max_batch_bytes`                                                                                                                                       |
| `HASH_MISMATCH`                       | 422    | The body does not hash to `Costroid-Content-SHA256`                                                                                                                      |
| `QUOTA_` and a quota's name           | 429    | The request would pass a quota, under [Quota signals](#quota-signals)                                                                                                    |
| `INSTALLATION_PROOF_KEYS_UNAVAILABLE` | 503    | GitHub's key set cannot be read. Retry inside the run token's window                                                                                                     |

`TOOL_INPUT_INVALID` and `AUTH_TOKEN_SCOPE` are answered as follows:

- `TOOL_INPUT_INVALID`, 400, answers a malformed batch id in the path, or a header that is missing or malformed. Its message names each fault the platform found, such as `Not an installation id.`. `GET /exports/{batch_id}` answers it for a malformed batch id.
- `AUTH_TOKEN_SCOPE` answers `"The integration token does not carry the scope this request needs."`, [`examples/ExportRefusal.AUTH_TOKEN_SCOPE.json`](examples/ExportRefusal.AUTH_TOKEN_SCOPE.json).

A sender that meets 429 keeps the rows and warns. It never fails a check on that answer, because nothing in the rows is wrong and they can be sent later.

### Failed batches

A batch ingests whole or fails whole. A failed batch changes nothing, and `GET /exports/{batch_id}` carries its typed `failure`.

| Code                        | The batch                                                                                               |
| --------------------------- | ------------------------------------------------------------------------------------------------------- |
| `RUN_TOKEN_MISSING`         | Holds a `token_verified` row and came without a run token                                               |
| `ROW_IDENTITY_MISMATCH`     | Holds a `token_verified` row whose run, repository or pull request is not the run token's               |
| `ROW_ORIGIN_REFUSED`        | Holds a row that states `costroid/origin`                                                               |
| `ROW_COST_INCONSISTENT`     | Holds a row whose `ListCost` or `ContractedCost` is not its unit price times `PricingQuantity`, exactly |
| `ROW_PROFILE_STRICT`        | Holds a row that carries `x_CostroidMeasuredCost`, the strict profile                                   |
| `UNPARSEABLE_FILE`          | Cannot be read as CSV, or holds a `Tags` cell that names one `costroid/` key twice                      |
| `MISSING_MANDATORY_COLUMNS` | Lacks a column FOCUS 1.5 requires                                                                       |
| `INVALID_TIMESTAMP`         | Holds a timestamp that is not one                                                                       |
| `NON_NUMERIC_COST`          | Holds a cost that is not a number                                                                       |
| `EXCESS_NUMERIC_PRECISION`  | Holds a value past 12 fractional digits                                                                 |
| `UNKNOWN_FOCUS_VERSION`     | Does not read as FOCUS 1.5                                                                              |
| `EMPTY_FILE`                | Holds no rows                                                                                           |
| `HASH_MISMATCH`             | Did not hash to `Costroid-Content-SHA256` when the platform read it back                                |
| `FILE_TOO_LARGE`            | Is larger than the platform ingests                                                                     |
| `INGEST_RETRY_EXHAUSTED`    | Could not be ingested after the platform's retries                                                      |

A ledger that does not know FOCUS 1.5 refuses a body of this version whole, as `UNKNOWN_FOCUS_VERSION`. It never drops a column it does not know: `CredentialId`, `PrincipalId` and `RequesterDetails` carry no `x_` prefix, and no earlier FOCUS version defines them.

Two failures answer the platform's own sentences, and `openapi.json` holds each: `ROW_COST_INCONSISTENT` answers `"1 row(s) carry a ListCost or ContractedCost that is not its unit price times PricingQuantity."`, with the count of such rows, [`examples/ExportBatch.failed-row-cost-inconsistent.json`](examples/ExportBatch.failed-row-cost-inconsistent.json). `EXCESS_NUMERIC_PRECISION` on a CSV body answers `"FOCUS numeric columns are stored as DECIMAL(38,12), which holds 12 fractional digits exactly. These cells need more, and storing them would mean keeping a different number from the one this file states. Round them to 12 fractional digits yourself and upload again, so the rounding is yours rather than ours."`, [`examples/ExportBatch.failed.json`](examples/ExportBatch.failed.json).

`ROW_ORIGIN_REFUSED` answers `"1 row(s) state costroid/origin. A row from a developer's machine or a recorded run is not this run's row, and this path takes a run's rows alone."`, with the count of such rows.

The row checks run in one order, and the first failure answers:

1. A row that states `costroid/origin`: `ROW_ORIGIN_REFUSED`.
2. A `Tags` cell that names one `costroid/` key twice: `UNPARSEABLE_FILE`, with the sentence `"1 Tags cell(s) name one costroid/ key twice."` and the count of such cells. Such a cell does not say which of two stated facts is true, so nothing can be judged about that row's identity until it is refused.
3. A `token_verified` row in a batch that came without a run token: `RUN_TOKEN_MISSING`.
4. A `token_verified` row that names another run or repository than the run token, or another pull request than its `pull_request` run token: `ROW_IDENTITY_MISMATCH`, with the pull request's sentence where a batch has both mismatches.
5. Then the cost check, `ROW_COST_INCONSISTENT`, and the profile check, `ROW_PROFILE_STRICT`, as in version 0.6.

So a batch that holds a row stating `costroid/origin` and a row naming another pull request fails `ROW_ORIGIN_REFUSED`, and nothing of it is stored: [`examples/rejected/IngestCase.ROW_ORIGIN_REFUSED.origin-and-another-pull-request.json`](examples/rejected/IngestCase.ROW_ORIGIN_REFUSED.origin-and-another-pull-request.json). So does a batch that holds a row stating `costroid/origin` and a cell that names a key twice: [`examples/rejected/IngestCase.ROW_ORIGIN_REFUSED.origin-and-a-key-named-twice.json`](examples/rejected/IngestCase.ROW_ORIGIN_REFUSED.origin-and-a-key-named-twice.json). A batch that came without a run token and holds a cell that names a key twice fails `UNPARSEABLE_FILE`: [`examples/rejected/IngestCase.UNPARSEABLE_FILE.a-key-named-twice-without-a-run-token.json`](examples/rejected/IngestCase.UNPARSEABLE_FILE.a-key-named-twice-without-a-run-token.json). `examples/IngestCase.*.json` and `examples/rejected/IngestCase.*.json` are test vectors for this order, which `scripts/validate.mjs` runs.

A client treats a code it does not know as a failed batch.

## The estimate that priced nothing

A pull request's estimate is the one of its last commit. A later push can take the change out again, or replace it with a resource that has no known price. The estimate of that commit has no row, and a ledger that reads rows alone would still show the earlier one. `PUT /estimates/{estimate_id}` says that the later commit was read, and that it priced nothing.

### What the statement says

At this commit of this pull request, the plan of each project named was read and priced no part. The body is [`examples/EstimateDocument.json`](examples/EstimateDocument.json):

```json
{
  "repo": "github.com/example/widgets",
  "pull_request": 1423,
  "commit_sha": "9f2c6e1ab47d03f58c1e7726d0b4a93e5f618c2d",
  "planned_at": "2026-12-23T09:14:02Z",
  "outcomes": [
    {
      "project": "network",
      "outcome": "no_price"
    }
  ]
}
```

| Key | Form |
| --- | ---- |
| `repo` | As on a merge fact: host and path, no scheme, in lower case under [Letter case](#letter-case) |
| `pull_request` | The number `costroid/pr` carries, as a JSON integer |
| `commit_sha` | The pull request's head commit, as `costroid/commit_sha` states it on a row |
| `planned_at` | The instant the sending job began, before it read a plan, in UTC, to the second. At most 300 seconds after the platform's clock |
| `outcomes` | 1 to 100 entries, one for each project whose plan priced nothing. `project` is as [`tags/v0.9`](../../tags/v0.9/README.md#the-resource-an-estimate-prices) writes `costroid/project`, or null where the sender names none. No project is named twice |

| `outcome` | The plan was read, and |
| --------- | ---------------------- |
| `no_cost_change` | Nothing in it has a cost, before the change or after it; or it changes nothing; or the commit leaves the project out of the pull request |
| `no_price` | No part of it is priced, and something in it may have a cost: a type the estimator does not price, or a part with no price in the price list |

The statement holds no amount, and says nothing of a project that was priced: its rows do. Where one project of a commit is priced and another is not, the commit has rows and a statement, and both stand. [`examples/EstimateDocument.two-projects.json`](examples/EstimateDocument.two-projects.json) names two projects that priced nothing.

A sender states nothing where no plan was read, because the plan ended in an error or there was no price list. Nobody knows then what the commit proposes, and the earlier estimate stands.

### How a reader reads an estimate

A reader takes the estimate rows and the statements of one pull request. Where the pull request merged, it takes those the platform received up to that instant.

1. The rows received last name a commit, by their `costroid/commit_sha`.
2. The statement with the latest `planned_at` names its own commit instead when that instant is after the platform received those rows, or when there are no rows. Otherwise it changes nothing.
3. The estimate of the commit so named counts. Its rows are the pull request's estimate, and no other commit's rows are read.
4. A commit with a statement and no rows has no figure. A reader says what the statement says, that the last plan has no price or that it changes no cost, and states no amount and no 0.

So the late statement of an earlier commit changes nothing once a later commit's rows are there. Two jobs that ran at the same time can leave the earlier commit's rows standing though the later commit priced nothing. A sender avoids it by cancelling the job of a commit that a push replaced.

`examples/EstimateReadCase.*.json` and `examples/rejected/EstimateReadCase.*.json` are test vectors for this rule. `scripts/validate.mjs` runs them, and an implementation runs the same files.

**What a ledger cannot know.** A workflow that starts only on changed paths does not start for a push after which the pull request changes none of them. Nobody then states that the change was taken out. A merge fact names the merge commit and not the pull request's head, so a ledger cannot see it there either. A workflow that sends estimates therefore runs on every push of a pull request, and its job decides whether there is a plan to read.

### The estimate id and idempotence

From GitHub Actions the estimate id is `<repository_id>-<run_id>-<run_attempt>`, the form a batch id has. From GitLab it has the form of a [sweep](#the-sweep) id. The same document under the same `estimate_id` answers 200 and changes nothing, unless it is `token_verified` over an `unverified` one: it then replaces that one, keeps its `received_at` and answers 201. Another document under the same `estimate_id` answers 409 `ESTIMATE_CONFLICT`. "The same document" means equal values, not equal bytes.

A `PUT` and a `GET` answer with the stored statement, its `run_identity` and its `received_at`, the instant the platform first received it: [`examples/Estimate.token-verified.json`](examples/Estimate.token-verified.json).

### Who sends an estimate's statement

The job that sends the pull request's rows sends the statement, with the same token, the same two headers and the same rows audience. The platform checks it by the rules for rows:

| Check | Answer |
| ----- | ------ |
| The header is present and fails verification | 403 `RUN_TOKEN_INVALID`, nothing stored |
| `repository_owner_id` is not the owner of the installation | 403 `RUN_TOKEN_OWNER_MISMATCH`, nothing stored |
| `repo` is not `github.com/` and the token's `repository`, lower-cased under [Letter case](#letter-case) | 422 `ESTIMATE_IDENTITY_MISMATCH`, nothing stored |
| The token names a pull request, under [The pull request](#the-pull-request), and `pull_request` is another | 422 `ESTIMATE_IDENTITY_MISMATCH`, nothing stored |
| The header verifies, and none of the above holds | Stored as `token_verified` |
| No header | Stored as `unverified` |

A job on GitLab.com or on a tenant's own GitLab sends its statement as it sends its rows, without the header, and it reads `unverified`. A run token of either answers as it does on the export path: `RUN_TOKEN_OWNER_MISMATCH` under a GitLab installation and `RUN_TOKEN_INVALID` under any other. `examples/EstimateRunCase.*.json` and `examples/rejected/EstimateRunCase.*.json` are test vectors for this table.

The commit, the instant and the outcomes are the sender's word, as every figure in a row is. A statement counts as rows of the same grade do. A reader that takes only `token_verified` rows takes only `token_verified` statements.

### Refusals of an estimate's statement

A refused statement stores nothing.

| Code | Status | Meaning |
| ---- | ------ | ------- |
| `AUTH_TOKEN_INVALID` | 401 | The token is absent, unknown, expired or revoked |
| `AUTH_TOKEN_SCOPE` | 403 | The token lacks `rows:write` |
| `RUN_TOKEN_INVALID` | 403 | The run token fails verification, or its `event_name` or `ref` is absent or not a string |
| `RUN_TOKEN_OWNER_MISMATCH` | 403 | The run token names another owner than the installation |
| `ESTIMATE_NOT_FOUND` | 404 | This tenant holds no such `estimate_id`, on `GET` |
| `NOT_FOUND` | 404 | The platform does not mount this version |
| `INSTALLATION_NOT_BOUND` | 409 | This tenant holds no active binding of the installation, including a revoked or displaced one |
| `ESTIMATE_CONFLICT` | 409 | The estimate id holds a different document |
| `ESTIMATE_IDENTITY_MISMATCH` | 422 | A verified run token names another repository than `repo`, compared in lower case, or another pull request than `pull_request` |
| `ESTIMATE_INVALID` | 422 | A key is missing, unknown or of the wrong form, a project is named twice, `planned_at` is more than 300 seconds after the platform's clock, or the body is too large, not UTF-8 or not a JSON object |
| `QUOTA_ESTIMATES_PER_DAY` | 429 | The statement would pass `estimates_per_day` |
| `INSTALLATION_PROOF_KEYS_UNAVAILABLE` | 503 | GitHub's key set cannot be read. Retry inside the run token's window |

The body is at most 16384 bytes. `PUT` answers one 400, `TOOL_INPUT_INVALID`, [`examples/Error.estimate-write-input.json`](examples/Error.estimate-write-input.json), and `GET` another, [`examples/Error.estimate-read-input.json`](examples/Error.estimate-read-input.json). A sender that meets any refusal warns and goes on, and never fails a check on it.

## The credential attestation

A ledger can grade a row `exact` truthfully only on evidence the CI system signs, because GitHub is the one signer both sides already trust. A row carries its gateway key's id in `SubAccountId`. These two paths let protected runs state, each under its own ID token, which run a key is for and what the gateway counted on it. A ledger grades `exact` only on a key an attesting run attested, under [The runs of one key](#the-runs-of-one-key).

A pull request's own job cannot produce that evidence. It writes its own workflow file, holds the repository's secrets and the integration token, writes its own rows, and can start other runs. Every token it can ask for states its own event and branch, and these paths refuse each of them.

### Who sends it

The attesting run and the closing run run workflows of the default branch that `workflow_run` starts: the attesting run when the run a key is for is requested, or in progress on a later attempt, the closing run when it has completed. GitHub runs such a workflow from the default branch's file ([Events that trigger workflows](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows), retrieved 2026-11-23), so a pull request cannot change what it runs. Recorded GitHub Actions runs 45109004242 and 45109345722 (2026-11-23), each started by `workflow_run`, hold `event_name` `workflow_run`, `ref` `refs/heads/main` and a `workflow_ref` at `refs/heads/main`.

The `workflow_run` event names the run it follows: its `id`, `run_attempt`, `event`, `head_sha`, `head_repository` and `pull_requests`, as run 45109004242 read them. The attesting run takes the run a key is for, its attempt and its head from it. A sender mints nothing for a run whose head repository is not its own, so a fork's code never holds a key.

### The audience

Each write has its own audience.

| Write                             | Audience                                                                                         |
| --------------------------------- | ------------------------------------------------------------------------------------------------ |
| `PUT /credentials/{key_id}`       | `https://app.costroid.com/tenants/<tenant_id>/credentials/<key_id>/<run_id>/<run_attempt>`       |
| `PUT /credentials/{key_id}/spend` | `https://app.costroid.com/tenants/<tenant_id>/credentials/<key_id>/<run_id>/<run_attempt>/spend` |

`run_id` and `run_attempt` are the body's: the run a key is for. The platform builds the audience from the bearer's tenant, the path and the body, and compares it whole, never by prefix. A token minted for one key, run, attempt or write fits no other, and no token of another path fits here.

The example's audience is 142 characters for the attestation and 148 for the spend. A recorded GitHub Actions run, 45360693888 (2026-11-24), asked for ID tokens under audiences of 142, 148 and 256 characters, and each token's `aud` claim equalled the string asked for. A tenant whose id is a UUID has audiences of 160 and 166 characters. A token whose audience GitHub cut fails verification, so a cut audience is refused, never matched.

### The order of checks

Both paths check a request in one order, and the first failure answers:

1. The bearer token: 401 `AUTH_TOKEN_INVALID`.
2. A token that holds no scope of this version at all: 403 `AUTH_TOKEN_SCOPE`, at the door. On the newest version a platform speaks, every scope a token can hold is that version's, so this step is reached only on an older version's path, by a token whose scopes are all of a later version. A token that holds a scope the platform does not know is no token: 401 `AUTH_TOKEN_INVALID`.
3. The input: 400 `TOOL_INPUT_INVALID`. The input is the key id in the path, the headers and the body. Both paths carry `Costroid-Installation-Id`, as the export path does, and `Costroid-Run-Token`, and each is required: an absent or malformed one is this 400. So is a body that is not UTF-8, not a JSON object, over 16384 bytes, the merge document's bound, or that holds an unknown key or a value of the wrong form.
4. The scope the path needs, `credentials:write`: 403 `AUTH_TOKEN_SCOPE`.
5. The installation's binding: the installation the request names must be bound to this tenant, or the answer is 409 `INSTALLATION_NOT_BOUND`, a revoked or displaced binding included. It is judged before the run token is looked at.
6. The run token, in this order:
   1. No issuer of it is trusted: 403 `RUN_TOKEN_INVALID`.
   2. The installation is not a GitHub one: 403 `RUN_TOKEN_OWNER_MISMATCH`, by the installation's kind alone, with no token read.
   3. GitHub's key set cannot be read: 503 `INSTALLATION_PROOF_KEYS_UNAVAILABLE`, with a `Retry-After` of 60 seconds, as the export, merge and reconciliation paths answer it. The same token can be sent again inside its window.
   4. The token's form and its signature: 403 `RUN_TOKEN_INVALID`.
   5. Its claims' form, its issuer and its audience, which names the key, the run and the attempt: 403 `RUN_TOKEN_INVALID`.
   6. Its window: 403 `RUN_TOKEN_INVALID`.
   7. Its `repository_owner_id` against the bound installation's owner: 403 `RUN_TOKEN_OWNER_MISMATCH`.
   8. The credential paths' own claims: an `event_name` other than `workflow_run`, a `ref` outside `refs/heads/`, or a `ref_protected` that is absent or anything but the string `"true"`: 403 `CREDENTIAL_RUN_UNPROTECTED`.
7. The store, which decides in one statement, so that two racing sends cannot both pass, and whose statement holds the binding once more. The daily quota is its last answer: a repeat still answers 200, and a key held elsewhere its own 409. Its answers are under [The attestation](#the-attestation) and [The spend](#the-spend).

Steps 5 and 6 keep a run token to a repository whose owner the tenant's installation binds. Without them, a protected run of any repository could attest a key into a tenant. The owner claim is compared after the signature, the window and the audience, because a check ahead of them would let an unsigned token learn which owner an installation is bound to.

The event is judged apart from the `ref` and its protection, because a `pull_request_target` run sits on the default branch and states it protected, though a pull request starts it. A `pull_request_target`, `push`, `workflow_dispatch` or `schedule` run on a protected default branch passes the `ref` and the protection and is refused by its event alone, for an attestation as for a spend: `examples/rejected/CredentialCase.CREDENTIAL_RUN_UNPROTECTED.*-on-a-protected-branch-*.json`. A `merge_group` run's token `ref` is unread, so no vector holds one; its `event_name` is refused all the same.

`CREDENTIAL_RUN_UNPROTECTED` is a code of its own because a sender can act on it: its run is not a protected `workflow_run` run, so no statement of it is ever taken. `RUN_TOKEN_INVALID` is checked first.

The window is the run token's, 600 seconds after `iat` and never past `exp`, with 60 seconds of clock skew. GitHub's token lives 300 seconds: `exp` less `iat` on run 45109004242. The repository is the token's: `github.com/` and its `repository`, lower-cased whole. The token's `run_id` and `run_attempt` name the attesting run or the closing run, never the run a key is for.

`ref_protected` reads the string `"true"` on a default branch a ruleset protects: recorded runs 45109326900 and 45109345722 (2026-11-23). It reads `"false"` where no branch can be protected: runs 45108986156 and 45109004242, on a private repository on a plan with no branch protection. [`examples/rejected/CredentialRunTokenClaims.CREDENTIAL_RUN_UNPROTECTED.workflow-run-on-an-unprotected-branch.json`](examples/rejected/CredentialRunTokenClaims.CREDENTIAL_RUN_UNPROTECTED.workflow-run-on-an-unprotected-branch.json) holds what run 45109004242 read, `workflow_run` on `refs/heads/main` with `"false"`, and is refused.

The `ref` of a run that `workflow_run` started is the default branch. The platform reads that the branch is protected, and infers no default branch.

The run token is judged before anything the ledger holds is read, so a refusal tells a caller without a protected run's token nothing about what is held.

### The attestation

`PUT /credentials/{key_id}` binds the key to the run it is for: a repository, a run id and an attempt, at one head. The body is [`examples/CredentialAttestationBody.json`](examples/CredentialAttestationBody.json):

```json
{
  "run_id": "16873409921",
  "run_attempt": "1",
  "head_sha": "4b1e0c9d27f35a86e01c7d4f98b2a6e3c5d70f12"
}
```

| Key                   | Form                                                                                             |
| --------------------- | ------------------------------------------------------------------------------------------------ |
| `key_id`, in the path | 64 lower-case hexadecimal characters, the value the key's rows carry in `SubAccountId`           |
| `run_id`              | The run a key is for, as a digit string: the event's `workflow_run.id`                           |
| `run_attempt`         | Its attempt, as a digit string: the event's `workflow_run.run_attempt`                           |
| `head_sha`            | Its head commit, 40 or 64 lower-case hexadecimal characters: the event's `workflow_run.head_sha` |

No other key is read, and an unknown key answers 400 `TOOL_INPUT_INVALID`, under [The order of checks](#the-order-of-checks). The body names no pull request: a row is filed under the pull request its own run token names. The repository is the attesting run's, so the run a key is for is a run of that repository.

At the store:

| Request                                                                                                                                | Answer                                                                                         |
| -------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| A key no attesting run holds, from an attesting repository and run that holds no key in any attempt                                    | 201. Stores it                                                                                 |
| The same attestation again: the same key id, run, attempt and head, from the same attesting repository and run, in any of its attempts | Answered as the first was. Nothing changes, and `attested_by` names the attempt that stored it |
| The attesting repository and run, in any attempt, holds another key, or this key with another run, attempt or head                     | 409 `CREDENTIAL_ATTESTING_RUN_USED`                                                            |
| The key is held by another attesting run                                                                                               | 409 `CREDENTIAL_ATTESTED_ELSEWHERE`. The first one stands                                      |

On this version an attesting run is its repository and run id. An attestation it stored under an earlier version, in any attempt, counts: an attesting run that holds two keys from two attempts answers `CREDENTIAL_ATTESTING_RUN_USED` for any third, and "another key" is any key but the one stated. Version 0.7 held an attesting run to its attempt, so a later attempt could store another key; on this version that request is `CREDENTIAL_ATTESTING_RUN_USED`. [`examples/CredentialCase.the-same-attestation-from-a-minting-job-run-again.json`](examples/CredentialCase.the-same-attestation-from-a-minting-job-run-again.json) is a repeat from a later attempt, and [`examples/rejected/CredentialCase.CREDENTIAL_ATTESTING_RUN_USED.another-key-from-a-later-attempt.json`](examples/rejected/CredentialCase.CREDENTIAL_ATTESTING_RUN_USED.another-key-from-a-later-attempt.json) is another key from one.

Where both 409s apply, `CREDENTIAL_ATTESTING_RUN_USED` answers, because it is about who is speaking. Both rules hold within one tenant: an attestation another tenant holds is never read.

The answer of a `PUT` that stores, and of one that repeats it, is the stored attestation, [`examples/CredentialAttestation.json`](examples/CredentialAttestation.json), with `attested_by` read from the token of the attempt that stored it: the attesting run, that attempt and its branch.

### The spend

`PUT /credentials/{key_id}/spend` states the gateway's own count of spend on the key, once, from a closing run. The body is [`examples/CredentialSpendBody.json`](examples/CredentialSpendBody.json):

```json
{
  "run_id": "16873409921",
  "run_attempt": "1",
  "currency": "USD",
  "spend": "0.412"
}
```

`run_id` and `run_attempt` name the run a key is for. No other key is read, and an unknown key answers 400 `TOOL_INPUT_INVALID`. `currency` is `USD`, the gateway's one currency in this version. `spend` is a decimal string of zero or more: digits with no leading zero, and an optional point followed by 1 to 12 digits, at most 64 characters, never a JSON number.

A spend is taken from any run that passes the checks above, a protected `workflow_run` run of the repository, when the key holds an attestation for the same repository, run and attempt the spend names. The closing run is a run of its own, not the attesting run.

At the store, `CREDENTIAL_NOT_ATTESTED` is decided before `CREDENTIAL_SPEND_HELD`:

| Request                                                                                       | Answer                                                                                                           |
| --------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| The key holds no attestation for the repository, run and attempt the spend names              | 409 `CREDENTIAL_NOT_ATTESTED`: `"The key holds no attestation for this run and attempt, so no figure is taken."` |
| The key holds no spend                                                                        | 201. Stores it                                                                                                   |
| The key holds this decimal string for the same run and attempt, whichever closing run sent it | Answered as the first was. Nothing changes                                                                       |
| The key holds another decimal string, whichever closing run sent it                           | 409 `CREDENTIAL_SPEND_HELD`                                                                                      |

A repeat is the same key, the same run and attempt the key is for, and the same decimal string, whichever closing run sends it. So a closing job run again after a failure reads the same settled figure and is answered, not refused.

A spend never creates an attestation. A key holds one spend. A second figure is never added to the first, and never taken as the larger of two. `"0.412"` and `"0.4120"` are two figures. The cost of this rule is that a figure written before it settled stands, so the closing run sends only a figure that has settled, or none. Both rules hold within one tenant.

A closing run states the spend of a key only as the attesting run registered it with the gateway, before the run the key is for completed. A key registered again for that run after it completed counts from 0, so its figure is not the run's spend, and no closing run states it. A ledger cannot tell the two apart, so this is the sender's rule, as sending only a settled figure is.

The answer is the stored spend, [`examples/CredentialSpend.json`](examples/CredentialSpend.json), with `attested_by` read from the closing run's token. A reader shows it beside the rows of the run a key is for, as the gateway's count in the gateway's own prices, never as the rows' figure.

Each write is bound twice. Its audience names the key, the run, the attempt and the write. The store takes one attestation from an attesting run, in any attempt, one attestation of a key, and one spend of a key. A captured token expires 300 seconds after its `iat`, and a second use of it is refused or changes nothing. `attestations_per_day` bounds the attestations stored in a UTC day, under [Quota signals](#quota-signals). No quota bounds the spends, because only an attested key takes one, and it holds one.

### Refusals of a statement

A request is refused before anything is stored. The codes are in the order of checks.

| Code                                  | Status | Meaning                                                                                                                        |
| ------------------------------------- | ------ | ------------------------------------------------------------------------------------------------------------------------------ |
| `AUTH_TOKEN_INVALID`                  | 401    | The token is absent, unknown, expired or revoked                                                                               |
| `AUTH_TOKEN_SCOPE`                    | 403    | The token holds no scope of this version, judged before the input                                                              |
| `TOOL_INPUT_INVALID`                  | 400    | The key id in the path is malformed, a header is missing or malformed, or the body is not of this version's form               |
| `AUTH_TOKEN_SCOPE`                    | 403    | The token lacks `credentials:write`, judged after the input                                                                    |
| `INSTALLATION_NOT_BOUND`              | 409    | This tenant holds no active binding of the installation, including a revoked or displaced one                                  |
| `RUN_TOKEN_INVALID`                   | 403    | No issuer of the run token is trusted                                                                                          |
| `RUN_TOKEN_OWNER_MISMATCH`            | 403    | The installation is not a GitHub one, judged by its kind before any token is read                                              |
| `INSTALLATION_PROOF_KEYS_UNAVAILABLE` | 503    | GitHub's key set cannot be read. Retry inside the run token's window                                                           |
| `RUN_TOKEN_INVALID`                   | 403    | The run token's form or signature fails, its claims' form, issuer or audience is not this write's, or it is outside its window |
| `RUN_TOKEN_OWNER_MISMATCH`            | 403    | The run token names another owner than the installation                                                                        |
| `CREDENTIAL_RUN_UNPROTECTED`          | 403    | The run token is well signed and is not a protected `workflow_run` run's                                                       |
| `CREDENTIAL_ATTESTING_RUN_USED`       | 409    | This attesting repository and run, in any attempt, holds another key, or this key with another run, attempt or head            |
| `CREDENTIAL_ATTESTED_ELSEWHERE`       | 409    | The key is held by another attesting run. The first one stands                                                                 |
| `CREDENTIAL_NOT_ATTESTED`             | 409    | A spend for a key that holds no attestation for the run and attempt the spend names                                            |
| `CREDENTIAL_SPEND_HELD`               | 409    | The key holds another decimal string                                                                                           |
| `QUOTA_ATTESTATIONS_PER_DAY`          | 429    | The attestation would pass `attestations_per_day`                                                                              |
| `NOT_FOUND`                           | 404    | The platform does not mount this version                                                                                       |

The platform answers these sentences, each with an example in `examples/`:

| Code                      | Path        | Sentence                                                                                                                    |
| ------------------------- | ----------- | --------------------------------------------------------------------------------------------------------------------------- |
| `TOOL_INPUT_INVALID`      | Attestation | `The key id in the path is malformed, a header is missing or malformed, or the body is not an attestation of this version.` |
| `TOOL_INPUT_INVALID`      | Spend       | `The key id in the path is malformed, a header is missing or malformed, or the body is not a spend of this version.`        |
| `RUN_TOKEN_INVALID`       | Attestation | `The run token is not valid for this attestation's audience.`                                                               |
| `RUN_TOKEN_INVALID`       | Spend       | `The run token is not valid for this spend's audience.`                                                                     |
| `CREDENTIAL_NOT_ATTESTED` | Spend       | `The key holds no attestation for this run and attempt, so no figure is taken.`                                             |

`openapi.json` carries an example of each code.

An attesting run or a closing run that meets 404 `NOT_FOUND` warns and goes on, under [A path the platform does not mount](#a-path-the-platform-does-not-mount). A refused statement stores nothing, and the rows on its key read `windowed` at most.

`examples/CredentialCase.*.json` and `examples/rejected/CredentialCase.*.json` are test vectors for these rules. Each states what one statement sees once its bearer token is valid and its run token's signature verifies: the token's scopes, the installation it names, what the ledger holds, and what the platform must answer. A vector that fails two checks expects the earlier one's code: [`examples/rejected/CredentialCase.TOOL_INPUT_INVALID.a-pull-request-token-with-a-spend-as-a-number.json`](examples/rejected/CredentialCase.TOOL_INPUT_INVALID.a-pull-request-token-with-a-spend-as-a-number.json) is refused for its input before its token, [`examples/rejected/CredentialCase.INSTALLATION_NOT_BOUND.a-revoked-installation-and-an-expired-token.json`](examples/rejected/CredentialCase.INSTALLATION_NOT_BOUND.a-revoked-installation-and-an-expired-token.json) for its binding before its token, and [`examples/rejected/CredentialCase.RUN_TOKEN_INVALID.expired-for-a-key-held-elsewhere.json`](examples/rejected/CredentialCase.RUN_TOKEN_INVALID.expired-for-a-key-held-elsewhere.json) for its token before the store. `scripts/validate.mjs` runs them, and an implementation runs the same files.

### Threats to an attestation

| Threat                        | What the attacker does                                                                                        | The rule that answers it                                                                                                                                                                               |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Forge from a pull request     | A pull request's job asks for an ID token with a credential audience and attests a key, a shared one included | Its token states `event_name` `pull_request` and `ref` `refs/pull/<n>/merge`, so it answers `CREDENTIAL_RUN_UNPROTECTED`. Changing the attesting workflow needs a push to the protected default branch |
| Forge from a branch           | A writer starts a run of a branch's own workflow file by `push`, `workflow_dispatch` or `pull_request_target` | Only `workflow_run` passes, and its file is the default branch's. Every other event answers `CREDENTIAL_RUN_UNPROTECTED`, protected or not                                                             |
| Forge from another repository | A protected run of a repository the tenant's installation does not bind attests a key into the tenant         | Its token's owner is not the installation's, so it answers `RUN_TOKEN_OWNER_MISMATCH`, or the installation is not bound, `INSTALLATION_NOT_BOUND`                                                      |
| Unprotected default branch    | Anyone who can push to the default branch changes the attesting workflow                                      | Its token states `ref_protected` `"false"`, so it answers `CREDENTIAL_RUN_UNPROTECTED`, and no row of the repository reads `exact`                                                                     |
| Replay                        | A captured token is sent again, for another key, run, attempt or write                                        | The audience names all four, and the token expires 300 seconds after `iat`. A repeat of the same statement changes nothing, and any other is refused                                                   |
| Raise the figure              | A closing run, or a captured spend token, sends a larger figure                                               | A key holds one spend. A second figure answers `CREDENTIAL_SPEND_HELD`, whichever closing run sends it, and no ledger keeps the larger                                                                 |
| A spend for another run       | A closing run states a key's spend for a run or attempt the key is not for                                    | The key holds no attestation for that run and attempt, so it answers `CREDENTIAL_NOT_ATTESTED`. A spend never creates an attestation                                                                   |
| The gateway's admin key       | A holder of the gateway's admin key registers a key, or raises its budget                                     | The admin key gives no protected run's token, so it attests nothing here                                                                                                                               |
| Re-run                        | A later attempt's rows spend on an earlier attempt's key                                                      | The attestation names its attempt, and a row reaches its attempt through its batch. Such rows read `windowed`                                                                                          |

## What stays impossible

No rule of this contract proves these, and a reader never states them.

- That a row's token counts are true. The agent's job writes them, and only the gateway's count or a provider's report stands behind spend, under [What a row proves](#what-a-row-proves).
- That all of a run's spend is on its rows, or on its key. Spend on a credential that bypassed the gateway is in no count.
- That a key's spend is the run's alone. The run holds its key, and anyone it hands the key to can spend on it until close or expiry. The count can read high, never low.
- That the gateway's prices are the catalog's.
- `exact` on a private repository on a plan with no branch protection. Its default branch cannot be protected, so `ref_protected` reads `"false"`, as runs 45108986156 and 45109004242 read it, and no attestation from it is taken. That is the true reading: anyone who can push to that branch can change the attesting workflow. Its rows read `windowed`. A private repository on a plan where a branch can be protected earns the grade.
- The pull request of a run whose token names none: `pull_request_target`, `merge_group`, a merged close, `push`, `workflow_dispatch` and the rest of [the events table](#the-pull-request). It stays the sender's statement.
- The head commit of a row that is not `exact`. A `pull_request` token names the merge commit, as run 45108986156 read it, so the head stays the sender's statement.
- That an environment's protection rules hold. GitHub's token does not state them ([OpenID Connect reference](https://docs.github.com/en/actions/reference/security/oidc), retrieved 2026-11-23).
- That a protected branch's code is honest. A writer who can push to it, or bypass its rules, can attest anything, as for merge facts.
- Any grade above `unattributed` for a row from GitLab. Its token names no merge request, and this contract takes it with a merge fact, a closure, a revert and a sweep alone.
- What another ledger's `exact` means here. A service the tenant runs states the tenant's own reading, as a self-hosted App attestation does.

## The merge fact

`PUT /merges/{merge_id}` sends one document per merged pull request. Rows say what a pull request's runs spent. A merge fact says when the pull request ended, so a reader can count merged pull requests and date what follows a merge.

### What it says

This pull request of this repository merged at this instant as this commit. The body is [`examples/MergeDocument.json`](examples/MergeDocument.json):

```json
{
  "repo": "github.com/example/widgets",
  "pull_request": 1482,
  "merged_at": "2026-11-21T10:07:52Z",
  "merge_commit_sha": "9f2c6e1ab47d03f58c1e7726d0b4a93e5f618c2d"
}
```

| Key                | Form                                                                                                                                                     |
| ------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `repo`             | Host and path, no scheme, as [`costroid/repo`](../../tags/v0.5/README.md) writes it, in lower case under [Letter case](#letter-case)                     |
| `pull_request`     | The number `costroid/pr` carries, as a JSON integer                                                                                                      |
| `merged_at`        | An instant in UTC, to the second                                                                                                                         |
| `merge_commit_sha` | The commit the merge put on the base branch: 40 or 64 lower-case hexadecimal characters. [From GitLab.com](#from-gitlabcom) says which one that is there |
| `opportunities`    | Optional. The savings opportunities the pull request says it acts on, under [the next section](#a-pull-requests-opportunities)                           |

A reader joins a merge fact to rows by the same strings: `repo` to the rows' `costroid/repo`, lower-cased under [Letter case](#letter-case), and `pull_request` to their `costroid/pr`.

No other key is read in this version, and a body with an unknown key answers `MERGE_FACT_INVALID`. `ref` is one such key: the stored fact's branch comes from the run token, never from the document, so [`examples/rejected/MergeDocument.MERGE_FACT_INVALID.ref-key.json`](examples/rejected/MergeDocument.MERGE_FACT_INVALID.ref-key.json) is refused. The pull request's last head is not in this version, because no reader uses it yet.

### A pull request's opportunities

A pull request can say which savings opportunities it acts on. A merge document then carries one more key, [`examples/MergeDocument.opportunities.json`](examples/MergeDocument.opportunities.json):

```json
{
  "repo": "github.com/example/widgets",
  "pull_request": 1482,
  "merged_at": "2026-11-21T10:07:52Z",
  "merge_commit_sha": "9f2c6e1ab47d03f58c1e7726d0b4a93e5f618c2d",
  "opportunities": [
    "3f6c2a8e-91d4-4b0f-a2e7-5c18d9b04e61",
    "b7d10c52-6e3a-4f98-8c41-0a92e5d73f16"
  ]
}
```

`opportunities` names each opportunity by the id its tenant's platform shows: 1 to 64 characters of `A-Z`, `a-z`, `0-9`, `.`, `_` and `-`. The array holds 1 to 8 ids, none twice. A pull request that names none sends no key, and an empty array is refused.

The sender reads the ids from the pull request's body and from no other place. Each is on a line of its own:

```text
Costroid-Opportunity: 3f6c2a8e-91d4-4b0f-a2e7-5c18d9b04e61
```

Nothing follows the id on its line but a carriage return. A body that is null names none. The sender reads the lines in the order written, drops a repeat, drops an id of another form with a warning, and sends the first eight, naming in its log any it leaves out. The line is the author's own text, and in a public repository anyone can read the id. The id grants nothing and names no figure.

The platform reads an id only within the tenant the token belongs to. An id that names nothing there, or an opportunity that takes no link now, links nothing and is not an error.

Two documents hold the same opportunities when they name the same ids, in any order. An absent key is the same only as an absent key. [`examples/MergeDocument.opportunities-in-another-order.json`](examples/MergeDocument.opportunities-in-another-order.json) is the same document as the one above.

The key proves no more than the fact's grade does. A verified fact proves that a run of this repository, on a protected branch, at this commit, sent it. The ids are what that run read from the host, as the pull request's number and instant are. They say what the author named, never that the change saved anything.

### The id and idempotence

From GitHub Actions the merge id is `<repository_id>-<pull_request>`, for example `903114-1482`, in the form the batch id has. From GitLab.com it is `gitlab-<project_id>-<merge request>`, for example `gitlab-61200345-318`, because GitHub and GitLab each number their own and two of the numbers can be equal. From a tenant's own GitLab the host stands in it too: `gitlab-<host hash>-<project_id>-<merge request>`, where the host hash is the first 12 hexadecimal digits of the SHA-256 of the host in lower case. `gitlab.example.com` gives `gitlab-b84e2e8ded4f-42-318`, [`examples/MergeId.gitlab-instance.json`](examples/MergeId.gitlab-instance.json). Another sender chooses an id unique within the tenant.

| Request                                                                        | Effect                                                                                                    |
| ------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------- |
| A new `merge_id`, for a `repo` and `pull_request` that hold no fact            | 201. Stores the fact                                                                                      |
| The same `merge_id`, a verified document over an `unverified` one              | 201. Replaces it, whether or not the two documents differ                                                 |
| The same `merge_id`, the same document, in any other case                      | 200. Changes nothing                                                                                      |
| The same `merge_id`, a different document of the same grade                    | 409 `MERGE_FACT_CONFLICT`, nothing stored. A pull request merges once                                     |
| The same `merge_id`, a different document of another grade over a verified one | 409 `MERGE_FACT_CONFLICT`, nothing stored                                                                 |
| Another `merge_id` for a `repo` and `pull_request` that already hold a fact    | 409 `MERGE_FACT_CONFLICT`, nothing stored. A sender that chooses its own ids cannot count one merge twice |

A verified document is one that would store `token_verified` or `instance_verified`. Neither of the two replaces the other.

"The same document" means equal values of the keys, not equal bytes: the platform compares parsed values, and `opportunities` as a set. A verified fact replaces an unverified one even when they differ, so a holder of the integration token cannot send a wrong fact first and block the true one. The same document sent without a run token over a verified fact answers 200, and the fact keeps its grade and its `ref`. `ref` is not a key of the document, so it takes no part in the comparison: a second verified send of the held document answers 200 and keeps the first `ref`.

The answer of a `PUT` that stores, of one that changes nothing, and of `GET` is the stored fact with its `run_identity`, `token_verified`, `instance_verified` or `unverified`, and its `ref`: the branch the run token named on a verified fact, and null on an `unverified` one. It holds `opportunities` as stored, [`examples/MergeFact.opportunities.json`](examples/MergeFact.opportunities.json), or no such key when the document had none.

### Who sends it, and what the run token proves

The recommended sender is a job on a push to the default branch, not a job on a pull request's `closed` event:

- GitHub runs a `pull_request` workflow "in the context of the merge commit", on the pull request's merge ref `refs/pull/<number>/merge` ([events reference](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows), retrieved 2026-11-21). The workflow file it runs carries the pull request's changes, so the pull request's author decides what its job sends. A push to the default branch runs the default branch's file.
- On a push, `GITHUB_SHA` is the "Tip commit pushed to the ref" (the same page), and the run token's `sha` claim is that commit, so the platform can hold `merge_commit_sha` to it.

The sender reads the pushed commit, asks the host which merged pull requests that commit closed, and sends one fact per pull request. A commit that closed none sends nothing. In releases after 1.0.0-alpha.26, Costroid's sender is `costroid merged`, run by a recipe on a push to the default branch with `id-token: write`.

`Costroid-Installation-Id` and `Costroid-Run-Token` are sent as on an export, and the run token has the same rows audience. The platform verifies it under [The run token](#the-run-token) and reads four more claims on this path, each a string: `sha`, `ref`, `ref_type` and `ref_protected`. `ref_protected` is `"true"` or `"false"`, the form the installation proofs read for a push, under [CI proof](#ci-proof). A claim of another type fails verification: [`examples/rejected/MergeRunTokenClaims.RUN_TOKEN_INVALID.ref-protected-as-a-boolean.json`](examples/rejected/MergeRunTokenClaims.RUN_TOKEN_INVALID.ref-protected-as-a-boolean.json) answers `RUN_TOKEN_INVALID`.

| Check                                                                                                                                                        | Answer                                             |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------- |
| The header is present and fails verification                                                                                                                 | 403 `RUN_TOKEN_INVALID`, nothing stored            |
| `repository_owner_id` is not the owner of the installation                                                                                                   | 403 `RUN_TOKEN_OWNER_MISMATCH`, nothing stored     |
| The header verifies, and `repo` is not `github.com/` and the token's `repository`, lower-cased under [Letter case](#letter-case)                             | 422 `MERGE_FACT_IDENTITY_MISMATCH`, nothing stored |
| The header verifies, and `merged_at` is more than 60 seconds after the token's `iat`                                                                         | 422 `MERGE_FACT_AFTER_RUN_TOKEN`, nothing stored   |
| The header verifies, and `sha` is not `merge_commit_sha`, `ref_type` is not `branch`, `ref` does not begin `refs/heads/`, or `ref_protected` is not `"true"` | Stored as `unverified`, `ref` null                 |
| The header verifies, `sha` is `merge_commit_sha`, `ref_type` is `branch`, `ref` begins `refs/heads/` and `ref_protected` is `"true"`                         | Stored as `token_verified`, with the token's `ref` |
| No header                                                                                                                                                    | Stored as `unverified`, `ref` null                 |

A run cannot know of a merge that came after it. So under a verified run token of any CI system, whatever grade it earns, a `merged_at` more than 60 seconds after its `iat` is refused, [`examples/MergeRefusal.MERGE_FACT_AFTER_RUN_TOKEN.json`](examples/MergeRefusal.MERGE_FACT_AFTER_RUN_TOKEN.json). The 60 seconds are the clock skew [The run token](#the-run-token) allows. This bounds the instant from above and proves no more of it: an earlier `merged_at` stays the word of the job. A fact without a run token has no such bound, and reads `unverified`.

One push can carry more than one merged pull request, as a merge queue's group does. The run token's `sha` is the tip of the push, so only the fact whose `merge_commit_sha` is the tip reads `token_verified`, and the others read `unverified`. That is an honest cause of an `unverified` fact. [`examples/MergeFact.merge-queue-group.json`](examples/MergeFact.merge-queue-group.json) is one.

A default branch that is not protected is another honest cause, beside the merge queue's. A run on it holds a token whose `ref_protected` is `"false"`, so every fact the repository sends reads `unverified`. [`examples/MergeRunTokenClaims.unprotected-branch.json`](examples/MergeRunTokenClaims.unprotected-branch.json) is such a token, and [`examples/MergeFact.unprotected-branch.json`](examples/MergeFact.unprotected-branch.json) is the fact it stores.

An `unverified` fact does not block the true one. When the same `merge_id` arrives under a token from a protected branch, [`examples/MergeRunTokenClaims.json`](examples/MergeRunTokenClaims.json), the `token_verified` fact replaces the `unverified` one by the rule that a verified fact replaces an unverified one. The answer is 201 with [`examples/MergeFact.protected-branch.json`](examples/MergeFact.protected-branch.json), whose `ref` is `refs/heads/main`.

The claims on a push were read from a real token: a recorded GitHub Actions run 44894920019 (2026-11-21) printed `event_name` `push`, `ref` `refs/heads/main`, `ref_type` `branch`, and `sha` equal to the pushed commit and to `github.sha`. A second recorded run, 44907953360 (2026-11-21), printed `ref_protected` as the string `"false"` on a branch that is not protected, and runs 45109326900 and 45109345722 (2026-11-23) printed the string `"true"` on a protected default branch. The claims of a `pull_request` `closed` run have not been read, and this contract does not rest on them: a fact sent from such a run reads `unverified` unless its token's `sha` is the merge commit and its `ref` a protected branch.

#### From GitLab.com

A job on GitLab.com sends its own ID token in the same header, which it asks for with [`id_tokens`](https://docs.gitlab.com/ci/yaml/#id_tokens) and the same rows audience in `aud`. The platform verifies it as it verifies a CI proof from GitLab.com: RS256 against GitLab's published keys, the issuer `https://gitlab.com`, this tenant's rows audience, and at most 600 seconds after `iat`, never past `exp`, with 60 seconds of clock skew. A self-managed GitLab has an issuer of its own, and under a `gitlab-namespace:` installation its token answers `RUN_TOKEN_INVALID`.

These claims stand where GitHub's do ([ID token reference](https://docs.gitlab.com/ci/secrets/id_token_authentication/), retrieved 2026-12-23):

| What is read                           | GitHub Actions                                           | GitLab.com                                                              |
| -------------------------------------- | -------------------------------------------------------- | ----------------------------------------------------------------------- |
| The owner of the installation          | `repository_owner_id`, for `github:` and `github-owner:` | `namespace_id`, for `gitlab-namespace:`                                 |
| The document's `repo`                  | `github.com/` and `repository`                           | `gitlab.com/` and `project_path`                                        |
| The document's `merge_commit_sha`      | `sha`                                                    | `sha`                                                                   |
| The kind of ref                        | `ref_type` is `branch`                                   | The same                                                                |
| The branch, stored in the fact's `ref` | `ref`, which begins `refs/heads/`                        | `ref_path`, which begins `refs/heads/`. GitLab's `ref` is the bare name |
| Protected                              | `ref_protected` is the string `"true"`                   | `ref_protected` is the string `"true"` or the boolean `true`            |
| What started the run                   | Not read                                                 | `pipeline_source` is `push`                                             |

The table of checks above holds with these claims in place of GitHub's:

- A token without `namespace_id` or `project_path`, or with a claim of another type than a string, fails verification, `RUN_TOKEN_INVALID`. `ref_protected` is the exception: every value but the two in the table, of any type, says that the branch is not protected.
- `namespace_id` is the installation's number, and the installation is a `gitlab-namespace:`. Any other answers `RUN_TOKEN_OWNER_MISMATCH`, an installation of GitHub's with the same number included. A run token from GitHub Actions under a `gitlab-namespace:` installation answers the same.
- `repo` is `gitlab.com/` and `project_path`, lower-cased whole. Any other answers `MERGE_FACT_IDENTITY_MISMATCH`.
- `merged_at` is held to `iat` as it is under GitHub's token.
- A token that meets the last five rows of the table stores the fact as `token_verified`, with `ref_path` as its `ref`. Any other verified token stores it as `unverified`, with `ref` null.

[`examples/GitLabMergeRunTokenClaims.json`](examples/GitLabMergeRunTokenClaims.json) is such a token, and [`examples/MergeFact.gitlab.json`](examples/MergeFact.gitlab.json) is the fact it stores.

`pipeline_source` is read because the pipeline of a merge request runs the file of its source branch. In a project that merges by fast-forward, the commit such a pipeline ran at can become the tip of the base branch. Without the rule, an author whose source branch is protected could prove a fact from a file nobody has reviewed. A pipeline that a push started runs the file of the branch it was pushed to.

`merge_commit_sha` is the merge request's own `merge_commit_sha`. Where that is null it is its `squash_commit_sha`, and where both are null its `sha`, the head of its source branch: a merge by fast-forward makes no commit of its own.

GitLab's reference shows `ref_protected` as a string in its example and says no more of its type. No token of GitLab.com has been read for this contract, so both forms are taken.

A token lives as long as its job's timeout, so the window of 600 seconds is what ends its use. Send the fact from a job that does nothing else.

#### From a GitLab the tenant runs

A job on a tenant's own GitLab sends its ID token in the same header, under the `gitlab-instance:` installation of its host. The platform verifies it against what the tenant stated for that server, and against nothing it fetched:

| Check, in this order                                                                                                                                         | Answer                                                             |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------ |
| The token's `iss` is GitHub's or GitLab.com's                                                                                                                | Verified as that issuer's, and then 403 `RUN_TOKEN_OWNER_MISMATCH` |
| `iss` is not the stated issuer, compared character for character, or the token's `kid` is not one of the stated keys, or no key is stated                    | 403 `RUN_TOKEN_KEY_UNKNOWN`, nothing stored                        |
| The signature, the audience, the window or a claim's type fails                                                                                              | 403 `RUN_TOKEN_INVALID`, nothing stored                            |
| `repo` is not the stated host, `/` and `project_path`, lower-cased whole                                                                                     | 422 `MERGE_FACT_IDENTITY_MISMATCH`, nothing stored                 |
| `merged_at` is more than 60 seconds after the token's `iat`                                                                                                  | 422 `MERGE_FACT_AFTER_RUN_TOKEN`, nothing stored                   |
| `sha` is `merge_commit_sha`, `ref_type` is `branch`, `ref_path` begins `refs/heads/`, `ref_protected` is `"true"` or `true`, and `pipeline_source` is `push` | Stored as `instance_verified`, with `ref_path` as its `ref`        |
| Any other verified token                                                                                                                                     | Stored as `unverified`, `ref` null                                 |

The rules for each claim are the ones [From GitLab.com](#from-gitlabcom) states, with one difference. `namespace_id` is not read, because the installation is the whole server. The signature is RS256, the audience is this tenant's rows audience, and the window is 600 seconds. [`examples/GitLabInstanceRunTokenClaims.json`](examples/GitLabInstanceRunTokenClaims.json) is such a token, and [`examples/MergeFact.gitlab-instance.json`](examples/MergeFact.gitlab-instance.json) is the fact it stores.

The issuer is not always `https://` and the host. A server can run on a port or under a path, and its administrator can state another issuer with [`ci_id_tokens_issuer_url`](https://docs.gitlab.com/ci/secrets/id_token_authentication/) (retrieved 2026-12-23). So the issuer is stated beside the host, and the host alone is what `repo` is held to.

`RUN_TOKEN_KEY_UNKNOWN` has a code of its own because its cure is the tenant's: the server's signing key changed, or nobody has stated it. A sender that meets it sends the document again without the run token, so the fact is stored `unverified`, and says in its log that the keys on the platform's page need stating. Once they are, the same document under a run token replaces the `unverified` fact.

`instance_verified` is a grade of its own for one reason. No tenant controls the key GitHub or GitLab.com signs with, and a tenant does control its own server's.

#### The test vectors

`examples/MergeRunCase.*.json` and `examples/rejected/MergeRunCase.*.json` are test vectors for the run token on this path, from every host. Each states what one request sees once the token's signature, window and audience verify: the installation and its owner, the claims, or null for a request without the header, the document, and the answer. Under a `gitlab-instance:` installation it states as well the issuer and the key ids the tenant stated, and the token's `kid`. `scripts/validate.mjs` runs them. An implementation runs the same files.

#### What the run token proves

A `token_verified` fact proves that a run of this repository, on a protected branch, at this commit, sent it. It proves nothing about `pull_request` or `merged_at`. The sender reads both from the host, and the platform checks one thing of them, that `merged_at` is not after the run token: a `token_verified` fact does not prove that the commit closed this pull request, or when.

An `instance_verified` fact says the same of a run on the tenant's own server, on that server's word. Whoever administers the server, or holds its signing key, can make it say anything. The fact is worth what the tenant's control of its server is worth, and a reader shows the two grades apart.

#### What the grade costs

The grade needs a protected branch because a branch other than the default runs its own copy of the workflow file. Without that claim, anyone who can push a branch could send a fact that reads as verified. The rule has two costs.

- A repository whose default branch is not protected gets only `unverified` merge facts.
- A protected branch that is not the default still passes. `ref_protected` says that the branch is protected, not that it is the default.

That is why the fact stores its branch in `ref`, and a reader shows it.

### How a reader counts merged pull requests

A count of merged pull requests counts every stored fact whose `merged_at` falls in the period, of every grade. A merge fact outranks a closure of the same pull request, under [The closure](#the-closure). It states how many of them are `token_verified` and how many `instance_verified`, never as one number, and into which branch, from `ref`. The platform infers no default branch: it never takes a `ref` to be one.

### The scope

`merges:write` allows `PUT` and `GET /merges/{merge_id}`, and every path of [The closure](#the-closure), [The sweep](#the-sweep) and [The revert](#the-revert). `GET` answers the stored document with its `run_identity` and `ref`, and an id this tenant does not hold answers 404 `MERGE_FACT_NOT_FOUND`, `"This tenant holds no such merge_id."`, [`examples/MergeRefusal.MERGE_FACT_NOT_FOUND.json`](examples/MergeRefusal.MERGE_FACT_NOT_FOUND.json).

### Refusals

A request is refused before anything is stored.

| Code                                  | Status | Meaning                                                                                                                                                                                        |
| ------------------------------------- | ------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `AUTH_TOKEN_INVALID`                  | 401    | The token is absent, unknown, expired or revoked                                                                                                                                               |
| `AUTH_TOKEN_SCOPE`                    | 403    | The token lacks `merges:write`                                                                                                                                                                 |
| `RUN_TOKEN_INVALID`                   | 403    | The run token fails verification, or a claim this path reads has a type it does not take                                                                                                       |
| `RUN_TOKEN_KEY_UNKNOWN`               | 403    | Under a `gitlab-instance:` installation, the token's issuer or its key is not one stated for that server                                                                                       |
| `RUN_TOKEN_OWNER_MISMATCH`            | 403    | The run token names another owner than the installation                                                                                                                                        |
| `MERGE_FACT_NOT_FOUND`                | 404    | This tenant holds no such `merge_id`, on `GET`                                                                                                                                                 |
| `NOT_FOUND`                           | 404    | The platform does not mount this version                                                                                                                                                       |
| `INSTALLATION_NOT_BOUND`              | 409    | This tenant holds no active binding of the installation, including a revoked or displaced one                                                                                                  |
| `MERGE_FACT_CONFLICT`                 | 409    | The merge id, or the pull request, holds a different document                                                                                                                                  |
| `MERGE_FACT_IDENTITY_MISMATCH`        | 422    | A verified run token names another repository than `repo`, compared in lower case                                                                                                              |
| `MERGE_FACT_AFTER_RUN_TOKEN`          | 422    | `merged_at` is more than 60 seconds after a verified run token's `iat`                                                                                                                         |
| `MERGE_FACT_INVALID`                  | 422    | A key is missing, unknown or of the wrong form, or the body is too large, not UTF-8 or not a JSON object. `ref` is an unknown key, and a `repo` with an upper-case letter is of the wrong form |
| `QUOTA_MERGES_PER_DAY`                | 429    | The fact would pass `merges_per_day`                                                                                                                                                           |
| `INSTALLATION_PROOF_KEYS_UNAVAILABLE` | 503    | The issuer's key set cannot be read. Retry inside the run token's window                                                                                                                       |

`MERGE_FACT_INVALID` answers `"A key is missing, unknown or of the wrong form."`, [`examples/MergeRefusal.MERGE_FACT_INVALID.wrong-form.json`](examples/MergeRefusal.MERGE_FACT_INVALID.wrong-form.json), for every one of its causes, a body that is too large, not UTF-8 or not a JSON object included.

Each merge path answers one 400, `TOOL_INPUT_INVALID`, with one sentence. `PUT` answers `"The merge id in the path is malformed, or Costroid-Installation-Id is missing or malformed, including when a Costroid-Run-Token is sent without it."`, [`examples/Error.merge-write-input.json`](examples/Error.merge-write-input.json). `GET` answers `"The merge id in the path is malformed."`, [`examples/Error.merge-read-input.json`](examples/Error.merge-read-input.json).

## The closure

`PUT /closures/{closure_id}` sends one document per pull request that closed without a merge. A merge fact says a pull request merged. A closure says it ended another way. A pull request with neither is still open, or its end has not been sent, and a reader counts it as pending, never as unmerged.

### What it says

This pull request of this repository closed without a merge at this instant. The body is [`examples/ClosureDocument.json`](examples/ClosureDocument.json):

```json
{
  "repo": "github.com/example/widgets",
  "pull_request": 1483,
  "closed_at": "2026-12-06T14:20:11Z"
}
```

| Key            | Form                                                                                          |
| -------------- | --------------------------------------------------------------------------------------------- |
| `repo`         | As on a merge fact: host and path, no scheme, in lower case under [Letter case](#letter-case) |
| `pull_request` | The number `costroid/pr` carries, as a JSON integer                                           |
| `closed_at`    | The instant the host states the pull request closed, in UTC, to the second                    |

A reader joins a closure to rows as it joins a merge fact. No other key is read in this version, and a body with an unknown key answers `CLOSURE_INVALID`. `ref` is one such key, as on a merge fact: [`examples/rejected/ClosureDocument.CLOSURE_INVALID.ref-key.json`](examples/rejected/ClosureDocument.CLOSURE_INVALID.ref-key.json). The pull request's head commit is not in this version, because no reader uses it.

### The id and idempotence

From GitHub Actions the closure id is `<repository_id>-<pull_request>`, for example `903114-1483`, the form a merge id has. From GitLab.com it is `gitlab-<project_id>-<merge request>`, for example `gitlab-61200345-321`, as its merge id is, and from a tenant's own GitLab the host stands in it as it does there. Another sender chooses an id unique within the tenant. A pull request holds one closure.

| Request                                                                                                 | Effect                                                           |
| ------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------- |
| Any `PUT`, for a pull request that holds a merge fact                                                   | 409 `CLOSURE_MERGED`, nothing stored                             |
| A new `closure_id`, for a pull request that holds no closure                                            | 201. Stores it                                                   |
| Another `closure_id` for a pull request that holds a closure                                            | 409 `CLOSURE_CONFLICT`, nothing stored                           |
| The same `closure_id`, the same `closed_at`, a `token_verified` document over an `unverified` one       | 201. Replaces it                                                 |
| The same `closure_id`, the same document, in any other case                                             | 200. Changes nothing                                             |
| The same `closure_id`, a later `closed_at`, at the held grade or higher                                 | 201. Replaces it: the pull request was reopened and closed again |
| The same `closure_id`, a later `closed_at` at a lower grade, or an earlier `closed_at`                  | 409 `CLOSURE_CONFLICT`, nothing stored                           |
| `DELETE`, of a closure the tenant holds, at its grade or higher                                         | 204. Withdraws it: the pull request was reopened                 |
| `DELETE` without a run token that would store a `token_verified` closure, of a `token_verified` closure | 409 `CLOSURE_HELD`, nothing removed                              |
| `DELETE` of a `closure_id` the tenant does not hold                                                     | 404 `CLOSURE_NOT_FOUND`. A sender reads it as done               |

The checks run in the order of the table. "The same document" means equal values, not equal bytes. A verified closure replaces an unverified one, so a holder of the integration token cannot send a wrong closure first and block the true one. A closure never replaces a later one: a pull request that closed, was reopened and closed again holds its last close. `examples/ClosureCase.*.json` are the table's test vectors, and `examples/rejected/ClosureCase.*.json` its refusals.

A pull request merges once and never closes without a merge after it, so a closure for a pull request that holds a merge fact is refused. A merge fact sent for a pull request that holds a closure is stored as [The merge fact](#the-merge-fact) says: the pull request was reopened and merged before its closure was withdrawn. **A reader takes the merge.** A pull request with a merge fact is merged, whatever closure it also holds.

The answer of a `PUT` that stores, of one that changes nothing, and of `GET` is the stored closure with its `run_identity` and its `ref`.

### Finding the closures to withdraw

`GET /closures?repo=<repo>&pull_requests=<n>,<n>,…` names from 1 to 100 pull requests of one repository and answers each of them that holds a closure, in the order of its number, [`examples/ClosureList.json`](examples/ClosureList.json). A pull request that holds none is left out. A sender asks it with the open pull requests it has read, and withdraws each closure it is answered.

### Who sends it, and what the run token proves

The sender is the job that sends merge facts, on a push to the default branch or on a schedule. It lists the repository's closed pull requests, newest change first, and sends a closure for each that has no merge. It lists the open ones the same way and withdraws a closure from each that holds one. It never runs on a pull request's own event, because that event runs the pull request's own workflow file. In releases after 1.0.0-alpha.48, Costroid's sender is `costroid merged`.

A run on a schedule is graded by the same table as a run on a push. This contract does not yet cite a recorded schedule run's token, so it claims no more than that: the closures of a schedule run carry the grade its token earns.

`Costroid-Installation-Id` and `Costroid-Run-Token` are sent as on a merge fact, with the same rows audience. The platform verifies the run token under [The run token](#the-run-token) and reads three more claims, each a string: `ref`, `ref_type` and `ref_protected`. It does not read `sha`, because no commit belongs to a close.

| Check                                                                                                                            | Answer                                             |
| -------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------- |
| The header is present and fails verification                                                                                     | 403 `RUN_TOKEN_INVALID`, nothing stored            |
| `repository_owner_id` is not the owner of the installation                                                                       | 403 `RUN_TOKEN_OWNER_MISMATCH`, nothing stored     |
| The header verifies, and `repo` is not `github.com/` and the token's `repository`, lower-cased under [Letter case](#letter-case) | 422 `CLOSURE_IDENTITY_MISMATCH`, nothing stored    |
| The header verifies, and `closed_at` is more than 60 seconds after the token's `iat`                                             | 422 `CLOSURE_AFTER_RUN_TOKEN`, nothing stored      |
| The header verifies, and `ref_type` is not `branch`, `ref` does not begin `refs/heads/`, or `ref_protected` is not `"true"`      | Stored as `unverified`, `ref` null                 |
| The header verifies, `ref_type` is `branch`, `ref` begins `refs/heads/` and `ref_protected` is `"true"`                          | Stored as `token_verified`, with the token's `ref` |
| No header                                                                                                                        | Stored as `unverified`, `ref` null                 |

On `DELETE` the repository compared is the stored closure's, and no instant is.

A `closed_at` is held to the run token's `iat` as a `merged_at` is, [`examples/ClosureRefusal.CLOSURE_AFTER_RUN_TOKEN.json`](examples/ClosureRefusal.CLOSURE_AFTER_RUN_TOKEN.json). A pull request can close while the sending job runs. A job on GitHub sends that close under a token it asks for afterwards. A job on GitLab has one token from its start, so it leaves the close to the next run, and its sweep ends no later than its token's `iat`. The platform holds a sweep's `to` to its own clock, under [The sweep](#the-sweep), and not to the token.

#### A closure, a revert and a sweep from GitLab.com

A job on GitLab.com sends its own ID token with a closure, a revert, a withdrawal of either and a sweep. The platform verifies it as [From GitLab.com](#from-gitlabcom) says for a merge fact, under a `gitlab-namespace:` installation, and the table above holds with the claims read there in place of GitHub's, with two differences:

- `sha` is not read, as it is not read from GitHub.
- `pipeline_source` is `push`, `schedule` or `web`, a pipeline somebody started on GitLab's own page. Any other verified token stores the statement as `unverified`.

So a statement is `token_verified` when `ref_type` is `branch`, `ref_path` begins `refs/heads/`, `ref_protected` is `"true"` or `true`, and `pipeline_source` is one of the three, and its `ref` is `ref_path`. `namespace_id` of another number than the installation's answers `RUN_TOKEN_OWNER_MISMATCH`, and a `repo` that is not `gitlab.com/` and `project_path`, lower-cased whole, answers `CLOSURE_IDENTITY_MISMATCH`, or `REVERT_IDENTITY_MISMATCH` on a revert and `SWEEP_IDENTITY_MISMATCH` on a sweep. [`examples/GitLabClosureRunTokenClaims.json`](examples/GitLabClosureRunTokenClaims.json) is such a token.

A merge fact holds to `push` alone, because its token must name the pushed commit. A closure names no commit, nor does a revert, and each of the three starts the file of the protected branch itself, which a person who may push to that branch, or run pipelines on it, chose. The pipeline of a merge request runs the file of its source branch, so its token never verifies a closure of its own merge request.

A closure, a revert or a sweep from a tenant's own GitLab goes without a run token in this version, and reads `unverified`.

`examples/ClosureRunCase.*.json` and `examples/rejected/ClosureRunCase.*.json` are test vectors for the run token of a closure, a revert and a sweep, from both hosts, as `MergeRunCase` is for a merge fact. `scripts/validate.mjs` runs them. An implementation runs the same files.

A `token_verified` closure proves that a run of this repository, on a protected branch, sent it. It proves nothing about which pull request closed, when, or that it did not merge. The sender reads all three from the host, and the platform checks one thing of them, that `closed_at` is not after the run token. That is less than a `token_verified` merge fact proves, which also names its commit.

### Refusals

A request is refused before anything is stored or removed.

| Code                                  | Status | Meaning                                                                                                  |
| ------------------------------------- | ------ | -------------------------------------------------------------------------------------------------------- |
| `AUTH_TOKEN_INVALID`                  | 401    | The token is absent, unknown, expired or revoked                                                         |
| `AUTH_TOKEN_SCOPE`                    | 403    | The token lacks `merges:write`                                                                           |
| `RUN_TOKEN_INVALID`                   | 403    | The run token fails verification, or a claim this path reads is not a string                             |
| `RUN_TOKEN_OWNER_MISMATCH`            | 403    | The run token names another owner than the installation                                                  |
| `CLOSURE_NOT_FOUND`                   | 404    | This tenant holds no such `closure_id`, on `GET` or `DELETE`                                             |
| `NOT_FOUND`                           | 404    | The platform does not mount this version                                                                 |
| `INSTALLATION_NOT_BOUND`              | 409    | This tenant holds no active binding of the installation, including a revoked or displaced one            |
| `CLOSURE_CONFLICT`                    | 409    | The closure id, or the pull request, holds a closure this document may not replace                       |
| `CLOSURE_MERGED`                      | 409    | The pull request holds a merge fact, so it did not close without a merge                                 |
| `CLOSURE_HELD`                        | 409    | A `token_verified` closure is withdrawn only under a run token that would store one                      |
| `CLOSURE_IDENTITY_MISMATCH`           | 422    | A verified run token names another repository than `repo`, compared in lower case                        |
| `CLOSURE_AFTER_RUN_TOKEN`             | 422    | `closed_at` is more than 60 seconds after a verified run token's `iat`                                   |
| `CLOSURE_INVALID`                     | 422    | A key is missing, unknown or of the wrong form, or the body is too large, not UTF-8 or not a JSON object |
| `QUOTA_CLOSURES_PER_DAY`              | 429    | The closure would pass `closures_per_day`                                                                |
| `INSTALLATION_PROOF_KEYS_UNAVAILABLE` | 503    | The issuer's key set cannot be read. Retry inside the run token's window                                 |

`CLOSURE_INVALID` answers `"A key is missing, unknown or of the wrong form."`, [`examples/ClosureRefusal.CLOSURE_INVALID.json`](examples/ClosureRefusal.CLOSURE_INVALID.json), for every one of its causes.

Each closure path answers one 400, `TOOL_INPUT_INVALID`, with one sentence. `PUT` and `DELETE` answer `"The closure id in the path is malformed, or Costroid-Installation-Id is missing or malformed, including when a Costroid-Run-Token is sent without it."`, [`examples/Error.closure-write-input.json`](examples/Error.closure-write-input.json). `GET /closures/{closure_id}` answers `"The closure id in the path is malformed."`, [`examples/Error.closure-read-input.json`](examples/Error.closure-read-input.json). `GET /closures` answers `"repo is missing or of the wrong form, or pull_requests is missing, holds more than 100 numbers, or holds one that is not a pull request number."`, [`examples/Error.closure-list-input.json`](examples/Error.closure-list-input.json).

## The sweep

A missing merge fact means only that none was sent. A missing closure would read the same way, and a reader could not tell "nothing closed" from "nobody sent closures". The sweep tells them apart.

`PUT /sweeps/{sweep_id}` states that every pull request of one repository that closed without a merge from `from`, included, to `to`, excluded, has been sent, and every one reopened in that time withdrawn. The body is [`examples/SweepDocument.json`](examples/SweepDocument.json):

```json
{
  "repo": "github.com/example/widgets",
  "from": "2026-11-22T03:17:00Z",
  "to": "2026-12-06T03:17:04Z"
}
```

`to` is the instant the sender read the host. `from` is before `to`, and the two are at most 400 days apart. `to` is not more than 300 seconds after the platform's clock. Any other body answers `SWEEP_INVALID`.

One more key is read, and it can be left out. `"reverts": true` states as much of [the reverts](#the-revert): every revert that a pull request merged in the span states has been sent, and every one that such a pull request no longer states withdrawn, [`examples/SweepDocument.with-reverts.json`](examples/SweepDocument.with-reverts.json). Without the key the sweep says nothing of reverts. No other value is taken, so there is one way to say nothing. No other key is read.

A sender sends it after every closure and withdrawal of the span was stored, and never otherwise. A closure the platform answered `CLOSURE_MERGED` or `CLOSURE_NOT_FOUND` counts as sent. A sender that could not send or withdraw a revert, or could not read what a pull request states, leaves `reverts` out and sends the sweep of the closures. If a sender stopped reading the host before it reached `from`, it sends the sweep with the oldest instant it reached as `from`, so the statement stays true and covers less.

From GitHub Actions the sweep id is `<repository_id>-<run_id>-<run_attempt>`. From GitLab.com it is `gitlab-<project_id>-<pipeline_id>-<job_id>`, because GitLab gives a job that runs again an id of its own and no attempt. From a tenant's own GitLab the first 12 hexadecimal digits of the SHA-256 of the host stand before the project, as in its merge id. The same document under the same `sweep_id` answers 200 and changes nothing, unless it is `token_verified` over an `unverified` one, which replaces it with 201. Another document under the same `sweep_id` answers 409 `SWEEP_CONFLICT`. The run token is read as on a closure, and a sweep is graded the same way.

### How a reader reads closures

A reader counts a pull request as closed without a merge in a span when it holds a closure whose `closed_at` falls in the span and no merge fact. It knows that count is whole only for the instants that stored sweeps of that repository cover. For the rest of the span it states that the closures were not swept, and it never reads their absence as "none closed". It states how many closures and sweeps are `token_verified`, and into which branch, as it does for merge facts.

### Refusals of a sweep

| Code                                  | Status | Meaning                                                                                                                                                                      |
| ------------------------------------- | ------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `AUTH_TOKEN_INVALID`                  | 401    | The token is absent, unknown, expired or revoked                                                                                                                             |
| `AUTH_TOKEN_SCOPE`                    | 403    | The token lacks `merges:write`                                                                                                                                               |
| `RUN_TOKEN_INVALID`                   | 403    | The run token fails verification, or a claim this path reads is not a string                                                                                                 |
| `RUN_TOKEN_OWNER_MISMATCH`            | 403    | The run token names another owner than the installation                                                                                                                      |
| `SWEEP_NOT_FOUND`                     | 404    | This tenant holds no such `sweep_id`, on `GET`                                                                                                                               |
| `NOT_FOUND`                           | 404    | The platform does not mount this version                                                                                                                                     |
| `INSTALLATION_NOT_BOUND`              | 409    | This tenant holds no active binding of the installation, including a revoked or displaced one                                                                                |
| `SWEEP_CONFLICT`                      | 409    | The sweep id holds a different document                                                                                                                                      |
| `SWEEP_IDENTITY_MISMATCH`             | 422    | A verified run token names another repository than `repo`, compared in lower case                                                                                            |
| `SWEEP_INVALID`                       | 422    | A key is missing, unknown or of the wrong form, `from` is not before `to`, the two are more than 400 days apart, or `to` is more than 300 seconds after the platform's clock |
| `QUOTA_SWEEPS_PER_DAY`                | 429    | The sweep would pass `sweeps_per_day`                                                                                                                                        |
| `INSTALLATION_PROOF_KEYS_UNAVAILABLE` | 503    | The issuer's key set cannot be read. Retry inside the run token's window                                                                                                     |

`PUT` answers one 400, `TOOL_INPUT_INVALID`, `"The sweep id in the path is malformed, or Costroid-Installation-Id is missing or malformed, including when a Costroid-Run-Token is sent without it."`, [`examples/Error.sweep-write-input.json`](examples/Error.sweep-write-input.json). `GET` answers `"The sweep id in the path is malformed."`, [`examples/Error.sweep-read-input.json`](examples/Error.sweep-read-input.json).

## The revert

`PUT /reverts/{revert_id}` sends one document for each pair of merged pull requests of which one reverted the other. A merge fact stays true after a revert: the pull request did merge. The revert stands beside it, so a reader can say how much of the merged work was reverted, and what that work cost.

### What a revert says

This pull request says of itself that it reverts that one, and it merged at this instant. The body is [`examples/RevertDocument.json`](examples/RevertDocument.json):

```json
{
  "repo": "github.com/example/widgets",
  "pull_request": 1482,
  "reverted_by": 1490,
  "reverted_at": "2026-12-05T09:12:40Z",
  "stated_in": "description"
}
```

| Key | Form |
| --- | ---- |
| `repo` | As on a merge fact: host and path, no scheme, in lower case under [Letter case](#letter-case) |
| `pull_request` | The number of the merged pull request that was reverted, as a JSON integer |
| `reverted_by` | The number of the pull request that reverted it, another one of the same repository |
| `reverted_at` | The instant the host states that `reverted_by` merged, in UTC, to the second |
| `stated_in` | `description`, or `commit` for the message of one of its commits |

A body with an unknown key answers `REVERT_INVALID`, and so does a pull request that reverts itself.

**It is the reverting pull request's own word.** Neither the sender nor the platform compares the code before and after, so a reader says "reverted by 1490, as its description says" and never that the change was undone. The author of a merged pull request can edit its description later, and in a public repository the author can be anybody whose pull request was merged. Such an edit can mark another pull request that shares files with it. It moves no count of merged pull requests, no share and no cost, and it names the pull request that says so.

### What the sender takes for a revert

A sender takes the words that git, GitHub and GitLab write by themselves, and guesses nothing from a title or from the code:

| Where | The line |
| ----- | -------- |
| The description | `Reverts example/widgets#1482` or `Reverts #1482`, as GitHub's Revert button writes it |
| The description | `This reverts merge request !1482`, as GitLab's writes it |
| The description | `This reverts commit <sha>`, as `git revert` writes it |
| The message of a commit, where the title begins `Revert` or `Reapply` | `This reverts commit <sha>` or `This reverts merge request !1482` |

A commit stands for a pull request when the pull request merged as that commit, or when the reverting pull request names every one of its commits. A pull request that reverts some of another's commits, or says that it reverts it in part, reverts nothing here. The sender sends no revert whose `reverted_by` merged before `pull_request` did.

On GitHub the sender also reads the files both pull requests changed, and sends the revert only where the reverting one changes at least half of the files of the other. A job on GitLab cannot do so: its token lists neither the diff nor the commits of a merge request ([fine-grained permissions of the job token](https://docs.gitlab.com/ci/jobs/fine_grained_permissions/), retrieved 2026-12-29). So no check of the files stands behind a revert from GitLab, only the message of the commit it merged as is read there, and a reader says so beside its figures.

A revert pushed to the branch with no pull request, and one made by hand without those words, is not sent. In releases after 1.0.0-alpha.77, Costroid's sender is `costroid merged`.

### The revert's id and idempotence

From GitHub Actions the revert id is `<repository_id>-<reverted_by>-<pull_request>`, for example `903114-1490-1482`. From GitLab.com it is `gitlab-<project_id>-<reverted_by>-<pull_request>`, for example `gitlab-61200345-321-318`, and from a tenant's own GitLab the host stands in it as it does in a merge id. Another sender chooses an id unique within the tenant. A pair of pull requests holds one revert, and one `reverted_by` at most 20.

| Request | Effect |
| ------- | ------ |
| Any `PUT`, for a pair that another `revert_id` holds | 409 `REVERT_CONFLICT`, nothing stored |
| A new `revert_id`, for a `reverted_by` that holds 20 reverts | 409 `REVERT_LIMIT`, nothing stored |
| A new `revert_id` in any other case | 201. Stores it |
| The same `revert_id` for another pair | 409 `REVERT_CONFLICT`, nothing stored |
| The same `revert_id`, the same document, a `token_verified` one over an `unverified` one | 201. Replaces it |
| The same `revert_id`, the same document, in any other case | 200. Changes nothing |
| The same `revert_id` and pair, another `stated_in` or `reverted_at`, at the held grade or higher | 201. Replaces it |
| The same `revert_id` and pair, another `stated_in` or `reverted_at`, at a lower grade | 409 `REVERT_CONFLICT`, nothing stored |
| `DELETE`, of a revert the tenant holds, at its grade or higher | 204. Withdraws it: the pull request no longer states it |
| `DELETE` without a run token that would store a `token_verified` revert, of a `token_verified` revert | 409 `REVERT_HELD`, nothing removed |
| `DELETE` of a `revert_id` the tenant does not hold | 404 `REVERT_NOT_FOUND`. A sender reads it as done |

The checks run in the order of the table, and "the same document" means equal values. `examples/RevertCase.*.json` are the table's test vectors, and `examples/rejected/RevertCase.*.json` its refusals. The platform takes a revert whose `pull_request` holds no merge fact, because that one can have merged before the first fact was sent.

A pull request that states more than 20 is sent with the 20 of the highest numbers, and the sender withdraws before it sends, so it meets no `REVERT_LIMIT`.

### Finding the reverts to withdraw

`GET /reverts?repo=<repo>&reverted_by=<n>,<n>,…` names from 1 to 100 reverting pull requests of one repository and answers each revert they state, in the order of `reverted_by` and then of `pull_request`, [`examples/RevertList.json`](examples/RevertList.json). A sender asks it with the merged pull requests it has read, and withdraws each revert that the pull request no longer states.

A wrong revert is taken back where it was written. Correct the description, or the title where the line stands in a commit. Both hosts date a pull request by its last edit, a merged one too, so the next sweep that reads it finds the line gone and withdraws the revert.

### Who sends a revert

The sender, `Costroid-Installation-Id`, `Costroid-Run-Token` and the grade are those of [The closure](#who-sends-it-and-what-the-run-token-proves-1), on GitHub and on GitLab. In its table `REVERT_IDENTITY_MISMATCH` and `REVERT_AFTER_RUN_TOKEN` stand for the closure's codes, and `reverted_at` for `closed_at`. A `token_verified` revert proves that a run of this repository, on a protected branch, sent it. It proves nothing about what the pull request says.

### How a reader reads reverts

- **A pull request stands reverted** when a revert names it, dated after its merge, and that revert itself stands. A revert stands until a pull request that merged after it reverted the one that made it. So a revert of a revert brings the work back, and a third takes it away again.
- **It counts once**, whatever number of pull requests reverted it, and so does its cost.
- **The day it counts on is the day it merged.** "2 of 5 merged pull requests were reverted" is about the pull requests that merged in a span, whenever they were reverted, so the cost of the reverted ones is a part of the cost of the merged ones beside it. A reader changes neither the count of merged pull requests nor their cost.
- **It is known only as far as the sweeps go.** The sweeps with `reverts` have to cover the whole span. A reader reads on from there to the end of the sweeps that follow without a gap, and says to which instant it read. A revert at or after that instant is not read. Where no sweep with `reverts` covers a part of the span, the reader says that it is not known, and never "none reverted". An answer about a past span can change, because a pull request can be reverted later.
- **It ranks nobody.** Why a pull request was reverted is not in this contract.

`examples/RevertReadCase.*.json` are test vectors for the first two and the fourth. `scripts/validate.mjs` runs them, and an implementation runs the same files.

### Refusals of a revert

A request is refused before anything is stored or removed.

| Code | Status | Meaning |
| --- | --- | --- |
| `AUTH_TOKEN_INVALID` | 401 | The token is absent, unknown, expired or revoked |
| `AUTH_TOKEN_SCOPE` | 403 | The token lacks `merges:write` |
| `RUN_TOKEN_INVALID` | 403 | The run token fails verification, or a claim this path reads is not a string |
| `RUN_TOKEN_OWNER_MISMATCH` | 403 | The run token names another owner than the installation |
| `REVERT_NOT_FOUND` | 404 | This tenant holds no such `revert_id`, on `GET` or `DELETE` |
| `NOT_FOUND` | 404 | The platform does not mount this version |
| `INSTALLATION_NOT_BOUND` | 409 | This tenant holds no active binding of the installation, including a revoked or displaced one |
| `REVERT_CONFLICT` | 409 | The revert id, or the pair of pull requests, holds a revert this document may not replace |
| `REVERT_LIMIT` | 409 | The reverting pull request holds 20 other reverts |
| `REVERT_HELD` | 409 | A `token_verified` revert is withdrawn only under a run token that would store one |
| `REVERT_IDENTITY_MISMATCH` | 422 | A verified run token names another repository than `repo`, compared in lower case |
| `REVERT_AFTER_RUN_TOKEN` | 422 | `reverted_at` is more than 60 seconds after a verified run token's `iat` |
| `REVERT_INVALID` | 422 | A key is missing, unknown or of the wrong form, a pull request reverts itself, or the body is too large, not UTF-8 or not a JSON object |
| `QUOTA_REVERTS_PER_DAY` | 429 | The revert would pass `reverts_per_day` |
| `INSTALLATION_PROOF_KEYS_UNAVAILABLE` | 503 | The issuer's key set cannot be read. Retry inside the run token's window |

`REVERT_INVALID` answers `"A key is missing, unknown or of the wrong form."`, [`examples/RevertRefusal.REVERT_INVALID.json`](examples/RevertRefusal.REVERT_INVALID.json), for every one of its causes.

Each revert path answers one 400, `TOOL_INPUT_INVALID`, with one sentence. `PUT` and `DELETE` answer [`examples/Error.revert-write-input.json`](examples/Error.revert-write-input.json), `GET /reverts/{revert_id}` answers [`examples/Error.revert-read-input.json`](examples/Error.revert-read-input.json), and `GET /reverts` answers [`examples/Error.revert-list-input.json`](examples/Error.revert-list-input.json).

## The opportunity match

`POST /opportunity-matches` answers which open savings opportunities name the resources a pull request changes. A review can then offer the cheaper setting on the pull request that already changes the resource. It is a query: it stores nothing.

The body names the resources, [`examples/OpportunityMatchQuery.json`](examples/OpportunityMatchQuery.json):

```json
{ "resource_ids": ["arn:aws:rds:eu-central-1:111122223333:db:orders"] }
```

The answer is 200 with the matches, [`examples/OpportunityMatchList.json`](examples/OpportunityMatchList.json):

```json
{
  "read_at": "2026-12-21T20:40:11Z",
  "matches": [
    {
      "opportunity_id": "3f6c2a8e-91d4-4b0f-a2e7-5c18d9b04e61",
      "name": "AWS RDS Extended Support (USD)",
      "pattern": "AWS RDS Extended Support",
      "finding_month": "2026-11",
      "named_on": null,
      "resources": null,
      "changes": null,
      "resource_ids": ["arn:aws:rds:eu-central-1:111122223333:db:orders"]
    }
  ]
}
```

### What is asked

`resource_ids` holds 1 to 200 ids, each 1 to 2048 characters: the id the provider's bill writes in `ResourceId`. No id appears twice once the letters `A` to `Z` are read as `a` to `z`, and no other letter is folded. The body is at most 1048576 bytes.

### What is answered

The platform reads the tenant's opportunities that are identified, neither accepted nor dismissed. Two kinds are answered:

- One that a waste pattern found, unless a finding exception covers the pattern. The platform takes the pattern's latest finding and the resources that finding names in the opportunity's currency.
- One of a list of cheaper settings, which a person made from their infrastructure code and handed the platform, under [An entry of a list](#an-entry-of-a-list). The list names its resources by the ids of the bill.

An opportunity is answered when one of its resources is an id that was sent, compared with the same folding.

| Key              | What it holds                                                                                      |
| ---------------- | -------------------------------------------------------------------------------------------------- |
| `read_at`        | The instant the platform read the opportunities, in UTC, to the second                             |
| `opportunity_id` | The id a pull request names under [A pull request's opportunities](#a-pull-requests-opportunities) |
| `name`           | The opportunity's name, as the platform shows it                                                   |
| `pattern`        | The name of the waste pattern. Null for an entry of a list                                         |
| `finding_month`  | The billed month of the latest finding, `YYYY-MM`. Null for an entry of a list                     |
| `named_on`       | The day the list was made, `YYYY-MM-DD` in UTC. Null for one a waste pattern found                 |
| `resources`      | How many ids the entry is about in all. Null for one a waste pattern found                         |
| `changes`        | What the list says to write. Null for one a waste pattern found                                    |
| `resource_ids`   | The ids sent that the opportunity names, each spelled as it was sent, in the order they were sent  |

Each opportunity is answered once, in the byte order of `opportunity_id`. Two opportunities of one pattern in two currencies can name one resource, and each is an entry of its own: [`examples/OpportunityMatchList.one-resource-in-two-currencies.json`](examples/OpportunityMatchList.one-resource-in-two-currencies.json).

An id that names nothing, or a resource of another tenant, is left out and is never an error. `matches` is then empty, [`examples/OpportunityMatchList.none.json`](examples/OpportunityMatchList.none.json). An empty answer does not say that a resource has no opportunity: a finding names a bounded number of resources, those that cost the most, and one stored without a resource list names none.

The answer holds no amount and no currency key, so a CI token never becomes one that reads the bill. The schema refuses an unknown key, so an amount cannot be added without a new version: [`examples/rejected/OpportunityMatchList.amount-on-a-match.json`](examples/rejected/OpportunityMatchList.amount-on-a-match.json).

### An entry of a list

An entry holds the settings that make a resource cost less, [`examples/OpportunityMatchList.listed.json`](examples/OpportunityMatchList.listed.json):

```json
{
  "opportunity_id": "5e0c7a41-2f9b-4c63-9d18-7b3e6f2a9c05",
  "name": "aws_ebs_volume.reports: gp3 instead of gp2",
  "pattern": null,
  "finding_month": null,
  "named_on": "2026-12-20",
  "resources": 1,
  "changes": [{ "rule": "ebs_gp2_to_gp3", "settings": [{ "path": "type", "to": "gp3" }] }],
  "resource_ids": ["vol-0a1b2c3d4e5f60718"]
}
```

`changes` holds every change of the entry, 1 to 16. A bill cannot tell two changes of one resource apart, so they are one opportunity, [`examples/OpportunityMatchList.listed-with-two-changes.json`](examples/OpportunityMatchList.listed-with-two-changes.json). A change names its rule and 1 to 8 settings that go together, each with its path in the resource and the value to write. What the resource has now is not answered, and neither is an address or an estimate.

A sender says that a pull request makes the change only where all of these hold:

1. `resource_ids` holds as many ids as `resources` counts, so the pull request changes every resource of the entry. An entry can be about more, [`examples/OpportunityMatchList.listed-with-a-resource-not-asked.json`](examples/OpportunityMatchList.listed-with-a-resource-not-asked.json).
2. On each of them the pull request makes one of the changes: every setting of it has the value to write once the pull request is applied, and the pull request gave one of them that value.
3. Every change is made on one of them.

It then names the entry's id in the merge document, under [A pull request's opportunities](#a-pull-requests-opportunities). Where one of them does not hold, it names nothing: the saving the platform would measure is of the whole entry.

The platform leaves out an entry it cannot state in this form: one whose change is a resource to add, one about more than 200 ids, which no query can name, and one with a rule, a path or a value of another form. The list comes from a person's own file, so a reader treats `name` and every value as text.

### Who asks

The token needs `opportunities:read`. No installation and no run token is read on this path, because a run token from GitLab is taken with a merge fact, a closure, a revert and a sweep alone and the answer holds no figure. The token names the tenant, as everywhere.

A sender's own check never fails on this answer or on its absence.

### Refusals of a query

A refused query reads nothing. The bearer is judged first, then the scope, then the body.

| Code                        | Status | Meaning                                                                                                                                        |
| --------------------------- | ------ | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| `AUTH_TOKEN_INVALID`        | 401    | The token is absent, unknown, expired or revoked                                                                                               |
| `AUTH_TOKEN_SCOPE`          | 403    | The token lacks `opportunities:read`                                                                                                           |
| `NOT_FOUND`                 | 404    | The platform does not mount this version                                                                                                       |
| `OPPORTUNITY_MATCH_INVALID` | 422    | A key is missing, unknown or of the wrong form, a resource id appears twice, or the body is over 1048576 bytes, not UTF-8 or not a JSON object |

`OPPORTUNITY_MATCH_INVALID` answers `"A key is missing, unknown or of the wrong form, or a resource id appears twice."`, [`examples/OpportunityMatchRefusal.OPPORTUNITY_MATCH_INVALID.json`](examples/OpportunityMatchRefusal.OPPORTUNITY_MATCH_INVALID.json), for every one of its causes.

## The usage reading

`POST /usage-readings` answers how much of a price each resource used in the last whole month: the gigabytes a gateway processed, or the requests a function took. A plan cannot state such a quantity, and the bill already holds it. A sender that prices the plan can then take the quantity from the bill, and nobody types it. It is a query: it stores nothing.

The body names resources and SKUs, [`examples/UsageReadingQuery.json`](examples/UsageReadingQuery.json):

```json
{
  "resources": [
    {
      "provider": "aws",
      "resource_ids": [
        "nat-0123456789abcdef0",
        "arn:aws:ec2:eu-central-1:111122223333:natgateway/nat-0123456789abcdef0"
      ],
      "sku_ids": ["EXAMPLE0SKU00001", "EXAMPLE0SKU00002"]
    }
  ],
  "typical": [
    {
      "provider": "aws",
      "sku_id": "EXAMPLE0SKU00002",
      "with_sku_ids": ["EXAMPLE0SKU00001"]
    }
  ]
}
```

The answer is 200, [`examples/UsageReadingList.json`](examples/UsageReadingList.json):

```json
{
  "read_at": "2026-12-23T04:10:07Z",
  "month": "2026-11",
  "month_status": "final",
  "closed_accounts": [],
  "readings": [
    {
      "resource_id": "nat-0123456789abcdef0",
      "provider": "aws",
      "sku_id": "EXAMPLE0SKU00001",
      "quantity": "720",
      "unit": "Hrs",
      "first_day": "2026-10-01"
    },
    {
      "resource_id": "nat-0123456789abcdef0",
      "provider": "aws",
      "sku_id": "EXAMPLE0SKU00002",
      "quantity": "812.4",
      "unit": "GB",
      "first_day": "2026-10-01"
    }
  ],
  "typical": [
    {
      "provider": "aws",
      "sku_id": "EXAMPLE0SKU00002",
      "with_sku_ids": ["EXAMPLE0SKU00001"],
      "quantity": "640",
      "unit": "GB",
      "resources": 4
    }
  ]
}
```

### What a query holds

| Key         | What it holds                                                                                                                                            |
| ----------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `resources` | 0 to 200 resources there are already: a `provider`, 1 to 4 `resource_ids` of 1 to 2048 characters each, and 1 to 64 `sku_ids` of 1 to 256 characters     |
| `typical`   | 0 to 200 SKUs to answer the middle quantity of, each a `provider`, a `sku_id` and 0 to 16 `with_sku_ids`. A sender names those of a resource that is new |

Both keys are required, and at least one of the two lists holds an entry. `provider` is `aws`, `azure` or `google`. The body is at most 1048576 bytes.

`resource_ids` are the ids of one resource, as a plan states them. A sender that does not know how the bill writes a resource sends both its id and its ARN. No id appears twice in a query, in one resource or in two, once the letters `A` to `Z` are read as `a` to `z`.

A `sku_id` is the id that the provider's price list and its bill both write. The provider says which column of the ledger holds it:

| `provider` | `sku_id`         | Column         |
| ---------- | ---------------- | -------------- |
| `aws`      | AWS's SKU        | `SkuId`        |
| `azure`    | Azure's meter id | `x_SkuMeterId` |
| `google`   | Google's SKU id  | `SkuId`        |

A SKU and not a price: a tier and a negotiated price have a `SkuPriceId` of their own.

### The month

`month` is the newest month that has ended and whose bill the ledger holds whole. Where the bill of the last month has not arrived or lacks days, it is the month before. `month_status` is `provisional` while the provider can still restate the month's bill, and `final` after. When no month is whole, `month` and `month_status` are null and every list is empty: [`examples/UsageReadingList.no-month.json`](examples/UsageReadingList.no-month.json).

A billing account that no longer bills lacks days, as one whose bill is late does. A person of the tenant can say on the platform that the account was closed, and its missing days then count as days without usage. `closed_accounts` holds one entry for each account whose missing days in `month` are read so, the oldest last day first: `through`, the last day the account billed usage on, and `said_on`, the UTC day the person said it. It is empty when the month rests on no such word. [`examples/UsageReadingList.a-closed-account.json`](examples/UsageReadingList.a-closed-account.json) holds one.

The entry names neither the account nor the person. The answer can end in a file that is committed, and an account's number and a person's address do not belong there. The platform's own pages name both. A sender that states the month beside a quantity can say that the month is whole on a person's word, and since when.

### What a reading is

The platform reads the month's rows whose `ChargeCategory` is `Usage`, and no other. A credit or a discount repeats a SKU, often with no resource.

A row's `ResourceId` fits an id that was sent when the two are the same, or when it ends in `/` or `:` followed by the id that was sent, both read with `A` to `Z` as `a` to `z`. A null, an empty text and `*` fit nothing.

Two ARNs that end in one name can be two resources, as a function `api` in each of two accounts. So where the resource was sent with an ARN and the row holds another ARN, the two agree in their Region and in their account, the fourth and the fifth part, or the row does not fit. An empty part agrees with any: a bucket's ARN states neither. [`examples/UsageFitCase.the-same-name-in-another-account.json`](examples/UsageFitCase.the-same-name-in-another-account.json) is a row of another account's function, and [`examples/UsageFitCase.a-longer-arn-of-the-same-resource.json`](examples/UsageFitCase.a-longer-arn-of-the-same-resource.json) one that fits. `examples/UsageFitCase.*.json` and `examples/rejected/UsageFitCase.*.json` are test vectors for this rule, which `scripts/validate.mjs` runs and an implementation runs too.

For each SKU of each resource, the quantity is the sum of `PricingQuantity` over the rows that fit, in every tier, free ones too.

| Key           | What it holds                                                                                                         |
| ------------- | --------------------------------------------------------------------------------------------------------------------- |
| `resource_id` | The id that the bill's id fits, spelled as it was sent. Where two of a resource fit, the first that was sent          |
| `quantity`    | The sum                                                                                                               |
| `unit`        | The rows' unit as the bill writes it: `PricingUnit`, and for `azure` `x_PricingUnitDescription`                       |
| `first_day`   | The first day, in the month or the month before it, on which the bill holds a `Usage` row of the resource, at any SKU |

Azure prices some meters by a block of many units, and its `PricingQuantity` counts blocks. Its `PricingUnit` can leave the block out and `x_PricingUnitDescription` states it, as `10K` or `100 Hours` ([FOCUS cost and usage details file schema](https://learn.microsoft.com/azure/cost-management-billing/dataset-schema/cost-usage-details-focus), retrieved 2026-12-23): [`examples/UsageReadingList.a-block-of-operations.json`](examples/UsageReadingList.a-block-of-operations.json). A sender compares the unit with its price's before it reads the quantity.

A resource with a `first_day` after the first of `month` was there for a part of it. The reading states what the bill holds, and a sender does not take it for a month's use: [`examples/UsageReadingList.a-resource-that-began-in-the-month.json`](examples/UsageReadingList.a-resource-that-began-in-the-month.json).

A SKU is left out when nothing fits. It is also left out when two ids of the bill fit one resource at that SKU, when its rows state two units, and when the sum is below zero. The platform judges each SKU by itself: a bill can write one bucket by its bare name at one SKU and by its ARN at another, and both are read, [`examples/UsageReadingList.two-spellings-of-one-bucket.json`](examples/UsageReadingList.two-spellings-of-one-bucket.json). A SKU that is left out does not say that the resource used none.

### The typical quantity

One SKU can stand on resources of many kinds: data sent to the internet is one price for a gateway and for an instance. `with_sku_ids` says which kind is meant, by the SKUs such a resource is charged at too, as the hours of a gateway. An empty list means that the SKU alone says it, as the requests of a function do.

For each entry under `typical`, the platform takes every resource that the month's bill holds at `sku_id` and, when `with_sku_ids` is not empty, at one of those too. It leaves out those with a `first_day` after the first of the month, those the query names under `resources`, and rows whose `ResourceId` is null, empty or `*`. `quantity` is the middle of their quantities, and the mean of the two in the middle when their number is even. `resources` is their number.

An entry with fewer than three such resources is left out, and so is one whose rows state two units. The answer repeats the entry's `with_sku_ids` as they were sent. The answer never holds a single resource's quantity by its name, and none that was not asked about.

The answer names each pair of a resource and a SKU once, and each entry of `typical` once.

### Who reads usage

The token needs `usage:read`. No installation and no run token is read on this path.

The answer holds no amount and no currency key, and the schema refuses an unknown key: [`examples/rejected/UsageReadingList.amount-on-a-reading.json`](examples/rejected/UsageReadingList.amount-on-a-reading.json). It is still the bill. A quantity times a list price is close to a cost, and the path can be asked about any resource whose id is known. So these rules hold for its token:

- It holds `usage:read` alone. A platform issues no token that holds `usage:read` and another scope, and adds neither to a token that holds the other: [`examples/rejected/Token.usage-read-beside-another-scope.json`](examples/rejected/Token.usage-read-beside-another-scope.json).
- No job that a pull request starts is given it. The code of a pull request can read what its job holds.
- A person uses it on their own machine, or a scheduled run on the default branch does.

The platform cannot see which job sends a token, so it does not hold the second rule or the third: whoever stores the token does. A page that issues tokens states it beside the scope.

A platform reads what the whole tenant's bill holds and no more than its plan's history shows.

### Refusals of a usage reading

A refused query reads nothing. The bearer is judged first, then the scope, then the body.

| Code                    | Status | Meaning                                                                                                                                                              |
| ----------------------- | ------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `AUTH_TOKEN_INVALID`    | 401    | The token is absent, unknown, expired or revoked                                                                                                                     |
| `AUTH_TOKEN_SCOPE`      | 403    | The token lacks `usage:read`                                                                                                                                         |
| `NOT_FOUND`             | 404    | The platform does not mount this version                                                                                                                             |
| `USAGE_READING_INVALID` | 422    | A key is missing, unknown or of the wrong form, a resource id appears twice, both lists are empty, or the body is over 1048576 bytes, not UTF-8 or not a JSON object |

`USAGE_READING_INVALID` answers `"A key is missing, unknown or of the wrong form, a resource id appears twice, or nothing is asked."`, [`examples/UsageReadingRefusal.USAGE_READING_INVALID.json`](examples/UsageReadingRefusal.USAGE_READING_INVALID.json), for every one of its causes.

## The provider's bill

Anthropic and OpenAI answer what an organization spent through an API that takes an administrator's key. That key opens everything of the organization, so it stays where the tenant keeps it. A scheduled run on the tenant's side asks the provider, writes a month's bill as a FOCUS file and sends it here. The platform never sees the key, and nobody brings a file by hand.

### The bill of a month

`PUT /bills/{source}/{month}` sends the bill of one month as one CSV in FOCUS 1.5, `Costroid-Focus-Version` `1.5`. The month is a UTC month that has begun. The file holds every charge of the month so far, and each file stands in the place of the one before it.

`source` is `anthropic` or `openai`. A tenant with two organizations at one provider gives each a name of its own after a hyphen, such as `anthropic-research`. The first word names the provider.

| Column                                        | What each row states                                      |
| --------------------------------------------- | --------------------------------------------------------- |
| `ServiceProviderName` and `InvoiceIssuerName` | The provider that `source` names, `Anthropic` or `OpenAI` |
| `BillingPeriodStart`                          | The first instant of the month in the path                |
| `ChargePeriodStart`                           | A day of that month                                       |

A file with a row that states anything else fails `BILL_ROW_OUTSIDE` and stores nothing. So a token that was stolen cannot put a file in the place of a cloud provider's bill.

A provider's newest day is not whole while its figures still come in. A sender leaves out the running UTC day, and every day that the provider says its figures do not reach.

### What a file does

| The request                                                            | Answer                                                              |
| ---------------------------------------------------------------------- | ------------------------------------------------------------------- |
| The bytes this source and month last accepted, unless that file failed | 200, and nothing changes                                            |
| Other bytes, while the bytes before them are ingesting                 | 409 `BILL_BUSY`                                                     |
| Other bytes                                                            | 202. They are read, and [the question](#a-file-that-waits) is asked |

The bytes last accepted are the newest it took. Those of a file that failed are read again, so a fault of the platform ends by itself with the next run. A file that somebody took out of the ledger does not come back because a later run sends it again. Where the provider has changed the month since, the bytes are others, and the file waits for that person's answer.

`GET /bills/{source}/{month}` answers the newest file of that source and month, [`examples/Bill.counted.json`](examples/Bill.counted.json), or 404 `BILL_NOT_FOUND`.

| `status`      | The file                                                                                                 |
| ------------- | -------------------------------------------------------------------------------------------------------- |
| `accepted`    | Is stored and not read yet                                                                               |
| `ingesting`   | Is being read                                                                                            |
| `counted`     | Is what the month holds of this source                                                                   |
| `waiting`     | Waits for a person's answer, and `waits_because` says why                                                |
| `not_counted` | Counted or waited before. Another file has its place now, or a person took it out or answered against it |
| `failed`      | Could not be read, and `failure` says why                                                                |

`through` is the last day the file bills, and `rows` its number of rows. Both are null until the file was read.

### A file that waits

A provider can answer less than it did the day before. A ledger does not take a smaller bill for a larger one in silence, and no person looks on while a scheduled run sends. So a file waits for a person's answer in three cases. What the month held goes on counting while it waits.

| `waits_because`        | When                                                                                                                                                          |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `less_than_held`       | The month holds a file of an earlier run, and the new one lacks a day, a billing account or a currency that it bills, or bills less in a currency             |
| `uploaded_by_a_person` | The month holds a file that a person uploaded under this source, and for a day and a currency which that file bills, the new one bills another amount or none |
| `taken_out_by_a_person` | A person took an earlier run's file of this source and month out of the ledger, and none has counted since |

A person's file that the new one only adds days to gives its place without a question. The platform's own list of files says which took its place and when.

Somebody who takes a file out has said that this bill is not to count, so the month asks again until they say otherwise, whatever the new file holds.

Each later file is held against the month in the same way. Where it is no smaller it counts, and the question goes by itself. Where it asks a question too, it waits in place of the one before.

`examples/BillCase.*.json` and `examples/rejected/BillCase.*.json` are test vectors for this rule, which `scripts/validate.mjs` runs and a ledger runs too.

### How a run ended

A run that fails sends no file, and a schedule that stopped sends nothing at all. Without a word from the run, a bill that no longer comes looks like one that is late. `PUT /bill-runs/{source}` says how the last run ended, [`examples/BillRunDocument.failed.json`](examples/BillRunDocument.failed.json):

| Key        | What it holds                                                                                                                        |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| `ended_at` | The instant the run ended, by its own clock                                                                                          |
| `outcome`  | `sent` when the platform took a new file. `nothing_new` when every file was one it held already, or there was no cost. `failed` else |
| `reason`   | On `failed`, one of the five below. Null on every other outcome                                                                      |
| `through`  | The last day the provider's figures reach. Null on `failed`, and where the provider had none                                         |

| `reason`               | What happened                                                                |
| ---------------------- | ---------------------------------------------------------------------------- |
| `key_missing`          | The run was given no key                                                     |
| `key_refused`          | The provider refused the key                                                 |
| `provider_unavailable` | The provider did not answer, or answered an error, after the run tried again |
| `answer_not_read`      | The provider's answer is not one this sender can turn into a bill exactly    |
| `bill_refused`         | The platform refused a file, or could not read it                            |

No text of the provider travels. An error can quote what was sent, and a key was sent. The schema refuses an unknown key: [`examples/rejected/BillRunDocument.BILL_RUN_INVALID.the-providers-answer.json`](examples/rejected/BillRunDocument.BILL_RUN_INVALID.the-providers-answer.json).

A sender sends the files first and the run last, and it sends the run when a file was refused as well. The platform keeps the newest run of each source, by `ended_at`. An older one changes nothing and answers the one that is kept. The answer is 200 with the run and `received_at`, the platform's own instant. A platform that says how long no run has come counts from `received_at`, because the sender's clock can be wrong.

A run whose token ended cannot say so here. The platform knows when each token ends, and the run's own log says why it was refused.

### Who sends a bill

The token needs `bills:write`. No installation and no run token is read on these paths.

- A token holds `bills:write` alone. A platform issues no token that holds it and another scope, and adds neither to a token that holds the other: [`examples/rejected/Token.bills-write-beside-another-scope.json`](examples/rejected/Token.bills-write-beside-another-scope.json).
- The run that holds the token holds an administrator's key of the provider too. No job that a pull request starts is given either. On GitHub both belong in an environment that only the default branch can use.
- `GET /tokens/current` answers this token as it answers every other, so a run can say in its log how many days the token still has.

### The costs so far

A bill ends on a day, and the use goes on. Anthropic answers its costs by the hour, for every product and whoever used it, and says to which instant its figures are whole. `PUT /costs-so-far/{source}` passes that on, [`examples/CostsSoFarDocument.json`](examples/CostsSoFarDocument.json), so a ledger can state what stands between the bill's last day and now. `source` is the source of the bill. OpenAI answers its costs by the day and does not say when a day is whole, so this version takes none of it.

| Key | What it holds |
| --- | --- |
| `asked_at` | The instant the sender asked Anthropic, by its own clock |
| `from` | The first UTC day the costs are of. From it to the day of `until` are at most 31 days |
| `until` | The end, on the hour in UTC. It is no later than the instant Anthropic's figures are whole to, `data_refreshed_at` in its answer ([usage and cost analytics](https://platform.claude.com/docs/en/manage-claude/usage-cost-analytics-api), read 2026-12-31) |
| `costs` | One entry for each day, currency and model that cost something, at most 2,000. `list_cost` is above zero |

`list_cost` is Anthropic's `list_amount`, in units of the currency. **It is no billed cost.** Discounts and credits are not taken off, and use that a commitment covers costs nothing here. A sender sends no amount after discounts, because Anthropic changes it for days after the month has ended. A ledger never adds `list_cost` to a bill and never compares the two.

`model` is null for a cost of no model. No entry names a workspace, a key or a person, and the schema refuses such a key: [`examples/rejected/CostsSoFarDocument.COSTS_SO_FAR_INVALID.a-key-of-the-provider.json`](examples/rejected/CostsSoFarDocument.COSTS_SO_FAR_INVALID.a-key-of-the-provider.json).

A day of a document can also be a day of the bill, because the sender does not know which file counts. **On such a day the bill stands, and a ledger leaves the entry out.** The bill's last day may itself be a part of a day. It stays the bill's.

The platform keeps the newest document of each source, by `asked_at`. An older one changes nothing and answers the one that is kept. The answer is 200 with the document's days and instants and `received_at`, the platform's own instant, [`examples/CostsSoFar.json`](examples/CostsSoFar.json). A platform that says how old the costs are counts from `until`, and one that says how long none came counts from `received_at`.

A sender sends the costs so far apart from the bill. It says nothing under [How a run ended](#how-a-run-ended), which speaks of the bill alone.

### Refusals of a bill and of a run

A refused request stores nothing. The bearer is judged first, then the path and the headers, the scope, the size and the digest. Then the first that applies answers: the repeat, 200; `BILL_BUSY`; the quota.

| Code                 | Status | Meaning                                                                                                        |
| -------------------- | ------ | -------------------------------------------------------------------------------------------------------------- |
| `TOOL_INPUT_INVALID` | 400    | The source or the month in the path is malformed, the month has not begun, or a header is missing or malformed |
| `AUTH_TOKEN_INVALID` | 401    | The token is absent, unknown, expired or revoked                                                               |
| `AUTH_TOKEN_SCOPE`   | 403    | The token lacks `bills:write`                                                                                  |
| `BILL_NOT_FOUND`     | 404    | This tenant took no file of this source and month                                                              |
| `BILL_BUSY`          | 409    | Other bytes of this source and month are ingesting                                                             |
| `FILE_TOO_LARGE`     | 413    | The body exceeds `max_batch_bytes`                                                                             |
| `HASH_MISMATCH`      | 422    | The body does not hash to `Costroid-Content-SHA256`                                                            |
| `BILL_RUN_INVALID`   | 422    | A key is missing, unknown or of the wrong form, or the run ended after it was received                         |

A run's clock can be 60 seconds ahead. `QUOTA_BILLS_PER_DAY` answers 429, under [Quota signals](#quota-signals).

A file fails with the codes of [Failed batches](#failed-batches) that speak of a file, and with one of its own. `BILL_ROW_OUTSIDE` answers `"1 row(s) name another provider, or a day outside the month."`, with the count of such rows, [`examples/Bill.failed-row-outside.json`](examples/Bill.failed-row-outside.json). A client treats a code it does not know as a file that could not be read.

### Refusals of the costs so far

A refused request stores nothing. The bearer is judged first, then the path, the scope, the size and the body.

| Code | Status | Meaning |
| --- | --- | --- |
| `TOOL_INPUT_INVALID` | 400 | The source in the path is malformed, or it names a provider that does not answer its costs by the hour |
| `AUTH_TOKEN_INVALID` | 401 | The token is absent, unknown, expired or revoked |
| `AUTH_TOKEN_SCOPE` | 403 | The token lacks `bills:write` |
| `FILE_TOO_LARGE` | 413 | The body is larger than 1048576 bytes |
| `COSTS_SO_FAR_INVALID` | 422 | A key is missing, unknown or of the wrong form, a cost stands outside the days or twice, or the costs were asked for after they were received |

A sender's clock can be 60 seconds ahead. `scripts/validate.mjs` holds each example to the rules that no schema states: the days, the end and one entry for each day, currency and model.

## The counts of a day

A unit cost is a bill divided by a count: what one order cost, for each product. The bill does not hold the count. A nightly job of the tenant's reads it from the tenant's own database and sends it here, so nobody types it.

A unit metric of the platform counts one unit, such as an order, by one dimension of the bill, such as a product, a customer or a Kubernetes namespace. A person makes the metric on the platform, and its page shows the request of this section with the metric's id in it.

### What a job sends

`PUT /unit-counts/{metric}/{day}` sends what the metric counted on one UTC day that has ended, [`examples/UnitCountDocument.json`](examples/UnitCountDocument.json):

```json
{
  "counts": [
    { "value": "checkout", "count": "1840" },
    { "value": "search", "count": "96210" },
    { "value": "returns", "count": "0" }
  ]
}
```

| Key     | What it holds                                                                                                                            |
| ------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| `value` | A value of the dimension exactly as the bill writes it, 1 to 512 characters. Nothing is trimmed, and upper and lower case are two values |
| `count` | How many units, a decimal string of zero or more, with at most 26 digits before the point and 12 after it. Never a JSON number           |

A document holds 1 to 200 counts, names each value once, and is at most 1 MiB.

Send `0` for a value that had none that day. A query that groups by the value leaves such a value out, and a month that lacks a day has no unit cost.

One line of a scheduled job is enough. This one uses GNU `date`:

```sh
curl --fail-with-body --request PUT \
  --header "Authorization: Bearer $COSTROID_UNIT_COUNTS_TOKEN" \
  --data-binary @counts.json \
  "https://app.costroid.com/api/integration/v0.23/unit-counts/$METRIC/$(date -u -d yesterday +%F)"
```

### What a day does

| The request                             | Answer                                                      |
| --------------------------------------- | ----------------------------------------------------------- |
| A day that the metric holds no count of | 200 with `changed` true                                     |
| Other counts of a day that it holds     | 200 with `changed` true. The document takes the day's place |
| The same counts of a day that it holds  | 200 with `changed` false, and nothing is written            |

A document is the whole day. A value that it leaves out has no count on that day, so a name that was sent wrong goes when the day is sent again without it. Every other day stays. A job that missed a night sends that day later, and a year from before the job is one request for each day.

A month's count is the sum of its days once every day is in. What a person typed for the month stands in front of that sum, and the days are kept beneath it.

A value that no charge of the bill carries is taken: a product can have orders and no cost. The platform's page names such a value to a person. The answer here does not, because a token that writes counts reads nothing.

`examples/UnitCountCase.*.json` and `examples/rejected/UnitCountCase.*.json` are test vectors for these rules, which `scripts/validate.mjs` runs and a ledger runs too.

### Who sends counts

The token needs `unit_counts:write`. No installation and no run token is read on this path.

- A token holds `unit_counts:write` alone. A platform issues no token that holds it and another scope, and adds neither to a token that holds the other: [`examples/rejected/Token.unit-counts-write-beside-another-scope.json`](examples/rejected/Token.unit-counts-write-beside-another-scope.json).
- No job that a pull request starts is given such a token, because the code of the pull request could then change what the bill is divided by. On GitHub the token belongs in an environment that only the default branch can use.
- `GET /tokens/current` answers this token as it answers every other, so a job can say in its log how many days the token still has.

### Refusals of a day's counts

A refused request stores nothing. The bearer is judged first, then the form of the path, the scope, the day, the body and the metric. Then the first that applies answers: the same counts, 200; the number of values; the quota.

| Code                               | Status | Meaning                                                                                                    |
| ---------------------------------- | ------ | ---------------------------------------------------------------------------------------------------------- |
| `TOOL_INPUT_INVALID`               | 400    | The metric in the path is no id, or the day is no real day written `YYYY-MM-DD`                            |
| `AUTH_TOKEN_SCOPE`                 | 403    | The token lacks `unit_counts:write`                                                                        |
| `UNIT_METRIC_NOT_FOUND`            | 404    | This tenant has no unit metric of this id                                                                  |
| `UNIT_METRIC_COUNTS_WHOLE`         | 409    | The metric counts the whole tenant and not by a dimension                                                  |
| `UNIT_METRIC_LIMIT_COUNTED_VALUES` | 409    | The document would pass the 200 values that one metric counts, or the 1,000 that all of the tenant's count |
| `UNIT_METRIC_DAY_NOT_COMPLETE`     | 422    | The day has not ended in UTC                                                                               |
| `UNIT_COUNTS_INVALID`              | 422    | The body is no document of 1 to 200 counts, or a count in it is malformed or names a value twice           |

An absent, unknown, expired or revoked token answers `AUTH_TOKEN_INVALID`, 401, as on every path. The message of `UNIT_COUNTS_INVALID` names the first count at fault by its place in the document, from one, [`examples/UnitCountRefusal.UNIT_COUNTS_INVALID.json`](examples/UnitCountRefusal.UNIT_COUNTS_INVALID.json). `QUOTA_UNIT_COUNTS_PER_DAY` answers 429, under [Quota signals](#quota-signals).

## The reconciliation result

`PUT /reconciliations` sends a sender's comparison of its rows with a provider's usage and cost reports, one row per source, credential and UTC day.

### What it says

Costroid's `costroid reconcile --out` already writes one such row per source, credential and day, and a rerun replaces it. This contract carries that row as it is, with two keys added, `currency` and `compared_at`. It defines no second, smaller shape that could disagree with the first. [`examples/ReconciliationRow.json`](examples/ReconciliationRow.json) is one row, and [`examples/ReconciliationRow.body.jsonl`](examples/ReconciliationRow.body.jsonl) is a body of eight.

The body is `application/x-ndjson`: one row per line, each line ended by a line feed.

| Key                 | What it holds                                                                                                                                                       |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `source`            | The provider whose reports the row was compared with. Costroid writes `anthropic` or `openai`                                                                       |
| `credential`        | The rows' `SubAccountId`: the key, workspace, project or service account they spent on                                                                              |
| `day`               | A UTC day, `YYYY-MM-DD`                                                                                                                                             |
| `state`             | `matched`, `tokens_miss`, `price_miss` or `pending`: the verdict on tokens and prices                                                                               |
| `final`             | False while the provider can still restate the day, through the eighth day after the day's month ends                                                               |
| `data_refreshed_at` | The provider's freshness stamp on the reports that carried the day, the earliest when several did, in UTC. Null when the provider stamps none                       |
| `currency`          | The currency of every amount in the row, `prices` included, as an ISO 4217 code                                                                                     |
| `tokens`            | One check per token class: the rows' count, the provider's, the difference and whether it is within 1%                                                              |
| `prices`            | One check per model, tier, region and class on the row's own day: the unit price the cost report implies, per million tokens, against the catalog's                 |
| `dollars`           | List-price dollars against the cost report for the day, or for a span's days together on its first day: the verdict, the figures, the residual and its named causes |
| `span`              | The days a run crossed midnight UTC over, compared as one for tokens and dollars                                                                                    |
| `compared_at`       | The place, in the row's currency, its figures from the cost report were compared at, and how it was read. Null on a pending row                                     |
| `notes`             | Sentences for people                                                                                                                                                |

The key is `source`, `credential` and `day`.

`state` is the verdict on tokens and prices. The list is closed:

| State         | Meaning                                                                                                                                                                                                                              |
| ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `matched`     | Every class landed within 1%, and every price matched the catalog                                                                                                                                                                    |
| `tokens_miss` | A class missed 1%. It is a defect                                                                                                                                                                                                    |
| `price_miss`  | Every class matched, and a price missed the catalog. It is a defect                                                                                                                                                                  |
| `pending`     | The provider has not finished reporting the day, or a run on the credential crossed midnight UTC into a day that cannot be compared yet. The row carries no figure: `tokens`, `prices`, `dollars`, `span` and `compared_at` are null |

`dollars.verdict` is one of `within`, `outside` and `no_bill`, and the list is closed. `within` means the day's list-price dollars landed within 10% of the cost report. `no_bill` means every row was list-equivalent, so no bill exists to compare with. `dollars` is null when the row holds no dollar comparison: on a `pending` row, and on a later day of a span.

A run that crosses midnight UTC puts all its tokens on its first day in the rows, while the provider dates each request by when it was served. When a day misses on its own and the days the run spans match together, those days are compared as one, for dollars as for tokens. The row of the span's first day holds the joined token comparison and the joined dollar comparison: its `dollars` are over the span's days together. Each later day's row carries `span` and the span's `state`, with `tokens` and `dollars` null, so no later day reads `outside` on its own. Each day's row keeps its own `prices`, and the span's `state` is `price_miss` when a price misses on any of its days. [`examples/ReconciliationRow.span-first-day.json`](examples/ReconciliationRow.span-first-day.json) and [`examples/ReconciliationRow.span-later-day.json`](examples/ReconciliationRow.span-later-day.json) are the two days of one span.

`compared_at` is an object of two keys. `unit` is one unit of the place the row's figures from the cost report were compared at, a decimal string in the row's currency, or null where each figure is held to the last digit it shows, as on a report that writes no fixed places. `read` is `written_digit`, the last digit the report writes, or `report_rounding`, the place the report rounds each line to though it writes more digits. A null `unit` reads `written_digit`. A class whose dollars differ by more than 1% can sit in a `matched` row when the difference is inside the report's rounding of one unit a line, and `compared_at` states the unit, so a reader can say so without reading `notes`. It is not `dollars.rounding`, which is FOCUS 1.4's tolerance on the day's total at list. [`examples/ReconciliationRow.compared-at-the-reports-rounding.json`](examples/ReconciliationRow.compared-at-the-reports-rounding.json) is a row compared at the report's rounding.

The causes of a residual are closed too: `shared_key`, `tier`, `residency`, `contract_rate` and `run_spans_days`. `dollars.residual` is the provider's figure minus the rows', and it equals the sum of `causes` and `unattributed`. The token classes are the row contract's billed classes, plus `cache_write`, the writes of every lifetime compared as one figure where the rows cannot see a write's lifetime.

Every amount is a decimal string, never a JSON number: an optional leading minus, digits, and an optional point followed by 1 to 30 digits, at most 64 characters in all, with no exponent and no leading plus. A provider's figure is carried as the provider states it, and nothing is rounded. A derived figure, such as a delta or a residual, inherits its scale. The one exception is `implied_unit_price`, rounded to six places, which no verdict reads. A token count is a whole number written in digits only, at most 20 of them, and a difference of two counts may carry a leading minus.

`currency` is the currency of every amount in the row, `prices` included. Where `dollars.rounding` is present, its `currency` equals the row's. The schema's dialect cannot compare two values, so `openapi.json` does not check it, and a row that breaks it is not a row of this version. `currency` is new in version 0.5: the row `reconcile` wrote before that version has no such key, and Costroid adds it with that version.

[Compare a ledger with a provider's report](https://github.com/Costroid/costroid/blob/main/docs/reconcile.md) is how Costroid computes each key.

### Idempotence

A row replaces the stored row of the same key, with two exceptions. A `final` row is never replaced by one that is not final. A row whose `data_refreshed_at` is earlier than the stored row's is ignored; when either is null, this exception does not apply. A body that names one key on two lines is invalid.

The answer counts the rows `stored`, `unchanged` and `ignored`. A row is `unchanged` when the stored row of its key holds the same values.

The whole body is validated before the first write. One bad line refuses it with `RECONCILIATION_INVALID`, names the line in `error.line`, and stores nothing. A body is stored whole or not at all, for a storage failure as for a bad line. On a 5xx the sender sends the same body again, which the replace rule makes safe.

### What it proves, and the scope

The platform does not read the provider's report. A reconciliation result is the tenant's own job's statement about its own key, sent under the tenant's token. The platform shows it as stated, with who sent it and when, and never as its own measurement. It changes no row's grade or basis.

`reconciliations:write` allows `PUT /reconciliations` and `GET /reconciliations?source=&credential=&from=&to=`. `GET` answers the stored row of each day from `from` to `to`, both included, with when it arrived, the token that sent it and the run that sent it, if any. `from` to `to` spans at most 92 days.

The run token is optional. It proves only which run sent the body. A sender that sends it sends `Costroid-Installation-Id` beside it, and the platform checks both as on an export. The job that reconciles is a scheduled job where the provider's admin key lives, not a pull request's job.

In releases after 1.0.0-alpha.26, Costroid's sender is `costroid reconcile --export`. It sends what `--out` writes, and a sender of this version adds `compared_at` to each row.

### How a reader joins it to a pull request

A pull request's rows fall in one or more credential-days: their `SubAccountId`, and the UTC day of their `ChargePeriodStart`. The pull request reads:

- `reconciled` when every one of its credential-days is `matched` and none has `dollars.verdict` `outside`;
- `not reconciled` when any is `tokens_miss`, `price_miss` or `outside`;
- `pending` otherwise, a missing result included.

A later day of a span reads by its first day's row, the row of `span.from`. When that row is not stored, because it was sent in another body or not sent, the later day reads `pending`. A reader never takes a later row's `state` alone as the verdict, because the dollar verdict lives only on the first row.

`no_bill` is compatible with reconciled: dollars are compared only where a bill exists. A reader that shows `final` uses four readings: "Reconciled", "Reconciled, provisional" (all matched, at least one day not final), "Not reconciled" and "Pending". Each is a stated value: the tenant's own job said it, and the reader shows who sent it and when.

A result is about a credential's whole day, not one pull request. On a key several runs share, `matched` says all their rows together match the provider. A `matched` row with `final` false can still move.

### Limits

`GET /quotas` states each limit, and the first four can only rise.

| Quota                           | Limit     | Bounds                                                                                           |
| ------------------------------- | --------- | ------------------------------------------------------------------------------------------------ |
| `max_reconciliation_lines`      | 500       | The lines of one body                                                                            |
| `max_reconciliation_bytes`      | 1,048,576 | One body, in bytes                                                                               |
| `max_reconciliation_line_bytes` | 16,384    | One line, in bytes                                                                               |
| `reconciliations_per_day`       | 48        | The bodies stored in a UTC day, two sends an hour from a scheduled job, beside `exports_per_day` |
| `max_reconciliation_range_days` | 92        | The days one `GET /reconciliations` spans                                                        |

A body past the first three answers 413 `RECONCILIATION_TOO_LARGE` and stores nothing.

### Refusals

A request is refused before anything is stored.

| Code                                  | Status | Meaning                                                                                                                       |
| ------------------------------------- | ------ | ----------------------------------------------------------------------------------------------------------------------------- |
| `TOOL_INPUT_INVALID`                  | 400    | A header is missing or malformed, including a Costroid-Run-Token sent without Costroid-Installation-Id                        |
| `TOOL_INPUT_INVALID`                  | 400    | A query parameter is missing or malformed, to is before from, or the range spans more than max_reconciliation_range_days days |
| `AUTH_TOKEN_INVALID`                  | 401    | The token is absent, unknown, expired or revoked                                                                              |
| `AUTH_TOKEN_SCOPE`                    | 403    | The token lacks `reconciliations:write`                                                                                       |
| `RUN_TOKEN_INVALID`                   | 403    | The run token fails verification                                                                                              |
| `RUN_TOKEN_OWNER_MISMATCH`            | 403    | The run token names another owner than the installation                                                                       |
| `NOT_FOUND`                           | 404    | The platform does not mount this version                                                                                      |
| `INSTALLATION_NOT_BOUND`              | 409    | This tenant holds no active binding of the installation, including a revoked or displaced one                                 |
| `RECONCILIATION_TOO_LARGE`            | 413    | The body is past a limit the platform states in `GET /quotas`                                                                 |
| `RECONCILIATION_INVALID`              | 422    | A line is not a row of this version, or repeats the key of an earlier line. The answer names the line                         |
| `QUOTA_RECONCILIATIONS_PER_DAY`       | 429    | The body would pass `reconciliations_per_day`                                                                                 |
| `INSTALLATION_PROOF_KEYS_UNAVAILABLE` | 503    | GitHub's key set cannot be read. Retry inside the run token's window                                                          |

The platform answers these sentences, and `examples/` holds each:

| Code                            | Sentence                                                                                                                         | Example                                                                                                                                     |
| ------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| `TOOL_INPUT_INVALID`, `PUT`     | `A header is missing or malformed, including a Costroid-Run-Token sent without Costroid-Installation-Id.`, this path's alone     | [`Error.reconciliation-headers.json`](examples/Error.reconciliation-headers.json)                                                           |
| `TOOL_INPUT_INVALID`, `GET`     | `A query parameter is missing or malformed, to is before from, or the range spans more than max_reconciliation_range_days days.` | [`Error.reconciliation-query.json`](examples/Error.reconciliation-query.json)                                                               |
| `RECONCILIATION_TOO_LARGE`      | `The body is past a limit the platform states in GET /quotas.`                                                                   | [`ReconciliationRefusal.RECONCILIATION_TOO_LARGE.bytes.json`](examples/ReconciliationRefusal.RECONCILIATION_TOO_LARGE.bytes.json)           |
| `RECONCILIATION_INVALID`        | `Line 3 is not a row of this version.`, with `line` 3                                                                            | [`ReconciliationRefusal.RECONCILIATION_INVALID.not-a-row.json`](examples/ReconciliationRefusal.RECONCILIATION_INVALID.not-a-row.json)       |
| `RECONCILIATION_INVALID`        | `Line 5 repeats the key of an earlier line.`, with `line` 5                                                                      | [`ReconciliationRefusal.RECONCILIATION_INVALID.repeated-key.json`](examples/ReconciliationRefusal.RECONCILIATION_INVALID.repeated-key.json) |
| `QUOTA_RECONCILIATIONS_PER_DAY` | `This body would pass the tenant's reconciliations_per_day limit.`                                                               | [`ReconciliationRefusal.QUOTA_RECONCILIATIONS_PER_DAY.json`](examples/ReconciliationRefusal.QUOTA_RECONCILIATIONS_PER_DAY.json)             |

A sender that meets 429 keeps the rows and warns. It never fails a check on that answer, because nothing in the rows is wrong and they can be sent later.

## Quota signals

`GET /quotas` answers every limit that applies to the tenant. Each export answer also carries `Costroid-Quota-State`, the most urgent state across every quota, `reconciliations_per_day` included: `ok`, `approaching` at 80% of a limit, or `exhausted`.

Three quotas bound exports. `exports_per_day` counts the batches accepted for ingest in a UTC day, restatements included, and a repeat of bytes already held is not counted. `export_bytes_per_day` sums their bodies in bytes. `max_batch_bytes` bounds one body in bytes.

Five bound reconciliations, under [Limits](#limits). One bounds a provider's bills: `bills_per_day` counts the files accepted in a UTC day, a repeat of bytes already held is not counted, and `max_batch_bytes` bounds each. One bounds a tenant's counts: `unit_counts_per_day` counts the documents that changed a day, in a UTC day, and the same counts sent again are not counted. There is none on a key's spend, because an attested key holds one, none on how a run ended, because each source keeps one run, and none on the costs so far, because each source keeps one document.

Six bound what a CI job states, each counted by itself:

| Quota | Counts, in a UTC day | Limit | Refused with |
| ----- | -------------------- | ----- | ------------ |
| `merges_per_day` | The facts `PUT /merges/{merge_id}` stored | 5,000 | `QUOTA_MERGES_PER_DAY` |
| `closures_per_day` | The closures `PUT /closures/{closure_id}` stored | 5,000 | `QUOTA_CLOSURES_PER_DAY` |
| `reverts_per_day` | The reverts `PUT /reverts/{revert_id}` stored | 5,000 | `QUOTA_REVERTS_PER_DAY` |
| `sweeps_per_day` | The sweeps `PUT /sweeps/{sweep_id}` stored | 5,000 | `QUOTA_SWEEPS_PER_DAY` |
| `attestations_per_day` | The attestations `PUT /credentials/{key_id}` stored | 5,000 | `QUOTA_ATTESTATIONS_PER_DAY` |
| `estimates_per_day` | The statements `PUT /estimates/{estimate_id}` stored | 5,000 | `QUOTA_ESTIMATES_PER_DAY` |

A document that takes the place of another is counted. One that is already held is not: it answers 200 past the limit too, and a document in conflict answers its own 409. The limits stand against a token that invents repositories. Two hundred repositories swept every hour send 4,800 sweeps a day. `GET /quotas` states the limit of the tenant, and a sender reads it there.

A refused export answers 429 with `Retry-After` and an error code named after the quota, such as `QUOTA_EXPORTS_PER_DAY`, and stores nothing. A refused reconciliation body does the same, and so does a refused statement of the six above, whose `Retry-After` is the time to midnight UTC. The sentence of each is in its example, such as [`examples/MergeRefusal.QUOTA_MERGES_PER_DAY.json`](examples/MergeRefusal.QUOTA_MERGES_PER_DAY.json). A quota refusal never changes a check conclusion, and the sender keeps the rows and retries.

A reader takes the limits it knows by their names and passes over any other, so that a later version can name one more.

## Changes from 0.22

- `GET /identity` states version `0.23` in `contract`. The rows of an export are unchanged: `focus-row/v0.14` with `tags/v0.9`, on FOCUS 1.5.
- New: `PUT /costs-so-far/{source}`, under [The costs so far](#the-costs-so-far). A bill ends on a day, and nothing here said what had been spent since. The provider's own page did.
- `bills:write` allows the new path. No scope is added, so the token that sends the bill sends the costs so far without being minted again.
- Nothing else changes. Every other path, scope, refusal and limit is as version 0.22 has it.

## Changes from 0.21

- `GET /identity` states version `0.22` in `contract`. The rows of an export are unchanged: `focus-row/v0.14` with `tags/v0.9`, on FOCUS 1.5.
- New: `PUT`, `GET` and `DELETE /reverts/{revert_id}`, one merged pull request that says it reverted another, and `GET /reverts`, what some pull requests revert, under [The revert](#the-revert). A merge fact says that a pull request merged, and nothing said that it was reverted later, so a cost per merged pull request could not be read beside what of it was undone.
- New: the key `reverts` of a sweep, under [The sweep](#the-sweep). Without it a reader could not tell "nothing was reverted" from "no revert was sent".
- `merges:write` allows the new paths. No scope is added, so an integration token that sends merge facts sends reverts without being minted again. A merge fact, a closure and their rules are unchanged.
- `examples/RevertCase.*.json` and `examples/RevertReadCase.*.json` are the test vectors of the revert's table and of its reading, and `examples/ClosureRunCase.*.json` holds the run token of a revert too.
- New: the quotas `merges_per_day`, `closures_per_day`, `sweeps_per_day`, `attestations_per_day` and `estimates_per_day`, and `reverts_per_day` for the new statement, under [Quota signals](#quota-signals), and 429 with the code of each on its `PUT`. Version 0.21 said that merge facts and credential statements have no quota and said nothing of the other three. A sender past a limit met an answer that the contract did not hold.
- `region` can be left out of the tenant that `GET /identity` answers. A platform on a tenant's own server has no region, and had to state two letters that mean nothing.
- Nothing else changes. Every other path, scope, refusal and limit is as version 0.21 has it.

## Changes from 0.20

- `GET /identity` states version `0.21` in `contract`. The rows of an export are unchanged: `focus-row/v0.14` with `tags/v0.9`, on FOCUS 1.5.
- New: `PUT /unit-counts/{metric}/{day}`, under [The counts of a day](#the-counts-of-a-day). What one order cost needs the number of orders, and a person had to type it or bring a file each month.
- New: the scope `unit_counts:write`, which allows that request and stands alone in its token, and the quota `unit_counts_per_day`.
- Nothing else changes. Every other path, scope, refusal and limit is as version 0.20 has it.

## Changes from 0.18

- `GET /identity` states version `0.20` in `contract`. The rows of an export are unchanged: `focus-row/v0.14` with `tags/v0.9`, on FOCUS 1.5.
- New: `PUT` and `GET /bills/{source}/{month}`, under [The provider's bill](#the-providers-bill). Every cloud bill can come by itself, and the bills of Anthropic and OpenAI needed a person every month, because their reports open only to a key that no other service should hold.
- New: `PUT /bill-runs/{source}`, under [How a run ended](#how-a-run-ended). A run that failed looked like a provider that was late.
- New: the scope `bills:write`, which allows the three and stands alone in its token, and the quota `bills_per_day`.
- Nothing else changes. Every other path, scope, refusal and limit is as version 0.18 has it.

## Changes from 0.16

- `GET /identity` states version `0.18` in `contract`. The rows are unchanged: `focus-row/v0.14` with `tags/v0.9`, on FOCUS 1.5.
- `POST /opportunity-matches` also answers the entries of a list of cheaper settings, under [An entry of a list](#an-entry-of-a-list). The bill can prove such a saving only from the day the change was made, and a person had to state that day by hand.
- Each match has three more keys, `named_on`, `resources` and `changes`, and its `pattern` and `finding_month` can be null. All eight keys are always there.
- Nothing else changes. Every other path, scope, refusal and limit is as version 0.16 has it.

## Changes from 0.15

- `GET /identity` states version `0.16` in `contract`. The rows are `focus-row/v0.14` with tags `tags/v0.9`, still on FOCUS 1.5, and `Costroid-Focus-Version` is still `1.5`. The CSV header is version 0.15's, byte for byte.
- A request that searched the web has one more row, in `Requests`, under [Web searches](../../focus-row/v0.14/README.md#web-searches). A provider bills searches beside tokens, and no row held them, so a run read as cheaper than its bill.
- An estimate's row can carry `costroid/sku_monthly_change`, and a part that leaves a SKU has a row at 0 of it. A resource's change stood once for all its SKUs, so a change of a machine's size could be put down to the disk beside it.
- New: `PUT` and `GET /estimates/{estimate_id}`, under [The estimate that priced nothing](#the-estimate-that-priced-nothing). A push that took a change out sent no row, so the estimate it withdrew still counted. `rows:write` allows both, so no token has to be issued again.
- `UsageReadingList` always holds `closed_accounts`. A month could be whole on a person's word, and the answer did not say so.
- `examples/FocusRow.export-body-of-a-whole-run.csv` holds a web search's row and the new tag.
- Nothing else changes. Every other path, scope, refusal and limit is as version 0.15 has it.

## Changes from 0.14

- `GET /identity` states version `0.15` in `contract`. The rows are unchanged: `focus-row/v0.13` with `tags/v0.8`, on FOCUS 1.5.
- New: the installation id `gitlab-instance:<host>` and the proof kind `stated`, under [A GitLab the tenant runs](#a-gitlab-the-tenant-runs). A team on its own GitLab server had no installation to send anything under.
- New: the refusal `INSTALLATION_STATED`, on `PUT` and `DELETE /installations/{installation_id}`.
- New: the grade `instance_verified` of a merge fact, the refusal `RUN_TOKEN_KEY_UNKNOWN` and the claims of [From a GitLab the tenant runs](#from-a-gitlab-the-tenant-runs). A closure and a sweep keep their two grades.
- `examples/MergeRunCase.*.json` cover the third issuer.
- `PUT` and `DELETE /closures/{closure_id}` and `PUT /sweeps/{sweep_id}` take a run token from GitLab.com, under [A closure and a sweep from GitLab.com](#a-closure-a-revert-and-a-sweep-from-gitlabcom). Every closure and sweep from GitLab read `unverified`, though its merge fact did not. Their `INSTALLATION_PROOF_KEYS_UNAVAILABLE` can now be about GitLab's keys.
- `examples/ClosureRunCase.*.json` are test vectors for the run token on those paths.
- New: the refusals `MERGE_FACT_AFTER_RUN_TOKEN` and `CLOSURE_AFTER_RUN_TOKEN`, for GitHub's run tokens as for GitLab's. A verified run could state any instant, so a merge could read as proven in a year that has not come.
- Nothing else changes. Every other path, scope, refusal and limit is as version 0.14 has it, and a run token from GitLab is refused on each.

## Changes from 0.13

- `GET /identity` states version `0.14` in `contract`. The rows are unchanged: `focus-row/v0.13` with `tags/v0.8`, on FOCUS 1.5.
- `PUT /merges/{merge_id}` takes a run token from GitLab.com, under [From GitLab.com](#from-gitlabcom). Every merge fact from GitLab read `unverified`, so a reader that names verified merges alone could name none of a GitLab team's.
- The `INSTALLATION_PROOF_KEYS_UNAVAILABLE` of that path can now be about GitLab's keys.
- `examples/MergeRunCase.*.json` are test vectors for the run token on that path.
- Nothing else changes. Every other path, scope, refusal and limit is as version 0.13 has it, and a run token from GitLab is refused on each.

## Changes from 0.12

- `GET /identity` states version `0.13` in `contract`. The rows are `focus-row/v0.13` with tags `tags/v0.8`, still on FOCUS 1.5, and `Costroid-Focus-Version` is still `1.5`. The CSV header has one more column, `ResourceId`, before `ServiceCategory`.
- An estimate row can carry the id the bill writes for its resource. A ledger held an estimate beside the bill with no way to join them, so nothing could say what a merged change then cost.
- New: `POST /usage-readings`, under [The usage reading](#the-usage-reading), and the scope `usage:read` that allows it, which a token holds alone. A plan states no quantity of use, so a person typed what the bill already held.
- Nothing else changes. Every other path, scope, refusal and limit is as version 0.12 has it.

## Changes from 0.11

- `GET /identity` states version `0.12` in `contract`. The rows are `focus-row/v0.12` with tags `tags/v0.8`, still on FOCUS 1.5, and `Costroid-Focus-Version` is still `1.5`. The CSV header is version 0.11's, byte for byte.
- An estimate row can carry the tags `tags/v0.8` adds: `costroid/resource`, `costroid/monthly_change` and `costroid/project`. A ledger held an estimate's resource and its change in the words of `ChargeDescription` alone, so nothing could read them beside the bill. No version before this one names the three, so a sender by an earlier version leaves them out.
- The estimate row of `examples/FocusRow.export-body-of-a-whole-run.csv` carries them.
- Nothing else changes. Every path, scope, refusal and limit is as version 0.11 has it.

## Changes from 0.10

- `GET /identity` states version `0.11` in `contract`. The rows are unchanged: `focus-row/v0.11` with `tags/v0.7`, on FOCUS 1.5.
- New: the optional key `opportunities` of a merge document and of the stored fact, under [A pull request's opportunities](#a-pull-requests-opportunities). A merge fact said that a pull request merged, and nothing said which saving it was meant to make, so nothing could measure it from the merge. A document with the key is refused on the path of version 0.10 or earlier, as any unknown key is.
- New: `POST /opportunity-matches`, under [The opportunity match](#the-opportunity-match), and the scope `opportunities:read` that allows it. The finding on the bill and the change to the resource it names stood in two products, and no path joined them.
- Nothing else changes. Every other path, scope, refusal and limit is as version 0.10 has it.

## Changes from 0.9

- `GET /identity` states version `0.10` in `contract`. The rows are `focus-row/v0.11` with tags `tags/v0.7`, still on FOCUS 1.5, and `Costroid-Focus-Version` is still `1.5`. The CSV header is version 0.9's, byte for byte.
- A row can carry the tags `tags/v0.7` adds: `costroid/workload`, `costroid/uncached_unit_price`, and `costroid/estimate_quality` with `costroid/price_bundle` on an estimate row. No version before this one names them, so a sender by an earlier version leaves them out.
- An estimate row priced from a price the provider varies, such as a Spot price, states `PricingCategory` `Dynamic`. Under version 0.9 it states `Standard`.
- `x_CostroidRequestKey` stands on every row that is not an estimate's, and names a request or the turn or run its agent reports. Under version 0.9 the row contract required it on cache writes alone. This version still asks no ledger to read it.
- An estimate row states `CredentialId`, `RequesterDetails` and `SkuPriceDetails` as null.
- `examples/FocusRow.export-body-of-a-whole-run.csv` is a body of such rows, and `examples/rejected/FocusRow.a-request-row-without-a-request-key.json` is a row `focus-row/v0.8` admits and `focus-row/v0.11` does not.
- Nothing else changes. Every path, scope, refusal and limit is as version 0.9 has it.

## Changes from 0.8

- `GET /identity` states version `0.9` in `contract`. The rows are unchanged: `focus-row/v0.8` with `tags/v0.6`, on FOCUS 1.5.
- New: `PUT`, `GET` and `DELETE /closures/{closure_id}`, a pull request closed without a merge, and `GET /closures`, which of some pull requests hold one, under [The closure](#the-closure). A merge fact says a pull request merged, and nothing said that one ended another way, so a reader could not tell a pull request closed without a merge from one still open.
- New: `PUT` and `GET /sweeps/{sweep_id}`, under [The sweep](#the-sweep). Without it a reader could not tell "nothing closed" from "no closure was sent".
- `merges:write` allows the new paths. No scope is added, so an integration token that sends merge facts sends closures and sweeps without being minted again.
- A merge fact outranks a closure of the same pull request. The merge fact's own rules are unchanged.
- A sender may send by different versions on different paths, under [Between the two sides](#between-the-two-sides). Version 0.8 did not say so; senders already did it.
- `examples/ClosureCase.*.json` are the closure table's test vectors, which `scripts/validate.mjs` checks against the table's rules.
- Nothing else changes.

## Changes from 0.7

- `GET /identity` states version `0.8` in `contract`. Rows are `focus-row/v0.8` with tags `tags/v0.6`, on FOCUS 1.5, and `Costroid-Focus-Version` is `1.5`. The row adds `CredentialId`, `PrincipalId`, `RequesterDetails`, `SkuPriceDetails` and `x_CostroidRequestKey`, and every column of `focus-row/v0.6` keeps its meaning. No integration version names `focus-row/v0.7`. A ledger that does not know FOCUS 1.5 refuses such a body whole, as `UNKNOWN_FOCUS_VERSION`, and never drops a column, under [Failed batches](#failed-batches).
- New: 409 `EXPORT_BATCH_HELD_ELSEWHERE`, for a request whose bytes are another active batch's, under [The same bytes under another batch id](#the-same-bytes-under-another-batch-id). On version 0.7 a later attempt that sent an earlier attempt's rows under a new batch id added them, and every reading that sums across batches counted them twice. `examples/ExportCase.*.json` are its test vectors.
- A repeat of the bytes a batch last accepted answers 200 under no run token or any run token that verifies, before the batch's attempt is read, and is never `EXPORT_BATCH_RUN_BOUND`. A run token that does not verify is refused first. A platform of version 0.7 already answered so; version 0.7's text did not say it. `RestatementCase` gains `same_bytes`, `bytes_held_by` and `run_token_verifies`, and the effect `unchanged`.
- `EXPORT_BATCH_RUN_BOUND` answers its sentence, which states that a batch belongs to one attempt. Version 0.7's example held a stand-in.
- A batch holds the rows of one run attempt, and a ledger reads a row's attempt from its batch.
- A batch that came with a run token can hold `unverified` rows, which read `unattributed`, under [What a ledger grades](#what-a-ledger-grades). Both sides already read them so.
- A row's charge period is stated, and an estimate row's: a whole UTC month or whole UTC days, up to one year after the day it is sent, with a stated run identity, under [A row's charge period](#a-rows-charge-period).
- `x_CostroidRequestKey` names a row's request. This version asks no ledger to read it.
- An attesting run is its repository and run id, in any attempt. The same attestation from a later attempt is answered as the first was, so a minting job run again is not refused. Another key from a later attempt is `CREDENTIAL_ATTESTING_RUN_USED`, where version 0.7 stored it. An attestation stored under version 0.7 counts in any attempt.
- A closing run states the spend of a key only as the attesting run registered it, before the run the key is for completed. It is the sender's rule, and no vector holds it.
- `ReconciliationRow` gains the required `compared_at`, the place its figures from the cost report were compared at, or null on a pending row.
- A ledger records the version each statement came under, and answers a stored statement on each version's path in that version's shape, under [Statements stored under an earlier version](#statements-stored-under-an-earlier-version).
- Step 2 of the credential paths' order of checks is reached only on an older version's path. Version 0.7's vector for it held a scope no version defines, which is no token: `rejected/CredentialCase.AUTH_TOKEN_SCOPE.no-scope-of-this-version.json` is gone.
- The audience's length is read from a recorded run: GitHub held audiences of 142, 148 and 256 characters whole.
- A row that states the `recording` value of `costroid/origin`, which `tags/v0.6` adds, fails its batch `ROW_ORIGIN_REFUSED`, as a row from a developer's machine does. The failure's sentence names both kinds of row.
- Nothing else changes. The binding rules, the merge fact, the reconciliation row's other keys and every limit are as version 0.7 has them.
