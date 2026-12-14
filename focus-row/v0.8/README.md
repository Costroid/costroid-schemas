# Costroid FOCUS row, version 0.8

Version 0.8 is [version 0.7](../v0.7/README.md) on FOCUS 1.5. It adds four columns a priced model request fills: `CredentialId`, `PrincipalId` and `RequesterDetails`, new in FOCUS 1.5, and `SkuPriceDetails`, with the model properties FOCUS 1.5 adds to it. It adds one custom column, `x_CostroidRequestKey`, which names the request a row belongs to. Every column of version 0.7 stays, with its meaning. The tag set is still [version 0.6](../../tags/v0.6/README.md). [Changes from 0.7](#changes-from-07) lists each change.

A row of an earlier version stays readable, as [version 0.7](../v0.7/README.md) says, and a 0.7 row reads as a 0.8 row whose five new columns are null. Such a row names its credential in `SubAccountId` alone and names no request beyond its own row id.

One FOCUS Cost and Usage row per model request per token class. The schema is [`row.schema.json`](row.schema.json). `examples/request-rows.csv` is what Costroid exports. `examples/request-rows.jsonl` holds the same rows as JSON lines, and `examples/request-rows-strict.jsonl` holds them in the strict profile. `examples/request-row-on-a-gateway-key.json` is a row whose credential is a key a gateway made, and `examples/request-row-at-the-fallback-price.json` is a row the catalog's fallback tier priced.

All names and figures in `examples/` are synthetic.

## The rows declare FOCUS 1.5

FOCUS 1.5 is the current ratified version. Its tag, `v1.5`, is the newest on the [specification repository](https://github.com/FinOps-Open-Cost-and-Usage-Spec/FOCUS_Spec/releases/tag/v1.5), on commit `09d09ab07fbbb098eea09452222154c5d14eb407`, released 2026-12-03, retrieved 2026-12-13. The FinOps Foundation states that its Steering Committee ratified it on 2026-12-03 ([Introducing FOCUS 1.5](https://www.finops.org/insights/introducing-focus-1-5/), retrieved 2026-12-13).

The header decides the version. FOCUS 1.5 adds four columns to the Cost and Usage dataset: `AllocatedServiceName`, `CredentialId`, `PrincipalId` and `RequesterDetails`. This header carries the last three, which no earlier version defines, so a reader that knows FOCUS 1.0 to 1.4 alone cannot read it as any of them. A sender that states the version beside the rows states `1.5`. [Integration contract version 0.8](../../integration/v0.8/README.md) carries these rows, and its `Costroid-Focus-Version` header is `1.5`.

`AllocatedServiceName` is absent. FOCUS 1.5 lists it under the operating model condition Includes Split Cost Allocation, and says it "MUST be null when AllocatedMethodId is null" ([AllocatedServiceName, FOCUS 1.5](https://github.com/FinOps-Open-Cost-and-Usage-Spec/FOCUS_Spec/blob/v1.5/specification/datasets/cost_and_usage/columns/allocatedservicename.md), retrieved 2026-12-13). A row of this version allocates no cost and carries no `AllocatedMethodId`.

## Columns

The row carries the columns of version 0.7 and five more. A blank CSV cell is null. `Tags`, `RequesterDetails` and `SkuPriceDetails` are JSON, serialized in CSV. The columns FOCUS makes conditional and that do not apply here are absent, not blank.

| Column                                   | Value                                                                                                                    |
| ---------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| `ChargeCategory`                         | `Usage`                                                                                                                  |
| `ChargeClass`                            | Null                                                                                                                     |
| `ChargeFrequency`                        | `Usage-Based`                                                                                                            |
| `ChargePeriodStart`, `ChargePeriodEnd`   | The request, in whole UTC seconds. The end is exclusive and after the start                                              |
| `BillingPeriodStart`, `BillingPeriodEnd` | The UTC month of the charge                                                                                              |
| `ServiceCategory`                        | `AI and Machine Learning`                                                                                                |
| `ServiceSubcategory`                     | `Generative AI`                                                                                                          |
| `ServiceProviderName`                    | Who served the request                                                                                                   |
| `HostProviderName`                       | The host, when exposed. Otherwise the service provider                                                                   |
| `InvoiceIssuerName`                      | Who invoices for it                                                                                                      |
| `BillingAccountId`, `SubAccountId`       | The provider's account, and the narrowest scope the credential maps to                                                   |
| `CredentialId`                           | The credential `SubAccountId` states. See [Requester attribution](#requester-attribution)                                |
| `PrincipalId`                            | Null                                                                                                                     |
| `RequesterDetails`                       | One `Credential` entry beside a `CredentialId`. Null where `CredentialId` is null                                        |
| `SkuId`, `SkuMeter`                      | The model and token class, and the token class alone                                                                     |
| `SkuPriceId`                             | The price catalog entry                                                                                                  |
| `SkuPriceDetails`                        | The model the row is priced as and its token class's properties. See [SKU price details](#sku-price-details)             |
| `PricingCategory`                        | `Standard`                                                                                                               |
| `RegionId`, `RegionName`                 | The region the request was held to, in both. Null on default routing                                                     |
| `PricingQuantity`, `PricingUnit`         | Tokens divided by 1000000, and `1000000 Tokens`                                                                          |
| `ConsumedQuantity`, `ConsumedUnit`       | The token count and `Tokens`, or the vendor's credit count and `Credits`                                                 |
| `Tags`                                   | The [tag set](../../tags/v0.6/README.md), serialized as JSON in CSV                                                      |
| `x_CostroidRowId`                        | SHA-256 of `<request id>:<token class>`. See [Row ids](#row-ids)                                                         |
| `x_CostroidRequestKey`                   | SHA-256 of `<request id>:cache_write_5m`. See [The request key](#the-request-key)                                        |
| `x_CostroidServiceTier`                  | The service tier, as the catalog names it. Null when the source states none                                              |
| `x_CostroidCatalogVersion`               | The catalog version that priced the row. Required on `measured` and `list_equivalent` rows, and on every `recording` row |
| `x_CostroidOvershootBound`               | Concurrency times `max_tokens` times price. Required on `gateway-precheck`                                               |
| `x_CostroidMeasuredCost`                 | On a strict row alone: the default row's `EffectiveCost`. See [Profiles](#profiles)                                      |

Regions, assumed lifetimes, which cost column holds what, rows that carry `costroid/origin` and numbers are as [version 0.7](../v0.7/README.md) states them.

## Requester attribution

FOCUS 1.5 names the credential behind a charge in `CredentialId`, the principal in `PrincipalId`, and what is known of each in `RequesterDetails` ([Requester Details, FOCUS 1.5](https://github.com/FinOps-Open-Cost-and-Usage-Spec/FOCUS_Spec/blob/v1.5/specification/datasets/cost_and_usage/columns/requesterdetails.md), retrieved 2026-12-13).

`CredentialId` is the credential the row's `SubAccountId` states, byte for byte. It is null where `SubAccountId` is null, and where `SubAccountId` is the row's `costroid/session_id`, because a session id names no credential. `SubAccountId` keeps its value, so a reader of version 0.7 reads the credential where it always did. FOCUS 1.5 says CredentialId "MUST NOT contain a credential value that authenticates a request" ([CredentialId, FOCUS 1.5](https://github.com/FinOps-Open-Cost-and-Usage-Spec/FOCUS_Spec/blob/v1.5/specification/datasets/cost_and_usage/columns/credentialid.md), line 20, retrieved 2026-12-13). A writer never writes such a value in either column. Costroid's FOCUS 1.5 export refuses a row whose `SubAccountId` reads like a key before it writes anything.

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

`output` counts reasoning, so it meters tokens generated in a response and takes no `TokenCacheAction`. The two informational classes repeat tokens a billed row counts and meter nothing, so they state neither property.

## The request key

`x_CostroidRequestKey` is the lower-case hexadecimal SHA-256 of the UTF-8 text `<request id>:cache_write_5m`. That is the `x_CostroidRowId` the request's five-minute cache write takes, whether or not the request wrote one. The request id is the one the row id hashes.

Every row of one request carries the same key, whatever its class, so a reader can tell one request's rows apart from another's. A ledger that keeps one request's cache writes once can do it by the key, whatever lifetime each statement gives them and whatever row id each writer wrote. On a `cache_write_5m` row the key equals the row's own id.

The schema requires the key on every `cache_write_*` row. It is null on a row that sums no single request: a row from a developer's machine, and an estimate. A row whose key is null names no request, and is one charge under its row id, as every row of version 0.7 is.

FOCUS 1.5 gives a request no column of its own, so the key is a custom column. `SkuPriceDetails` cannot hold it: its properties describe a `SkuPriceId`, not one charge of it.

`validate.mjs` recomputes the key from `examples-request-ids.json` on every row that states one, as it recomputes the row id. In `examples/request-rows.jsonl` the first eight rows are one request and share one key.

## Four departures from FOCUS 1.5

A row of this version departs from FOCUS 1.5 in four places. Each is in the specification's text at tag `v1.5`, retrieved 2026-12-13.

1. **`EffectiveCost` on a default row, twice.** A default `measured`, `billed` or `derived` row keeps its figure in `EffectiveCost`, while its `BilledCost` is 0. EffectiveCost "MUST equal BilledCost when ChargeCategory is "Usage" and the charge is not covered by other eligible charges", and it "MUST be 0 for charges generated by entities that do not originate the cost and usage data" ([EffectiveCost, FOCUS 1.5](https://github.com/FinOps-Open-Cost-and-Usage-Spec/FOCUS_Spec/blob/v1.5/specification/datasets/cost_and_usage/columns/effectivecost.md), lines 18 and 24). These are the two departures [version 0.7](../v0.7/README.md#two-departures-from-focus-14) states against FOCUS 1.4, unchanged, for the same reason. A strict row meets both.
2. **The informational classes.** A `cached_input_reported` row counts tokens the `cache_read` row of the same request counts, and its `SkuPriceDetails` holds neither `TokenCacheAction` value. FOCUS 1.5 says ConsumedQuantity "MUST NOT include tokens counted on a different row with TokenCacheAction "Read" or "Write" in SkuPriceDetails when SkuPriceDetails on the same row includes neither value" ([ConsumedQuantity, FOCUS 1.5](https://github.com/FinOps-Open-Cost-and-Usage-Spec/FOCUS_Spec/blob/v1.5/specification/datasets/cost_and_usage/columns/consumedquantity.md), line 17). FOCUS 1.4 has no such rule. The row keeps its `Informational Tokens` unit and costs of 0, so a sum of `Tokens` or of any cost never counts it, and a reader that merges these rows with other FOCUS data leaves both informational classes out. Costroid's FOCUS 1.5 export leaves them out of its file.
3. **A fallback price's `SkuPriceId`.** A row the catalog's fallback tier priced takes the fallback's id, which names a provider and a class and no model. Rows of two models can then share one `SkuPriceId` while their `SkuId` and `SkuPriceDetails.ModelId` differ. FOCUS 1.5 says SkuPriceId "MUST have one and only one parent SkuId for a given ServiceProviderName" ([SkuPriceId, FOCUS 1.5](https://github.com/FinOps-Open-Cost-and-Usage-Spec/FOCUS_Spec/blob/v1.5/specification/datasets/cost_and_usage/columns/skupriceid.md), line 22), and its description of SkuPriceDetails says the column "should ensure that all charges with the same SKU Price ID share the same SKU Price Details" ([SkuPriceDetails](https://github.com/FinOps-Open-Cost-and-Usage-Spec/FOCUS_Spec/blob/v1.5/specification/datasets/cost_and_usage/columns/skupricedetails.md), line 7). The row keeps the catalog's id, so a reader can join it to the catalog. [`examples/request-row-at-the-fallback-price.json`](examples/request-row-at-the-fallback-price.json) is such a row: its `SkuPriceId` is `example-ai:fallback:output`, and its `ChargeDescription` says the fallback tier priced it.
4. **`CredentialId` within the service provider.** CredentialId "MUST be a unique identifier within the service provider" (line 19 of the column). A gateway key's id is the gateway's, and a stated credential is a name its source or its user gives. The text names no case where the data generator is not the service provider, so a reader of `CredentialId` across sources reads it beside `ServiceProviderName`.

## Profiles

As in [version 0.7](../v0.7/README.md#profiles). A strict row is the default row with `EffectiveCost` at `"0"` and the default row's figure in `x_CostroidMeasuredCost`. The five new columns are the same in both profiles.

## An exact row names its credential

`costroid/attribution_grade` is `exact` only when the provider's report can be filtered by a credential the wrapper controls. `SubAccountId` holds that credential, so the schema rejects an `exact` row whose `SubAccountId` is null. `CredentialId` then holds it too, unless it is the session id, which an `exact` row never names as its credential.

## Row ids

As in [version 0.7](../v0.7/README.md#row-ids). `validate.mjs` recomputes `x_CostroidRowId` and `x_CostroidRequestKey` from `examples-request-ids.json` on every row that passes the schema, holds `CredentialId` to the credential `SubAccountId` states, and holds `SkuPriceDetails.ModelId` to the model `SkuId` names.

## Proof

Every example passes `scripts/validate.mjs`, and every file in `examples/rejected/` fails it. The 33 `RequesterDetails` cells of `examples/` that are not null were validated once, outside this repository, against the specification's `requesterdetailsobjectschema.json` at tag `v1.5` with the Python package `jsonschema` 4.26.0, on 2026-12-14: each passes, and an entry with an empty value fails, as line 39 of that file requires. No file of this version has been read by a FOCUS validator: the FinOps Foundation's `focus_validator`, up to its release `v2.3.0` of 2026-12-09, reads its rules by a key the FOCUS 1.5 model no longer uses, read from its code. No ledger has read these rows.

## Changes from 0.7

- The rows declare FOCUS 1.5, and the header carries `CredentialId`, `PrincipalId`, `RequesterDetails` and `SkuPriceDetails`. The CSV header changes for the first time since version 0.2.
- `CredentialId` repeats the credential `SubAccountId` states, and `RequesterDetails` describes it. `SubAccountId` keeps its value.
- `PrincipalId` is null on every row.
- `SkuPriceDetails` states the model a row is priced as, its token direction and cache action, and a cache write's lifetime. `SkuMeter` and `costroid/model` keep their values.
- `x_CostroidRequestKey` names the request a row belongs to. It is required on every cache write row.
- Two more departures from the specification are stated, the informational classes and a fallback price's id, and one reading of `CredentialId`.
- No column of 0.7 changes its meaning, and no tag changes.

## A reader of 0.7

What a reader that knows version 0.7 alone does with a row of version 0.8:

| Reader                                                              | What it does                                                                                                                                                                                                                        |
| ------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| A validator of the 0.7 schema                                       | Refuses every row at its first new column, since the schema admits no column it does not name                                                                                                                                       |
| A reader of FOCUS 1.0 to 1.4 that refuses a column it does not know | Refuses the file whole. `CredentialId`, `PrincipalId` and `RequesterDetails` carry no `x_` prefix and no version it knows defines them, so it cannot tell the file from one of a later version. It drops no column and reads no row |
| A reader that reads the columns it knows and leaves the rest        | Reads each row as version 0.7 wrote it, credential included, since `SubAccountId`, `SkuMeter` and `costroid/model` keep their values. It does not read the request key, so it cannot keep one request's cache writes once by it     |
| A reader of the CSV export                                          | Meets a header with five more columns                                                                                                                                                                                               |
| A sender that speaks a contract naming an earlier row version       | Never sends a 0.8 row: the row version follows the contract version a sender speaks, and integration version 0.8 is the first to name this one                                                                                      |
