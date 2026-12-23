# Costroid FOCUS row, version 0.14

Version 0.14 is [version 0.13](../v0.13/README.md) with a row for the web searches of a model request. A provider charges for a search beside the tokens, so a run's rows left out a part of its cost. [Web searches](#web-searches) states the row. An infrastructure estimate's rows can say what a change does at each SKU, with the tag set [version 0.9](../../tags/v0.9/README.md). The columns stay, and the rows stay on FOCUS 1.5. [Changes from 0.13](#changes-from-013) lists each change.

A row of an earlier version stays readable, and a 0.13 row is a 0.14 row as it stands.

One FOCUS Cost and Usage row per model request per token class, and one for its web searches. The schema is [`row.schema.json`](row.schema.json). `examples/request-rows.csv` is what Costroid exports. `examples/request-rows.jsonl` holds the same rows as JSON lines, and `examples/request-rows-strict.jsonl` holds them in the strict profile. `examples/recorded-request-row.json` is a row of a recorded run. `examples/estimate-row-at-a-spot-price.json` is a row of an infrastructure estimate at a Spot price, `examples/estimate-row-of-a-resource.json` is one that names its resource, its project and its monthly change, and `examples/estimate-row-of-a-billed-resource.json` is one that names the resource by the id on the bill too. `examples/request-row-on-a-gateway-key.json` is a row whose credential is a key a gateway made, `examples/request-row-at-the-fallback-price.json` is a row the catalog's fallback tier priced, and `examples/run-row-of-a-whole-session.json` is a cache write that one model's whole run reports, with no request of its own.

All names and figures in `examples/` are synthetic.

## The rows declare FOCUS 1.5

FOCUS 1.5 is the current ratified version. Its tag, `v1.5`, is the newest on the [specification repository](https://github.com/FinOps-Open-Cost-and-Usage-Spec/FOCUS_Spec/releases/tag/v1.5), on commit `09d09ab07fbbb098eea09452222154c5d14eb407`, released 2026-12-03, retrieved 2026-12-13. The FinOps Foundation states that its Steering Committee ratified it on 2026-12-03 ([Introducing FOCUS 1.5](https://www.finops.org/insights/introducing-focus-1-5/), retrieved 2026-12-13).

The header decides the version. FOCUS 1.5 adds four columns to the Cost and Usage dataset: `AllocatedServiceName`, `CredentialId`, `PrincipalId` and `RequesterDetails`. This header carries the last three, which no earlier version defines, so a reader that knows FOCUS 1.0 to 1.4 alone cannot read it as any of them. A sender that states the version beside the rows states `1.5`. [Integration contract version 0.10](../../integration/v0.10/README.md) carries these rows, and its `Costroid-Focus-Version` header is `1.5`. Costroid Platform reads FOCUS 1.0 through 1.5.

`AllocatedServiceName` is absent. FOCUS 1.5 lists it under the operating model condition Includes Split Cost Allocation, and says it "MUST be null when AllocatedMethodId is null" ([AllocatedServiceName, FOCUS 1.5](https://github.com/FinOps-Open-Cost-and-Usage-Spec/FOCUS_Spec/blob/v1.5/specification/datasets/cost_and_usage/columns/allocatedservicename.md), retrieved 2026-12-13). A row of this version allocates no cost and carries no `AllocatedMethodId`.

## Columns

The row carries the columns of version 0.10 and six more. A strict row carries one more custom column. A blank CSV cell is null. `Tags`, `RequesterDetails` and `SkuPriceDetails` are JSON, serialized in CSV. The columns FOCUS makes conditional and that do not apply here are absent, not blank.

| Column                                   | Value                                                                                                                      |
| ---------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| `ChargeCategory`                         | `Usage`                                                                                                                    |
| `ChargeClass`                            | Null                                                                                                                       |
| `ChargeFrequency`                        | `Usage-Based`                                                                                                              |
| `ChargePeriodStart`, `ChargePeriodEnd`   | The request, in whole UTC seconds. The end is exclusive and after the start                                                |
| `BillingPeriodStart`, `BillingPeriodEnd` | The UTC month of the charge                                                                                                |
| `ServiceCategory`                        | `AI and Machine Learning`                                                                                                  |
| `ServiceSubcategory`                     | `Generative AI`                                                                                                            |
| `ServiceProviderName`                    | Who served the request                                                                                                     |
| `HostProviderName`                       | The host, when exposed. Otherwise the service provider                                                                     |
| `InvoiceIssuerName`                      | Who invoices for it                                                                                                        |
| `BillingAccountId`, `SubAccountId`       | The provider's account, and the narrowest scope the credential maps to                                                     |
| `CredentialId`                           | On a model request's row, the credential `SubAccountId` states. See [Requester attribution](#requester-attribution)        |
| `PrincipalId`                            | Null                                                                                                                       |
| `RequesterDetails`                       | One `Credential` entry beside a `CredentialId`. Null where `CredentialId` is null                                          |
| `SkuId`, `SkuMeter`                      | The model and token class, and the token class alone. On a search's row the class is `web_search`                          |
| `SkuPriceId`                             | The price catalog entry                                                                                                    |
| `SkuPriceDetails`                        | The model a request is priced as and its token class's properties. See [SKU price details](#sku-price-details)             |
| `PricingCategory`                        | `Standard`, or `Dynamic` on an estimate priced from a price the provider varies. See [Pricing category](#pricing-category) |
| `RegionId`, `RegionName`                 | The region the request was held to, in both. Null on default routing                                                       |
| `ResourceId`                             | On an estimate's row, the resource's id on the bill. See [The resource on the bill](#the-resource-on-the-bill)             |
| `PricingQuantity`, `PricingUnit`         | Tokens divided by 1000000, and `1000000 Tokens`. Searches divided by 1000, and `1000 Requests`                             |
| `ConsumedQuantity`, `ConsumedUnit`       | The token count and `Tokens`, the vendor's credit count and `Credits`, or the number of searches and `Requests`            |
| `Tags`                                   | The [tag set](../../tags/v0.9/README.md), serialized as JSON in CSV                                                        |
| `x_CostroidRowId`                        | SHA-256 of `<request id>:<token class>`. See [Row ids](#row-ids)                                                           |
| `x_CostroidRequestKey`                   | SHA-256 of `<id>:cache_write_5m`. See [The request key](#the-request-key)                                                  |
| `x_CostroidServiceTier`                  | The service tier, as the catalog names it. Null when the source states none                                                |
| `x_CostroidCatalogVersion`               | The catalog version that priced the row. Required on `measured` and `list_equivalent` rows, and on every `recording` row   |
| `x_CostroidOvershootBound`               | Concurrency times `max_tokens` times price. Required on `gateway-precheck`                                                 |
| `x_CostroidMeasuredCost`                 | On a strict row alone: the default row's `EffectiveCost`. See [Profiles](#profiles)                                        |

## Pricing category

FOCUS 1.5 says "PricingCategory MUST be "Dynamic" when pricing is determined by the service provider and may change over time", and defines Dynamic as "Charges priced at a variable rate determined by the service provider", such as interruptible resources ([PricingCategory, FOCUS 1.5](https://github.com/FinOps-Open-Cost-and-Usage-Spec/FOCUS_Spec/blob/v1.5/specification/datasets/cost_and_usage/columns/pricingcategory.md), lines 19 and 27, retrieved 2026-12-21). FOCUS 1.4 says the same.

A model request is priced at the catalog's rate, so a request row states `Standard`. An infrastructure estimate states `Dynamic` when the price it used is one the provider may change at any time, such as a Spot or preemptible price, and `Standard` otherwise. The schema accepts `Dynamic` only on a row whose `costroid/cost_basis` is `estimate`. Such a row's `ChargeDescription` also says the day the price was read, because the next day's price may differ.

## Regions

FOCUS makes `RegionId` conditional: it "MUST NOT be null when a resource or service is operated in or managed from a distinct region", and it "MAY be null" otherwise. `RegionName` "MUST be null when RegionId is null" and "MUST NOT be null when RegionId is not null" ([RegionId, FOCUS 1.3](https://github.com/FinOps-Open-Cost-and-Usage-Spec/FOCUS_Spec/blob/v1.3/specification/datasets/cost_and_usage/columns/regionid.md), [RegionName, FOCUS 1.4](https://github.com/FinOps-Open-Cost-and-Usage-Spec/FOCUS_Spec/blob/v1.4/specification/datasets/cost_and_usage/columns/regionname.md), both retrieved 2026-11-01).

Default routing is no distinct region, so `global` never appears: the column is null. A provider states a region by a short code, and the row repeats it in `RegionName`, because no provider states a display name in its usage data.

## Requester attribution

FOCUS 1.5 names the credential behind a charge in `CredentialId`, the principal in `PrincipalId`, and what is known of each in `RequesterDetails` ([Requester Details, FOCUS 1.5](https://github.com/FinOps-Open-Cost-and-Usage-Spec/FOCUS_Spec/blob/v1.5/specification/datasets/cost_and_usage/columns/requesterdetails.md), retrieved 2026-12-13).

On a model request's row, `CredentialId` is the credential the row's `SubAccountId` states, byte for byte. It is null where `SubAccountId` is null, and where `SubAccountId` is the row's `costroid/session_id`, because a session id names no credential. `SubAccountId` keeps its value, so a reader of version 0.10 reads the credential where it always did.

On an estimate's row `CredentialId` is null, whatever `SubAccountId` says. An estimate read from a FOCUS file states the file's sub-account there, which is an account and not a credential, and an infrastructure estimate states none. `examples/estimate-row-naming-a-sub-account.json` is such a row. FOCUS 1.5 says CredentialId "MUST NOT contain a credential value that authenticates a request" ([CredentialId, FOCUS 1.5](https://github.com/FinOps-Open-Cost-and-Usage-Spec/FOCUS_Spec/blob/v1.5/specification/datasets/cost_and_usage/columns/credentialid.md), line 20, retrieved 2026-12-13). A writer never writes such a value in either column. Costroid's FOCUS 1.5 export refuses a row whose `SubAccountId` reads like a key before it writes anything.

`RequesterDetails` is null exactly when `CredentialId` is null. Otherwise it holds one entry, `"key": "Credential"`, whose value holds one property:

| The credential                                             | The value                         | Why                                                                                      |
| ---------------------------------------------------------- | --------------------------------- | ---------------------------------------------------------------------------------------- |
| A key a gateway made, 64 lower-case hexadecimal characters | `{"Type": "API Key"}`             | Costroid's gateway commands made the key, so its kind is known                           |
| Any other credential                                       | `{"x_CredentialBasis": "stated"}` | A name the source or the user states. The writer does not know its kind and guesses none |

FOCUS 1.5's schema for the entry requires its value to hold at least one property, so an empty value is never written.

`PrincipalId` is null on every row. No source a writer reads names the principal behind a credential.

## SKU price details

`SkuPriceDetails` holds the properties FOCUS 1.5 defines for AI model billing that a row can state ([SkuPriceDetails, FOCUS 1.5](https://github.com/FinOps-Open-Cost-and-Usage-Spec/FOCUS_Spec/blob/v1.5/specification/datasets/cost_and_usage/columns/skupricedetails.md), retrieved 2026-12-13), and one custom property.

- `ModelId` is the model the row is priced as: the one its `SkuId` names, between its first and last slash. It is the same on every row of one `SkuPriceId`, except at a fallback price, under [Four departures from FOCUS 1.5](#four-departures-from-focus-15). The model the agent reported stays in `costroid/model`, which can differ where a repository prices one name as another model.
- `TokenDirection` and `TokenCacheAction` follow the token class, as the table below says.
- `x_CacheWriteLifetime` is a cache write's lifetime. FOCUS 1.5 says cache retention duration is not a value of `TokenCacheAction` (note 4 of the column), and a custom property begins with `x_` (line 40).

The row states no `ModelDeveloper`, `ModelFamily` or `ModelVersion`, and no other property.

An estimate's row states `SkuPriceDetails` as null. FOCUS 1.5 also defines properties of infrastructure, such as `InstanceType`, `CoreCount` and `MemorySize`, and says the column "SHOULD include all FOCUS-defined SKU Price properties listed below that are applicable" (line 30 of the column). A price bundle states some of them for some parts. This version leaves them out, and a later version may state them.

| Class                   | `TokenDirection` | `TokenCacheAction` | `x_CacheWriteLifetime` |
| ----------------------- | ---------------- | ------------------ | ---------------------- |
| `input_uncached`        | `Input`          | `Uncached`         | Absent                 |
| `cache_read`            | `Input`          | `Read`             | Absent                 |
| `cache_write_5m`        | `Input`          | `Write`            | `5m`                   |
| `cache_write_1h`        | `Input`          | `Write`            | `1h`                   |
| `cache_write_30m`       | `Input`          | `Write`            | `30m`                  |
| `cache_write_12h`       | `Input`          | `Write`            | `12h`                  |
| `output`                | `Output`         | Absent             | Absent                 |
| `reasoning_output`      | Absent           | Absent             | Absent                 |
| `cached_input_reported` | Absent           | Absent             | Absent                 |
| `web_search`            | Absent           | Absent             | Absent                 |

`output` counts reasoning, so it meters tokens generated in a response and takes no `TokenCacheAction`. The two informational classes repeat tokens a billed row counts and meter nothing, so they state neither property. A search is no token, so its row states `ModelId` alone.

## The resource on the bill

`ResourceId` is the "Identifier assigned to a _resource_ by the service provider" ([ResourceId, FOCUS 1.5](https://github.com/FinOps-Open-Cost-and-Usage-Spec/FOCUS_Spec/blob/v1.5/specification/datasets/cost_and_usage/columns/resourceid.md), retrieved 2026-12-23). An estimate's row holds the id as the provider's bill writes it: an ARN, an instance's id or a bucket's bare name on AWS, and the resource's id in Azure Resource Manager on Azure. `costroid/resource` is another name for the same resource, its address in the plan, and no bill knows it.

It is null in each of these cases:

- The row is no estimate's.
- The plan does not state the id. A resource the change creates has none until it is applied.
- The writer does not know how the bill writes a resource of that type. It leaves the column null and guesses nothing.
- The row does not say in `costroid/repo_visibility` that its repository is `private` or `internal`. An id can hold an account number, and anyone can read what a public repository's checks keep.

The schema holds the last case and the first: a row with a `ResourceId` has the basis `estimate`, names its resource in `costroid/resource`, and states `private` or `internal`. It also refuses `*`, which a bill can write for a charge on no resource in particular.

A null `ResourceId` never says that a charge is on no resource. Two bills can spell one id in two ways, so a reader compares ids with the letters `A` to `Z` read as `a` to `z`.

A writer shows no `ResourceId` in a comment on a pull request.

## The request key

`x_CostroidRequestKey` is the lower-case hexadecimal SHA-256 of the UTF-8 text `<id>:cache_write_5m`, where `<id>` is the text `x_CostroidRowId` hashes before its token class: the provider's request id, or, where the agent reports a turn or a whole run and no request, the stand-in its adapter documents. The key is the `x_CostroidRowId` that unit's five-minute cache write takes, whether or not it wrote one.

Every row of one request or stand-in carries the same key, whatever its class, so a reader can tell one unit's rows apart from another's. A ledger that keeps one unit's cache writes once can do it by the key, whatever lifetime each statement gives them and whatever row id each writer wrote. On a `cache_write_5m` row the key equals the row's own id.

The schema requires the key on every model request's row, that is every row whose `ServiceCategory` is `AI and Machine Learning`, and requires it null on every other row. An estimate is priced from a plan, not from requests, so it has none.

This changes the wording of [version 0.8](../v0.8/README.md#the-request-key), which required the key on cache write rows alone and called it null on a row that sums more than one request. Agents report cache writes at that grain: one model's whole run, one turn, or a session summed on a developer's machine. A row of that grain is restated as a request's row is, so it takes a key too. `examples/run-row-of-a-whole-session.json` is a one-hour cache write of one model's run, whose stand-in is the session and the model.

FOCUS 1.5 gives a request no column of its own, so the key is a custom column. `SkuPriceDetails` cannot hold it: its properties describe a `SkuPriceId`, not one charge of it.

`validate.mjs` recomputes the key from `examples-request-ids.json` on every row that states one, as it recomputes the row id.

## Token classes

`SkuMeter` holds the class. The billed classes are disjoint, so their tokens add up.

| Class                   | Priced | Meaning                                                     |
| ----------------------- | ------ | ----------------------------------------------------------- |
| `input_uncached`        | Yes    | Input tokens read at the full rate                          |
| `cache_read`            | Yes    | Input tokens read from cache                                |
| `cache_write_5m`        | Yes    | Tokens written to a five-minute cache                       |
| `cache_write_1h`        | Yes    | Tokens written to a one-hour cache                          |
| `cache_write_30m`       | Yes    | Tokens written to a 30-minute cache                         |
| `cache_write_12h`       | Yes    | Tokens written to a 12-hour cache                           |
| `output`                | Yes    | Output tokens, reasoning included                           |
| `reasoning_output`      | No     | The reasoning share of `output`, as the provider reports it |
| `cached_input_reported` | No     | The cached input count, as the provider reports it          |

The two informational classes repeat tokens that a billed class already counts. Their costs and unit prices are 0, and their `PricingUnit` and `ConsumedUnit` are `Informational Tokens`, so a sum of `Tokens` never counts them twice.

OpenAI bills cache writes from GPT-5.6 on, at 30 minutes, the default, and at 12 hours ([prompt caching, OpenAI](https://developers.openai.com/api/docs/guides/prompt-caching), retrieved 2026-11-01). Neither fits a five-minute or a one-hour class, so each has its own. A token sits in one class, and a class prices at its own catalog entry. No class stands in for another.

## Web searches

An agent can search the web through its model provider's own tool, and the provider charges for each search beside the tokens: 10 USD per 1,000 searches at Anthropic ([pricing, Anthropic](https://platform.claude.com/docs/en/about-claude/pricing), retrieved 2026-12-21). A request that searched has one more row, with `SkuMeter` `web_search`.

| Column                             | On the row of three searches                                              |
| ---------------------------------- | ------------------------------------------------------------------------- |
| `SkuId`                            | The model the request is priced as, then `web_search`                     |
| `SkuPriceId`                       | The catalog's fee, as in `example-ai:fee:web-search`. It names no model   |
| `ConsumedQuantity`, `ConsumedUnit` | `3`, `Requests`                                                           |
| `PricingQuantity`, `PricingUnit`   | `0.003`, `1000 Requests`                                                  |
| `ListUnitPrice`, `ListCost`        | `10`, `0.03`                                                              |
| `x_CostroidRowId`                  | The SHA-256 of `<request id>:web_search`, under [Row ids](#row-ids)       |
| `x_CostroidRequestKey`             | The request's own, as on its other rows                                   |

Its basis, its tags and its credential are the request's. [`examples/request-row-web-searches.json`](examples/request-row-web-searches.json) is such a row.

- The cost of a request is the sum over its rows, searches with tokens. A sum of tokens reads the rows whose `ConsumedUnit` is `Tokens`, and a search is not among them.
- The tokens of the pages a search returned are input tokens, and stand in the token rows as the agent reports them.
- A search the writer has no price for has no row. A row at 0 would say that it was free. The writer says in the `ChargeDescription` of one of the request's rows that searches are left out, and how many.
- A search that another service answers, at a price of its own, is no charge of the model provider, and has no row here.
- The row counts what the agent reports. A sender that reads no count of searches writes no row, and so an absent row does not say that nothing was searched.

## Assumed lifetimes

A source can report a cache write without its lifetime. The row still needs one class, so the adapter assigns the class by its documented rule and writes `costroid/assumed_ttl` on the row. The value is the lifetime of the row's own class: `5m`, `1h`, `30m` or `12h`. `examples/request-row-assumed-five-minutes.json` is one such row.

A row without the tag states a lifetime its source reported. The schema rejects the tag on any class that has no lifetime, and on a value that disagrees with `SkuMeter`.

The tag changes no figure. The tokens stay in the assigned class, at that class's price. A row that holds stated and assumed writes in one class carries the tag, because one request has one row per class and a reader cannot separate the two.

| Source      | What it reports                          | The rule                                                                                                                                | Read from                                                                                                                                                                                                                    |
| ----------- | ---------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Codex       | One total, `cache_write_input_tokens`    | `cache_write_30m`. 30 minutes is OpenAI's default, and a 12-hour share cannot be seen                                                   | [OpenAI](https://developers.openai.com/api/docs/guides/prompt-caching), [Codex](https://github.com/openai/codex/blob/67f0994b532b8740f14b5b738af7b7b2a915b1d6/codex-rs/codex-api/src/sse/responses.rs), retrieved 2026-11-01 |
| Claude Code | Two lifetime counts, both 0 at times     | Five minutes on an API key or cloud provider unless `ENABLE_PROMPT_CACHING_1H` is set. One hour on a subscription within included usage | [Monitoring](https://code.claude.com/docs/en/monitoring-usage), [cost tracking](https://code.claude.com/docs/en/agent-sdk/cost-tracking), retrieved 2026-11-01                                                               |
| Cursor      | One total, `tokenUsage.cacheWriteTokens` | By model provider                                                                                                                       | [Admin API](https://cursor.com/docs/account/teams/admin-api), retrieved 2026-11-01                                                                                                                                           |
| OpenCode    | One total, `tokens.cache.write`          | Five minutes on Anthropic-routed models. `cache_write_30m` on OpenAI GPT-5.6 or later                                                   | [OpenCode](https://github.com/anomalyco/opencode/blob/69269e4ebe309a08919b3c9be7948b9fd699c3a4/packages/core/src/session/usage.ts), retrieved 2026-11-01                                                                     |

The lifetime behind the Cursor and OpenCode rules is unverified. Neither source has a lifetime field.

## What caching saved

A `cache_read` or `cache_write_*` row can carry `costroid/uncached_unit_price`: the list price of uncached input for the same request, read from the catalog release in `x_CostroidCatalogVersion` with the query that priced the row. Its unit is the row's `PricingUnit`, `1000000 Tokens`, and its currency is the row's. The row's tokens cost `PricingQuantity` times that price as uncached input. `examples/request-row-uncached-unit-price.json` is a five-minute cache write at USD 3.75 per million tokens whose uncached input is USD 3 per million.

The schema rejects the tag on any other class. An `input_uncached` row is already at the uncached price, and the other classes are not input.

The tag changes no figure. With it, a reader can state the Tokenomics Foundation's two cache figures for a model's rows without a catalog: the cache hit rate, `cache_read` ÷ (`cache_read` + every `cache_write_*` + `input_uncached`) in tokens, and the cache cost efficiency, 1 − the `ListCost` of those rows ÷ what the same tokens cost at the uncached price. A cache row without the tag has no uncached price, and a reader states no efficiency for its model rather than guess one.

## Which cost column holds what

`ListCost` always equals `ListUnitPrice` times `PricingQuantity`. `ContractedCost` always equals `ContractedUnitPrice` times `PricingQuantity`, and `ContractedUnitPrice` is `ListUnitPrice` until a contracted rate applies. `validate.mjs` checks both products exactly. The priced figure of a `measured` row is its `ContractedCost`.

| `costroid/cost_basis` | `BilledCost` | `EffectiveCost`       | `ListCost`         |
| --------------------- | ------------ | --------------------- | ------------------ |
| `measured`            | 0            | The priced figure     | The figure at list |
| `list_equivalent`     | 0            | 0                     | The figure at list |
| `estimate`            | 0            | 0                     | The estimate       |
| `billed`              | 0            | The provider's figure | The figure at list |
| `derived`             | 0            | The derived figure    | The derived figure |

This version's examples are request rows, one row of a recorded run, one row from a developer's machine and seven estimate rows. `billed` rows use the same columns, and a reconciliation row's own shape comes in a later version.

`BilledCost` is 0 on every row, because Costroid issues no invoice. FOCUS 1.4 requires it: BilledCost "MUST reflect amounts as invoiced", and it "MUST be 0 for charges generated by entities that are not responsible or authorized for invoicing, to avoid double-counting when merging multiple dataset instances" ([BilledCost, FOCUS 1.4](https://github.com/FinOps-Open-Cost-and-Usage-Spec/FOCUS_Spec/blob/v1.4/specification/datasets/cost_and_usage/columns/billedcost.md), retrieved 2026-11-01).

## Rows that carry `costroid/origin`

The [tag set](../../tags/v0.9/README.md#costroidorigin) gives `costroid/origin` two values. What a row is, and which cost column holds its figure, follow the value, never the key alone.

### A row from a developer's machine

A `developer_machine` row is never a run's row. The [tag set](../../tags/v0.9/README.md#a-row-from-a-developers-machine) holds its other tags to one value each, and one of them is `list_equivalent`, so [the table of cost columns](#which-cost-column-holds-what) holds its `EffectiveCost` at 0. `examples/session-row-from-a-developer-machine.json` is one such row: the `cache_read` tokens of one session on one model, summed over whole UTC days. Its request id is the stand-in its writer documents, because no provider request id names a sum.

### A row of a recorded run

A `recording` row is a run's row as the run wrote it, with `costroid/origin` `recording` added. Its cost columns and its basis are the run's own, and [the table of cost columns](#which-cost-column-holds-what) reads it as any row of its basis: a `measured` recorded row states its priced figure in `EffectiveCost`.

A `recording` row names the catalog version that priced it in `x_CostroidCatalogVersion`, whatever its basis, and the schema enforces it. A recording is read after it was priced, by a program that can carry another catalog, so its reader can say which prices the figures are at.

`examples/recorded-request-row.json` is `examples/request-row-us.json` as a recording holds it: the same columns, and one tag more.

Nothing sends a `recording` row, and no ledger stores one. The [tag set](../../tags/v0.9/README.md#a-recorded-row) states which readers read a recording and which refuse it.

## Four departures from FOCUS 1.5

A row of this version departs from FOCUS 1.5 in five places. Each is in the specification's text at tag `v1.5`, retrieved 2026-12-13.

1. **`EffectiveCost` on a default row, twice.** A default `measured`, `billed` or `derived` row keeps its figure in `EffectiveCost`, while its `BilledCost` is 0. EffectiveCost "MUST equal BilledCost when ChargeCategory is "Usage" and the charge is not covered by other eligible charges", and it "MUST be 0 for charges generated by entities that do not originate the cost and usage data" ([EffectiveCost, FOCUS 1.5](https://github.com/FinOps-Open-Cost-and-Usage-Spec/FOCUS_Spec/blob/v1.5/specification/datasets/cost_and_usage/columns/effectivecost.md), lines 18 and 24). These are the two departures [version 0.10](../v0.10/README.md#two-departures-from-focus-14) states against FOCUS 1.4, unchanged, for the same reason. A strict row meets both.
2. **The informational classes.** A `cached_input_reported` row counts tokens the `cache_read` row of the same request counts, and its `SkuPriceDetails` holds neither `TokenCacheAction` value. FOCUS 1.5 says ConsumedQuantity "MUST NOT include tokens counted on a different row with TokenCacheAction "Read" or "Write" in SkuPriceDetails when SkuPriceDetails on the same row includes neither value" ([ConsumedQuantity, FOCUS 1.5](https://github.com/FinOps-Open-Cost-and-Usage-Spec/FOCUS_Spec/blob/v1.5/specification/datasets/cost_and_usage/columns/consumedquantity.md), line 17). FOCUS 1.4 has no such rule. The row keeps its `Informational Tokens` unit and costs of 0, so a sum of `Tokens` or of any cost never counts it, and a reader that merges these rows with other FOCUS data leaves both informational classes out. Costroid's FOCUS 1.5 export leaves them out of its file.
3. **A `SkuPriceId` of no model.** A row the catalog's fallback tier priced takes the fallback's id, which names a provider and a class and no model. A web search's row takes the id of the provider's fee, which is one for every model. Rows of two models can then share one `SkuPriceId` while their `SkuId` and `SkuPriceDetails.ModelId` differ. FOCUS 1.5 says SkuPriceId "MUST have one and only one parent SkuId for a given ServiceProviderName" ([SkuPriceId, FOCUS 1.5](https://github.com/FinOps-Open-Cost-and-Usage-Spec/FOCUS_Spec/blob/v1.5/specification/datasets/cost_and_usage/columns/skupriceid.md), line 22), and its description of SkuPriceDetails says the column "should ensure that all charges with the same SKU Price ID share the same SKU Price Details" ([SkuPriceDetails](https://github.com/FinOps-Open-Cost-and-Usage-Spec/FOCUS_Spec/blob/v1.5/specification/datasets/cost_and_usage/columns/skupricedetails.md), line 7). The row keeps the catalog's id, so a reader can join it to the catalog. [`examples/request-row-at-the-fallback-price.json`](examples/request-row-at-the-fallback-price.json) is such a row: its `SkuPriceId` is `example-ai:fallback:output`, and its `ChargeDescription` says the fallback tier priced it.
4. **`CredentialId` within the service provider.** CredentialId "MUST be a unique identifier within the service provider" (line 19 of the column). A gateway key's id is the gateway's, and a stated credential is a name its source or its user gives. The text names no case where the data generator is not the service provider, so a reader of `CredentialId` across sources reads it beside `ServiceProviderName`.
5. **`ResourceId` on an estimate's row.** ResourceId "MUST NOT be null when a _charge_ is related to a _resource_" ([ResourceId, FOCUS 1.5](https://github.com/FinOps-Open-Cost-and-Usage-Spec/FOCUS_Spec/blob/v1.5/specification/datasets/cost_and_usage/columns/resourceid.md)), and an estimate's row leaves it null where it does not know the id. FOCUS lists `ResourceName` and `ResourceType` beside it, and says that ResourceType "MUST NOT be null when ResourceId is not null" ([ResourceType, FOCUS 1.5](https://github.com/FinOps-Open-Cost-and-Usage-Spec/FOCUS_Spec/blob/v1.5/specification/datasets/cost_and_usage/columns/resourcetype.md)). Both columns are absent here. The plan's name for the resource and its type stand in `costroid/resource`. Both pages were retrieved 2026-12-23.

## Profiles

| Profile   | `BilledCost` | `EffectiveCost`                                     | `x_CostroidMeasuredCost`          | For                                                              |
| --------- | ------------ | --------------------------------------------------- | --------------------------------- | ---------------------------------------------------------------- |
| `default` | 0            | As [the table above](#which-cost-column-holds-what) | Absent                            | Costroid Platform, and every reader of version 0.3               |
| `strict`  | 0            | 0                                                   | The default row's `EffectiveCost` | A reader that merges the rows with the provider's own FOCUS data |

A strict row is the default row with two changes: `EffectiveCost` reads `"0"`, and `x_CostroidMeasuredCost` holds the default row's `EffectiveCost`, byte for byte. Every other column is the same. The schema rejects a row that carries `x_CostroidMeasuredCost` beside an `EffectiveCost` other than 0, and a `list_equivalent`, `estimate` or informational row whose `x_CostroidMeasuredCost` is not 0.

`ListCost` is the same in both profiles, so a reader of `ListCost` reads the same figure from either. `costroid run --focus-profile strict` and `costroid ingest-run --focus-profile strict` write strict rows as JSON lines. The CSV export reads default rows alone. The six columns version 0.10 does not have are the same in both profiles.

## An exact row names its credential

`costroid/attribution_grade` is `exact` only when the provider's report can be filtered by a credential the wrapper controls. `SubAccountId` holds that credential, so the schema rejects an `exact` row whose `SubAccountId` is null. `CredentialId` then holds it too, unless it is the session id, which an `exact` row never names as its credential.

## Row ids

`x_CostroidRowId` is the lower-case hexadecimal SHA-256 of the UTF-8 text `<request id>:<token class>`, joined by one colon. The token class is the row's `SkuMeter`. The request id is the provider's. An agent that reports none gets a stand-in from its adapter, which the adapter documents.

`examples-request-ids.json` names the synthetic request id behind each example row, by its `costroid/cost_source`. `validate.mjs` recomputes `x_CostroidRowId` and `x_CostroidRequestKey` from it on every row that passes the schema, holds a model request's `CredentialId` to the credential `SubAccountId` states, and holds `SkuPriceDetails.ModelId` to the model `SkuId` names. The first row of `examples/request-rows.csv` hashes the text `req_example_0001:input_uncached`. `examples/rejected/row-id-without-the-colon.json` is the same row hashed without the colon.

## Numbers

Every amount and quantity is a decimal string with at most 12 fractional digits, never a JSON number and never scientific notation. A row states the digits it computed, without padding.

## Proof

Every example passes `scripts/validate.mjs`, and every file in `examples/rejected/` fails it. This version's CSV header is version 0.13's, byte for byte. No file of this version has been read by a FOCUS validator, and none has been read by a ledger.

## Changes from 0.13

- `SkuMeter` takes one more value on a model request's row, `web_search`, with the units `Requests` and `1000 Requests`. A run's cost at list left out what its searches cost.
- The tag set is [version 0.9](../../tags/v0.9/README.md), which adds `costroid/sku_monthly_change` to an estimate's row.
- An estimate has a row at 0 for each SKU that a part leaves. It names the SKU, and its `SkuMeter` says that the part no longer uses it, so its row id is its own. The rows of a machine that takes another size are `examples/estimate-row-of-the-sku-a-part-takes.json`, `examples/estimate-row-of-a-part-that-does-not-change.json` and `examples/estimate-row-of-the-sku-a-part-leaves.json`.
- No column is added, removed or given another meaning.

## A reader of 0.13

What a reader that knows version 0.13 alone does with a row of version 0.14:

| Reader                                                        | What it does                                                                                                                                    |
| ------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| A validator of the 0.13 schema                                | Refuses a search's row at `SkuMeter`, and a row that names the new tag at `Tags`. It accepts every other row                                    |
| A reader of FOCUS 1.5                                         | Reads the row as FOCUS defines it: a usage charge in `Requests`                                                                                 |
| A reader that adds up `ListCost`                              | Counts the searches                                                                                                                             |
| A reader that adds up a provider's other charges to compare   | Counts the searches twice, once from the rows and once from the bill, unless it reads them from the rows first                                  |
| A sender that speaks a contract naming an earlier row version | Leaves the search's row and the new tag out: the row version follows the contract version a sender speaks. Integration version 0.16 is the first to name this one |

A sender that must give a 0.13 reader these rows leaves out the search's row and says in a `ChargeDescription` how many searches are left out. The cost the reader holds is then the tokens' alone.
