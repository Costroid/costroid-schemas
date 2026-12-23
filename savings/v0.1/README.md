# Costroid savings, version 0.1

What the resources of one Terraform or OpenTofu state cost in a calendar month at list price, and the settings that do the same for less. `costroid infra savings --json` prints it as one object. The schema is [`savings.schema.json`](savings.schema.json), and every object's `schema` field reads `costroid.savings/0.1`.

This is the first version. All names, ids, prices and figures in `examples/` are synthetic. `page` holds the provider's real address, with the day it was read.

## What the figures are

- Every amount is an estimate for one calendar month at list price, `cost_basis` `estimate`. None is a saving that was made. A savings plan, a reservation or a discount can already cover a resource.
- An amount is a decimal string in `currency`, with at most 12 fractional digits.
- `list_cost_decrease` at the top takes every setting whose `in_sum` is true, priced together. It can be less than the sum of the entries.
- `look_at` and `avoidable_charges` have no sum. The first can lose data or needs what a state does not hold. The second is charged by use, which a state does not hold either.

## What it holds of a state

The object holds the addresses of resources, the ids their provider gave them, and settings with their values. An id can hold an account number, and an address can hold a key of `for_each`. A value the state marks as sensitive is not in it. `states[].name` is the file as it was named on the command line, which can be a path.

## The list to follow

`to_follow` is for a tool that reads the bill. It stands for itself: such a tool needs no other field of the object, so nothing else has to be sent to it. It names no state.

One entry is what a bill can show as one: everything charged under the same ids. Two changes of one resource are one entry, because a bill shows one fall in cost and cannot divide it. No id is in two entries.

| Field                | Value                                                                                                                            |
| -------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| `bill_ids`           | The ids a bill charges it under, all of them or none                                                                             |
| `no_bill_id`         | Why there is none, and null where there is one. [Without an id](#without-an-id) lists the reasons                                |
| `list_cost_decrease` | What all the changes of the entry take off in the month at list price. Null for a charge by use                                  |
| `quality`            | What that amount rests on: `complete`, `assumed_usage` or `defaulted_attribute`. Null where there is no amount                   |
| `changes`            | Each change with its `address`, `instances`, `rule`, the `settings` to write or the resource to `add`, and the provider's `page` |

`as_of` is the moment the prices and the ends of support are of. Entries come in the order of their amount, the largest first, and those with none last.

### Match an id

- Compare `bill_ids` with `ResourceId` of a FOCUS file, whole. A name that only ends the same is another resource.
- Read `A` to `Z` as `a` to `z` on both sides. Azure writes one id in more than one letter case.
- Never match by `address`. Two states can hold the same address for two resources.
- An id that no row of the bill holds says nothing about the saving. The bill can be of an earlier month or of another account.

### Without an id

| `no_bill_id`    | Why                                                                                         |
| --------------- | ------------------------------------------------------------------------------------------- |
| `form_unknown`  | No public page or bill shows how a bill names a resource of this kind                       |
| `not_in_state`  | The state leaves out what the id is made of                                                 |
| `new_resources` | The change is on a template, and what it lowers is the cost of resources that do not run yet |

A bill cannot show the saving of such an entry by a resource's id. Its amount stays an estimate.

## Read it safely

A state's owner writes the addresses and the values, and anyone can edit the file. Treat each text in it as text, and bound the size of the file and the number of entries before reading it. The schema bounds the length of an id and not the length of the lists.

## Examples

| File                                                                           | What it shows                                                             |
| ------------------------------------------------------------------------------ | ------------------------------------------------------------------------- |
| [`examples/two-states.json`](examples/two-states.json)                         | Two states, with settings, a charge by use, and entries to follow for each |
| [`examples/one-with-no-id.json`](examples/one-with-no-id.json)                 | An entry to follow with no id, and its reason                             |
| [`examples/one-to-look-at.json`](examples/one-to-look-at.json)                 | A change with no figure                                                   |
| [`examples/nothing-with-a-cost.json`](examples/nothing-with-a-cost.json)       | A state with nothing to price                                             |

`examples/rejected/` holds one file for each thing the schema refuses.
