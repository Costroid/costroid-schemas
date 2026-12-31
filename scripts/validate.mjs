#!/usr/bin/env node
import { createHash } from 'node:crypto'
import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs'
import { basename, dirname, extname, join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import Ajv2020 from 'ajv/dist/2020.js'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
/** The CSV columns that hold serialized JSON. */
const JSON_COLUMNS = new Set(['Tags', 'RequesterDetails', 'SkuPriceDetails'])
const VERSION_DIRECTORY = /^v\d+\.\d+$/
const SCHEMA_BASE = 'https://raw.githubusercontent.com/Costroid/costroid-schemas/main/'
const PROOF_AUDIENCE_BASE = 'https://app.costroid.com/tenants/'
const GITHUB_ISSUER = 'https://token.actions.githubusercontent.com'
const PROOF_WINDOW_SECONDS = 600
const CLOCK_SKEW_SECONDS = 60
const CI_PROOF_CURRENT_SECONDS = 7 * 24 * 60 * 60

const failures = []
const report = (path, problem) => {
  failures.push(path)
  console.error(`FAIL ${relative(ROOT, path)}: ${problem}`)
}
const pass = (path, note) => console.log(`ok   ${relative(ROOT, path)} (${note})`)

function versionDirectories() {
  return readdirSync(ROOT)
    .filter((name) => !name.startsWith('.') && name !== 'node_modules')
    .map((name) => join(ROOT, name))
    .filter((path) => statSync(path).isDirectory())
    .flatMap((path) =>
      readdirSync(path)
        .filter((name) => VERSION_DIRECTORY.test(name))
        .map((name) => join(path, name)),
    )
}

const readJson = (path) => JSON.parse(readFileSync(path, 'utf8'))

function exampleFiles(directory) {
  if (!existsSync(directory)) return []
  return readdirSync(directory)
    .map((name) => join(directory, name))
    .filter((path) => statSync(path).isFile())
}

function parseCsv(text) {
  const records = []
  let record = []
  let cell = ''
  let quoted = false
  for (let index = 0; index < text.length; index += 1) {
    const character = text[index]
    if (quoted) {
      if (character !== '"') cell += character
      else if (text[index + 1] === '"') {
        cell += '"'
        index += 1
      } else quoted = false
    } else if (character === '"') quoted = true
    else if (character === ',') {
      record.push(cell)
      cell = ''
    } else if (character === '\n') {
      record.push(cell)
      records.push(record)
      record = []
      cell = ''
    } else cell += character
  }
  if (cell !== '' || quoted) throw new Error('the file does not end with a line feed')
  return records
}

function csvRows(text) {
  const [header, ...records] = parseCsv(text)
  return records.map((record, line) => {
    if (record.length !== header.length)
      throw new Error(
        `data row ${line + 1} has ${record.length} cells, the header has ${header.length}`,
      )
    return Object.fromEntries(
      header.map((column, index) => {
        const cell = record[index]
        if (cell === '') return [column, null]
        return [column, JSON_COLUMNS.has(column) ? JSON.parse(cell) : cell]
      }),
    )
  })
}

function instancesOf(path) {
  const text = readFileSync(path, 'utf8')
  switch (extname(path)) {
    case '.json':
      return [JSON.parse(text)]
    case '.jsonl':
      return text
        .trimEnd()
        .split('\n')
        .map((line) => JSON.parse(line))
    case '.csv':
      return csvRows(text)
    default:
      throw new Error('an example is .json, .jsonl or .csv')
  }
}

function scaled(decimal) {
  const [whole, fraction = ''] = decimal.split('.')
  return { digits: BigInt(whole + fraction), scale: fraction.length }
}

function productEquals(left, right, expected) {
  const a = scaled(left)
  const b = scaled(right)
  const c = scaled(expected)
  const productScale = a.scale + b.scale
  const scale = Math.max(productScale, c.scale)
  return (
    a.digits * b.digits * 10n ** BigInt(scale - productScale) ===
    c.digits * 10n ** BigInt(scale - c.scale)
  )
}

function rowIdProblem(row, requestIds) {
  const requestId = requestIds[row.Tags['costroid/cost_source']]
  if (requestId === undefined)
    return `no request id names cost source ${row.Tags['costroid/cost_source']}`
  const expected = createHash('sha256').update(`${requestId}:${row.SkuMeter}`).digest('hex')
  return row.x_CostroidRowId === expected
    ? undefined
    : `x_CostroidRowId is not the SHA-256 of ${requestId}:${row.SkuMeter}`
}

const sha256 = (text) => createHash('sha256').update(text).digest('hex')

// The request key, from focus-row/v0.8: the row id of the request's five-minute cache write.
function requestKeyProblem(row, requestIds) {
  if (row.x_CostroidRequestKey === undefined || row.x_CostroidRequestKey === null) return undefined
  const requestId = requestIds[row.Tags['costroid/cost_source']]
  return row.x_CostroidRequestKey === sha256(`${requestId}:cache_write_5m`)
    ? undefined
    : `x_CostroidRequestKey is not the SHA-256 of ${requestId}:cache_write_5m`
}

// The credential, from focus-row/v0.8: the one SubAccountId states, and none where SubAccountId is the session id.
// From focus-row/v0.11 a row that is not a model request's names no credential, which its schema holds.
function credentialProblem(row) {
  if (row.CredentialId === undefined || row.ServiceCategory !== 'AI and Machine Learning') return undefined
  const stated = row.SubAccountId === row.Tags['costroid/session_id'] ? null : row.SubAccountId
  return row.CredentialId === stated
    ? undefined
    : 'CredentialId is not the credential SubAccountId states'
}

// The model a row is priced as, from focus-row/v0.8: the one its SkuId names, between its first and last slash.
function modelProblem(row) {
  const model = row.SkuPriceDetails?.ModelId
  if (model === undefined || row.SkuId.split('/').length < 3) return undefined
  const named = row.SkuId.slice(row.SkuId.indexOf('/') + 1, row.SkuId.lastIndexOf('/'))
  return model === named
    ? undefined
    : `SkuPriceDetails.ModelId is not ${named}, the model SkuId names`
}

function focusRowProblems(row, requestIds) {
  const problems = []
  for (const problem of [
    rowIdProblem(row, requestIds),
    requestKeyProblem(row, requestIds),
    credentialProblem(row),
    modelProblem(row),
  ])
    if (problem !== undefined) problems.push(problem)
  if (!productEquals(row.ListUnitPrice, row.PricingQuantity, row.ListCost))
    problems.push('ListCost is not ListUnitPrice times PricingQuantity')
  if (!productEquals(row.ContractedUnitPrice, row.PricingQuantity, row.ContractedCost))
    problems.push('ContractedCost is not ContractedUnitPrice times PricingQuantity')
  if (row.ChargePeriodStart >= row.ChargePeriodEnd)
    problems.push('ChargePeriodEnd is not after ChargePeriodStart')
  if (row.ChargePeriodStart < row.BillingPeriodStart || row.ChargePeriodEnd > row.BillingPeriodEnd)
    problems.push('the charge period is outside the billing period')
  return problems
}

const unixSeconds = (timestamp) => Date.parse(timestamp) / 1000

function provenSubject(claims) {
  if (claims.repository_owner_id !== undefined)
    return { id: `github-owner:${claims.repository_owner_id}`, kind: 'ci_oidc' }
  if (claims.namespace_id !== undefined)
    return { id: `gitlab-namespace:${claims.namespace_id}`, kind: 'ci_oidc' }
  return { id: claims.sub, kind: 'app_attestation' }
}

function outsideWindow(claims, now) {
  const lastValid = Math.min(claims.exp, claims.iat + PROOF_WINDOW_SECONDS)
  return now > lastValid + CLOCK_SKEW_SECONDS || claims.iat > now + CLOCK_SKEW_SECONDS
}

function proofRefusal(binding, subject) {
  const { claims } = binding
  if (!binding.keys_available) return 'INSTALLATION_PROOF_KEYS_UNAVAILABLE'
  if (claims.aud !== PROOF_AUDIENCE_BASE + binding.tenant_id)
    return 'INSTALLATION_PROOF_AUDIENCE_MISMATCH'
  if (outsideWindow(claims, unixSeconds(binding.at))) return 'INSTALLATION_PROOF_EXPIRED'
  if (subject.id !== binding.installation_id) return 'INSTALLATION_PROOF_SUBJECT_MISMATCH'
  return null
}

function holderYields(holder, subject, now) {
  if (subject.kind === 'app_attestation')
    return holder.proof_kind === 'ci_oidc' || holder.id !== subject.id
  return (
    holder.proof_kind === 'ci_oidc' &&
    now - unixSeconds(holder.changed_at) > CI_PROOF_CURRENT_SECONDS
  )
}

function bindingAnswer(binding) {
  const { claims, holder, tenant_id: tenant } = binding
  if (binding.installation_id.startsWith('gitlab-instance:')) return refused('INSTALLATION_STATED')
  const subject = provenSubject(claims)
  const refusal = proofRefusal(binding, subject)
  const heldHere = holder?.status === 'active' && holder.tenant_id === tenant
  if (heldHere && holder.id === binding.installation_id) {
    const newer = refusal === null && claims.iat > unixSeconds(holder.changed_at)
    return { refusal: null, effect: newer ? 'renewed' : 'unchanged' }
  }
  if (refusal !== null) return { refusal, effect: null }
  if (holder === null || heldHere) return { refusal: null, effect: 'bound' }
  if (claims.iat <= unixSeconds(holder.changed_at))
    return { refusal: 'INSTALLATION_PROOF_EXPIRED', effect: null }
  if (holder.status !== 'active') return { refusal: null, effect: 'bound' }
  return holderYields(holder, subject, unixSeconds(binding.at))
    ? { refusal: null, effect: 'displaced' }
    : { refusal: 'INSTALLATION_BOUND_ELSEWHERE', effect: null }
}

const refused = (refusal) => ({ refusal, effect: null })
const sameStrings = (left, right, keys) => keys.every((key) => left[key] === right[key])

function credentialAudience({ tenant_id: tenant, write, key_id: key, body }) {
  const spend = write === 'spend' ? '/spend' : ''
  return `${PROOF_AUDIENCE_BASE}${tenant}/credentials/${key}/${body.run_id}/${body.run_attempt}${spend}`
}

function credentialStatement({ key_id: key, body, claims }) {
  return {
    key_id: key,
    repo: `github.com/${claims.repository}`.toLowerCase(),
    ...body,
    attested_by: { run_id: claims.run_id, run_attempt: claims.run_attempt, ref: claims.ref },
  }
}

const FIRST_VERSION_ATTESTING_BY_RUN = [0, 8]

// From integration/v0.8 an attesting run is its repository and run id, in any attempt.
function sameAttestingRun(held, statement, version) {
  const keys = atLeast(version, FIRST_VERSION_ATTESTING_BY_RUN)
    ? ['run_id']
    : ['run_id', 'run_attempt']
  return held.repo === statement.repo && sameStrings(held.attested_by, statement.attested_by, keys)
}

function attestationAnswer(statement, { attestations }, version) {
  const ofThisRun = attestations.filter((held) => sameAttestingRun(held, statement, version))
  const attestedFor = ['key_id', 'run_id', 'run_attempt', 'head_sha']
  if (ofThisRun.some((held) => sameStrings(held, statement, attestedFor)))
    return { refusal: null, effect: 'unchanged' }
  if (ofThisRun.length > 0) return refused('CREDENTIAL_ATTESTING_RUN_USED')
  if (attestations.some((held) => held.key_id === statement.key_id))
    return refused('CREDENTIAL_ATTESTED_ELSEWHERE')
  return { refusal: null, effect: 'stored' }
}

function spendAnswer(statement, { attestations, spends }) {
  const attestedFor = ['key_id', 'repo', 'run_id', 'run_attempt']
  if (!attestations.some((held) => sameStrings(held, statement, attestedFor)))
    return refused('CREDENTIAL_NOT_ATTESTED')
  const held = spends.find((spend) => spend.key_id === statement.key_id)
  if (held === undefined) return { refusal: null, effect: 'stored' }
  return sameStrings(held, statement, ['run_id', 'run_attempt', 'spend'])
    ? { refusal: null, effect: 'unchanged' }
    : refused('CREDENTIAL_SPEND_HELD')
}

const BODY_BYTES = 16384

function credentialInputValid(vector, schemaNamed) {
  const { body } = vector
  const bodySchema =
    vector.write === 'attestation' ? 'CredentialAttestationBody' : 'CredentialSpendBody'
  return (
    schemaNamed('KeyId')(vector.key_id) &&
    Buffer.byteLength(JSON.stringify(body), 'utf8') <= BODY_BYTES &&
    schemaNamed(bodySchema)(body)
  )
}

const GITHUB_INSTALLATION = /^github(-owner)?:/

function runTokenRefusal(vector, schemaNamed) {
  const { claims, installation } = vector
  if (claims.iss !== GITHUB_ISSUER) return 'RUN_TOKEN_INVALID'
  if (!GITHUB_INSTALLATION.test(installation.id)) return 'RUN_TOKEN_OWNER_MISMATCH'
  if (!vector.keys_available) return 'INSTALLATION_PROOF_KEYS_UNAVAILABLE'
  if (
    !vector.signature_verifies ||
    !schemaNamed('CredentialVerifiedClaims')(claims) ||
    claims.aud !== credentialAudience(vector) ||
    outsideWindow(claims, unixSeconds(vector.at))
  )
    return 'RUN_TOKEN_INVALID'
  if (claims.repository_owner_id !== installation.owner_id) return 'RUN_TOKEN_OWNER_MISMATCH'
  if (!schemaNamed('WorkflowRunEvent')(claims)) return 'CREDENTIAL_RUN_UNPROTECTED'
  if (!schemaNamed('ProtectedBranchClaims')(claims)) return 'CREDENTIAL_RUN_UNPROTECTED'
  return null
}

function credentialAnswer(vector, schemaNamed, version) {
  const scope = schemaNamed('Scope')
  if (!vector.scopes.some((name) => scope(name))) return refused('AUTH_TOKEN_SCOPE')
  if (!credentialInputValid(vector, schemaNamed)) return refused('TOOL_INPUT_INVALID')
  if (!vector.scopes.includes('credentials:write')) return refused('AUTH_TOKEN_SCOPE')
  if (!vector.installation.bound) return refused('INSTALLATION_NOT_BOUND')
  const tokenRefusal = runTokenRefusal(vector, schemaNamed)
  if (tokenRefusal !== null) return refused(tokenRefusal)
  const statement = credentialStatement(vector)
  return vector.write === 'attestation'
    ? attestationAnswer(statement, vector.held, version)
    : spendAnswer(statement, vector.held)
}

function pullRequestOf(run) {
  if (run.event_name !== 'pull_request') return undefined
  return /^refs\/pull\/([1-9][0-9]*)\/merge$/.exec(run.ref)?.[1]
}

const STATED_KEY = /"((?:[^"\\]|\\.)*)"\s*:/g

function namesAKeptKeyTwice(cell) {
  const kept = [...cell.matchAll(STATED_KEY)]
    .map(([, key]) => key)
    .filter((key) => key.startsWith('costroid/'))
  return new Set(kept).size !== kept.length
}

function ingestAnswer({ run, rows }) {
  const cells = rows.map((row) => (typeof row === 'string' ? row : JSON.stringify(row)))
  const tags = cells.map((cell) => JSON.parse(cell))
  if (tags.some((row) => 'costroid/origin' in row)) return refused('ROW_ORIGIN_REFUSED')
  const verified = tags.filter((row) => row['costroid/run_identity'] === 'token_verified')
  if (cells.some(namesAKeptKeyTwice)) return refused('UNPARSEABLE_FILE')
  if (verified.length > 0 && run === null) return refused('RUN_TOKEN_MISSING')
  if (run === null) return { refusal: null, effect: 'ingested' }
  const repo = `github.com/${run.repository}`.toLowerCase()
  const pullRequest = pullRequestOf(run)
  const mismatch = verified.some(
    (row) =>
      row['costroid/workflow_run_id'] !== run.run_id ||
      row['costroid/repo'] !== repo ||
      (pullRequest !== undefined && row['costroid/pr'] !== pullRequest),
  )
  return mismatch ? refused('ROW_IDENTITY_MISMATCH') : { refusal: null, effect: 'ingested' }
}

// run_token_verifies, same_bytes and bytes_held_by are from integration/v0.8. Absent, they read as in v0.7.
function restatementAnswer({ held, run, run_token_verifies, same_bytes, bytes_held_by }) {
  if (run_token_verifies === false) return refused('RUN_TOKEN_INVALID')
  if (same_bytes === true) return { refusal: null, effect: 'unchanged' }
  if (bytes_held_by !== undefined && bytes_held_by !== null)
    return refused('EXPORT_BATCH_HELD_ELSEWHERE')
  const sameRun =
    run !== null &&
    held.run !== null &&
    run.repository.toLowerCase() === held.run.repository.toLowerCase() &&
    sameStrings(run, held.run, ['run_id', 'run_attempt'])
  return !held.token_verified || sameRun
    ? { refusal: null, effect: 'restated' }
    : refused('EXPORT_BATCH_RUN_BOUND')
}

const exportAnswer = ({ bytes_held_by }) =>
  bytes_held_by === null
    ? { refusal: null, effect: 'added' }
    : refused('EXPORT_BATCH_HELD_ELSEWHERE')

// From integration/v0.9: a pull request holds one closure, a merge fact outranks it, and a later close or a higher grade
// replaces it. README.md, section The closure, states the table these rules encode.
const GRADE = { unverified: 0, token_verified: 1 }

function closureAnswer({ held, pull_request_held_by: heldBy, request }) {
  if (request.method === 'DELETE') {
    if (held === null) return refused('CLOSURE_NOT_FOUND')
    if (GRADE[request.run_identity] < GRADE[held.run_identity]) return refused('CLOSURE_HELD')
    return { refusal: null, effect: 'withdrawn' }
  }
  if (heldBy === 'merge_fact') return refused('CLOSURE_MERGED')
  if (heldBy === 'another_closure_id') return refused('CLOSURE_CONFLICT')
  if (held === null) return { refusal: null, effect: 'stored' }
  // Both instants are YYYY-MM-DDTHH:MM:SSZ, so their text sorts as time does.
  if (request.closed_at === held.closed_at)
    return {
      refusal: null,
      effect: GRADE[request.run_identity] > GRADE[held.run_identity] ? 'replaced' : 'unchanged',
    }
  if (request.closed_at > held.closed_at && GRADE[request.run_identity] >= GRADE[held.run_identity])
    return { refusal: null, effect: 'replaced' }
  return refused('CLOSURE_CONFLICT')
}

// From integration/v0.22: a pair of pull requests holds one revert, and one pull request at most twenty. README.md,
// section The revert, states the table these rules encode.
const MAX_REVERTS_OF_ONE = 20

function revertAnswer({ held, pair_held_by: heldBy, other_reverts: others, request }) {
  if (request.method === 'DELETE') {
    if (held === null) return refused('REVERT_NOT_FOUND')
    if (GRADE[request.run_identity] < GRADE[held.run_identity]) return refused('REVERT_HELD')
    return { refusal: null, effect: 'withdrawn' }
  }
  const isSame = (keys) => keys.every((key) => request[key] === held[key])
  if (heldBy === 'another_revert_id') return refused('REVERT_CONFLICT')
  if (held === null)
    return others < MAX_REVERTS_OF_ONE ? { refusal: null, effect: 'stored' } : refused('REVERT_LIMIT')
  if (!isSame(['pull_request', 'reverted_by'])) return refused('REVERT_CONFLICT')
  if (isSame(['reverted_at', 'stated_in']))
    return {
      refusal: null,
      effect: GRADE[request.run_identity] > GRADE[held.run_identity] ? 'replaced' : 'unchanged',
    }
  return GRADE[request.run_identity] >= GRADE[held.run_identity]
    ? { refusal: null, effect: 'replaced' }
    : refused('REVERT_CONFLICT')
}

const CASE_RULES = new Map([
  ['BindingCase', bindingAnswer],
  ['CredentialCase', credentialAnswer],
  ['RestatementCase', restatementAnswer],
  ['ExportCase', exportAnswer],
  ['IngestCase', ingestAnswer],
  ['ClosureCase', closureAnswer],
  ['RevertCase', revertAnswer],
])

function caseProblems(rule, vector, schemaNamed, version) {
  const answer = rule(vector, schemaNamed, version)
  if (answer.refusal !== vector.refusal || answer.effect !== vector.effect)
    throw new Error(
      `the rules answer ${answer.refusal ?? answer.effect}, the example states ${vector.refusal ?? vector.effect}`,
    )
  return answer.refusal === null ? [] : [answer.refusal]
}

const describeErrors = (errors) =>
  errors
    .slice(0, 3)
    .map((error) => `${error.instancePath || '/'} ${error.message}`)
    .join('; ')

// The version of the contract a file belongs to, as major and minor, read from its path.
function versionOf(path) {
  const [, version] = relative(ROOT, path).split('/')
  return version.slice(1).split('.').map(Number)
}

function atLeast([major, minor], [firstMajor, firstMinor]) {
  return major > firstMajor || (major === firstMajor && minor >= firstMinor)
}

const FIRST_RESULT_WITH_DEMOTION = [0, 14]

const isResultFrom = (path, first) =>
  relative(ROOT, path).startsWith('result/') && atLeast(versionOf(path), first)

// The schema has already held both instants to YYYY-MM-DDTHH:MM:SSZ, so their text sorts as time does.
function demotionProblems(result) {
  const evaluated = result.policy?.evaluated_at
  return (result.policy?.results ?? [])
    .filter((entry) => entry.demoted !== undefined && !(entry.demoted.until > evaluated))
    .map((entry) => `${entry.rule}: demoted.until is not after policy.evaluated_at`)
}

// From result/v0.22: a figure's searches are a part of its list_cost, so they never cost more than it.
const FIRST_RESULT_WITH_WEB_SEARCHES = [0, 22]

function costsMore(left, right) {
  const a = scaled(left)
  const b = scaled(right)
  const scale = Math.max(a.scale, b.scale)
  return a.digits * 10n ** BigInt(scale - a.scale) > b.digits * 10n ** BigInt(scale - b.scale)
}

const webSearchProblems = (result) =>
  result.figures
    .filter((figure) => figure.web_searches !== undefined)
    .filter((figure) => costsMore(figure.web_searches.list_cost, figure.list_cost))
    .map((figure) => `the web searches cost more than the ${figure.currency} figure that holds them`)

// From result/v0.26: a failure that a report keeps from an earlier commit is not from its own.
const FIRST_RESULT_WITH_EARLIER_COMMIT = [0, 26]

const earlierCommitProblems = (result) =>
  result.earlier?.failed_head_sha === result.head_sha ? ['earlier.failed_head_sha is head_sha'] : []

// From result/v0.27: a share's least is no more than its most, and so is a workload's count of pods.
const FIRST_RESULT_WITH_KUBERNETES = [0, 27]

function leastAboveMostProblems(result) {
  const moves = (result.price_of_use?.moves ?? [])
    .filter((move) => move.least_percent !== undefined && Number(move.least_percent) > Number(move.percent))
    .map((move) => `${move.usage_key}: least_percent is above percent`)
  const pods = (result.kubernetes?.deployments ?? [])
    .flatMap((deployment) => deployment.workloads ?? [])
    .filter((workload) => [workload.before, workload.after].some((side) => side && side.least > side.most))
    .map((workload) => `${workload.kind} ${workload.name}: least is above most`)
  return [...moves, ...pods]
}

// From result/v0.29: what is left out is a part of what was read.
const FIRST_RESULT_WITH_LEFT_OUT = [0, 29]

function leftOutProblems(result) {
  const resources = (result.estimates ?? [])
    .filter((estimate) => estimate.left_out?.resources > estimate.left_out?.resources_read)
    .map((estimate) => `the ${estimate.currency} estimate leaves out more resources than it read`)
  const searches = result.figures
    .map((figure) => figure.web_searches_left_out)
    .filter((left) => left?.unpriced !== undefined && BigInt(left.unpriced) > BigInt(left.count))
    .map(() => 'more web searches have no price than are left out')
  return [...resources, ...searches]
}

// From result/v0.32: the parts that no price matched, their named ones and the two counts among them.
const FIRST_RESULT_WITH_NO_PRICE = [0, 32]

function noPriceProblems(result) {
  const noPrice = result.left_out?.no_price
  if (noPrice === undefined) return []
  const { parts, resources = 0, had_price = 0, named = [] } = noPrice
  const whole = named.filter((entry) => entry.part === undefined).length
  const had = named.filter((entry) => entry.had_price).length
  return [
    ...(resources > parts ? ['more resources have no price than parts'] : []),
    ...(had_price > parts ? ['more parts had a price before the change than have none after it'] : []),
    ...(named.length > parts ? ['more parts with no price are named than counted'] : []),
    ...(whole > resources ? ['more resources with no price are named than counted'] : []),
    ...(had > had_price ? ['more parts that had a price are named than counted'] : []),
  ]
}

// From result/v0.33: the month ends before the report's own check run, and is the one the policy judged.
const FIRST_RESULT_WITH_MONTH = [0, 33]

function monthProblems(result) {
  if (result.month === undefined) return []
  const { period, through_check_run_id, through } = result.month
  const judged = result.policy?.evaluated_at
  return [
    ...(through_check_run_id >= result.check_run_id ? ["the month reaches the report's own check run"] : []),
    ...(judged !== undefined && !judged.startsWith(period) ? ['the month is not the one the policy judged'] : []),
    ...(judged !== undefined && through > judged ? ['the month reaches past the report'] : []),
  ]
}

// From integration/v0.9: a sweep's from is before its to, and the two are at most 400 days apart.
const SWEEP_SPAN_DAYS = 400

function sweepProblems({ from, to }) {
  const span = Date.parse(to) - Date.parse(from)
  if (!(span > 0)) return ['from is not before to']
  if (span > SWEEP_SPAN_DAYS * 86_400_000) return [`from and to are more than ${SWEEP_SPAN_DAYS} days apart`]
  return []
}

// From integration/v0.11: resource ids are compared with A to Z read as a to z, and no other letter folded.
const foldAscii = (text) => text.replace(/[A-Z]/g, (letter) => letter.toLowerCase())

function billedResourceIdProblems({ resource_ids: ids }) {
  const folded = ids.map(foldAscii)
  const repeated = ids.find((id, index) => folded.indexOf(folded[index]) !== index)
  return repeated === undefined ? [] : [`resource id ${repeated} appears twice`]
}

function opportunityMatchProblems({ matches }) {
  const problems = matches.flatMap(billedResourceIdProblems)
  const ids = matches.map((match) => match.opportunity_id)
  if (ids.some((id, index) => index > 0 && !(ids[index - 1] < id)))
    problems.push('matches are not each once in the byte order of opportunity_id')
  // From integration/v0.18: one of a list counts every id it is about.
  if (matches.some((match) => match.resources && match.resources < match.resource_ids.length))
    problems.push('resources counts fewer ids than resource_ids holds')
  return problems
}

// From integration/v0.13: an id names one resource of a query, and an answer states a SKU of a resource once.
const usageQueryProblems = ({ resources }) =>
  billedResourceIdProblems({ resource_ids: resources.flatMap((resource) => resource.resource_ids) })

// From integration/v0.13: a row of the bill fits a resource when its id is one that was sent or ends in
// one after a / or a :, and no ARN sent for the resource names another Region or account.
function usageFits({ resource_ids: sent, billed_id: billed }) {
  if (billed === null || billed === '' || billed === '*') return false
  const row = foldAscii(billed)
  const ids = sent.map(foldAscii)
  if (!ids.some((id) => row === id || row.endsWith(`/${id}`) || row.endsWith(`:${id}`))) return false
  const isArn = (id) => id.startsWith('arn:')
  const placeOf = (arn) => arn.split(':').slice(3, 5)
  const agrees = (part, other) => part === other || !part || !other
  const place = placeOf(row)
  return !isArn(row) || ids.filter(isArn).every((id) => placeOf(id).every((part, i) => agrees(part, place[i])))
}

const usageFitProblems = (vector) =>
  usageFits(vector) === vector.fits
    ? []
    : [`the rule answers ${!vector.fits}, the example states ${vector.fits}`]

// From integration/v0.16: a closed account lacks days of the month, and nobody says so before its last day with usage.
const closedAccountProblems = (month, accounts = []) =>
  accounts.flatMap(({ through, said_on: saidOn }) => {
    const [year, number] = month.split('-').map(Number)
    const lastDay = new Date(Date.UTC(year, number, 0)).toISOString().slice(0, 10)
    const problems = []
    if (through >= lastDay) problems.push(`an account billed through ${through} lacks no day of ${month}`)
    if (saidOn < through) problems.push(`an account was said closed on ${saidOn}, before its last day`)
    return problems
  })

function usageReadingProblems({ month, readings, typical, closed_accounts: closedAccounts }) {
  const repeated = (keys) => keys.some((key, index) => keys.indexOf(key) !== index)
  const problems = []
  if (repeated(readings.map((r) => JSON.stringify([foldAscii(r.resource_id), r.provider, r.sku_id]))))
    problems.push('a SKU of one resource is read twice')
  if (repeated(typical.map((t) => JSON.stringify([t.provider, t.sku_id, t.with_sku_ids]))))
    problems.push('an entry of typical is stated twice')
  return [...problems, ...closedAccountProblems(month, closedAccounts)]
}

const reviewedOnGitLab = (claims) =>
  [true, 'true'].includes(claims.ref_protected) && claims.pipeline_source === 'push'

// From integration/v0.14: what a run token on a merge fact proves, from GitHub Actions or GitLab.com, once
// its signature, window and audience verify.
const MERGE_ISSUERS = new Map([
  [
    GITHUB_ISSUER,
    {
      schema: 'MergeRunTokenClaims',
      host: 'github.com',
      kinds: ['github', 'github-owner'],
      owner: 'repository_owner_id',
      repository: 'repository',
      ref: 'ref',
      reviewed: (claims) => claims.ref_protected === 'true',
    },
  ],
  [
    'https://gitlab.com',
    {
      schema: 'GitLabMergeRunTokenClaims',
      host: 'gitlab.com',
      kinds: ['gitlab-namespace'],
      owner: 'namespace_id',
      repository: 'project_path',
      ref: 'ref_path',
      reviewed: reviewedOnGitLab,
    },
  ],
])

// From integration/v0.15: a tenant's own GitLab, as the tenant stated it. No claim is its owner: the issuer is.
const statedIssuer = (host) => ({
  schema: 'GitLabInstanceRunTokenClaims',
  host,
  kinds: ['gitlab-instance'],
  repository: 'project_path',
  ref: 'ref_path',
  reviewed: reviewedOnGitLab,
  verified: 'instance_verified',
})

// From integration/v0.15: a run cannot know of what came after it.
const afterRunToken = (instant, claims) => Date.parse(instant) / 1000 > claims.iat + CLOCK_SKEW_SECONDS

function mergeRunAnswer(vector, schemaNamed) {
  const { installation_id: installation, owner_id: owner, claims, document } = vector
  const refused = (refusal) => ({ refusal, run_identity: null, ref: null })
  const unverified = { refusal: null, run_identity: 'unverified', ref: null }
  if (claims === null) return unverified
  const kind = installation.split(':')[0]
  const stated = kind === 'gitlab-instance' && !MERGE_ISSUERS.has(claims.iss)
  if (
    stated &&
    (claims.iss !== vector.gitlab_instance.issuer ||
      !vector.gitlab_instance.key_ids.includes(vector.key_id))
  )
    return refused('RUN_TOKEN_KEY_UNKNOWN')
  const issuer = stated ? statedIssuer(owner) : MERGE_ISSUERS.get(claims.iss)
  if (issuer === undefined || !schemaNamed(issuer.schema)(claims)) return refused('RUN_TOKEN_INVALID')
  if (!issuer.kinds.includes(kind) || (!stated && claims[issuer.owner] !== owner))
    return refused('RUN_TOKEN_OWNER_MISMATCH')
  if (`${issuer.host}/${claims[issuer.repository]}`.toLowerCase() !== document.repo)
    return refused('MERGE_FACT_IDENTITY_MISMATCH')
  if (afterRunToken(document.merged_at, claims)) return refused('MERGE_FACT_AFTER_RUN_TOKEN')
  const ref = claims[issuer.ref]
  const proven =
    claims.sha === document.merge_commit_sha &&
    claims.ref_type === 'branch' &&
    /^refs\/heads\/./.test(ref ?? '') &&
    issuer.reviewed(claims)
  return proven ? { refusal: null, run_identity: issuer.verified ?? 'token_verified', ref } : unverified
}

// From integration/v0.15: the same for a closure and a sweep, which name no commit and which a schedule and a
// start by hand send as a push does. From integration/v0.22 for a revert too.
const CLOSURE_ISSUERS = new Map([
  [
    GITHUB_ISSUER,
    { ...MERGE_ISSUERS.get(GITHUB_ISSUER), schema: 'RunTokenClaims', strings: ['ref', 'ref_type', 'ref_protected'] },
  ],
  [
    'https://gitlab.com',
    {
      ...MERGE_ISSUERS.get('https://gitlab.com'),
      schema: 'GitLabClosureRunTokenClaims',
      strings: [],
      reviewed: (claims) =>
        [true, 'true'].includes(claims.ref_protected) &&
        ['push', 'schedule', 'web'].includes(claims.pipeline_source),
    },
  ],
])

function closureRunAnswer(vector, schemaNamed) {
  const { installation_id: installation, owner_id: owner, claims, statement, repo } = vector
  const instant = vector.closed_at ?? vector.reverted_at
  const refused = (refusal) => ({ refusal, run_identity: null, ref: null })
  const unverified = { refusal: null, run_identity: 'unverified', ref: null }
  if (claims === null) return unverified
  const kind = installation.split(':')[0]
  if (kind === 'gitlab-instance') return refused('RUN_TOKEN_OWNER_MISMATCH')
  const issuer = CLOSURE_ISSUERS.get(claims.iss)
  if (
    issuer === undefined ||
    !schemaNamed(issuer.schema)(claims) ||
    issuer.strings.some((name) => claims[name] !== undefined && typeof claims[name] !== 'string')
  )
    return refused('RUN_TOKEN_INVALID')
  if (!issuer.kinds.includes(kind) || claims[issuer.owner] !== owner) return refused('RUN_TOKEN_OWNER_MISMATCH')
  if (`${issuer.host}/${claims[issuer.repository]}`.toLowerCase() !== repo)
    return refused(`${statement.toUpperCase()}_IDENTITY_MISMATCH`)
  if (instant !== undefined && afterRunToken(instant, claims))
    return refused(`${statement.toUpperCase()}_AFTER_RUN_TOKEN`)
  const ref = claims[issuer.ref]
  const proven = claims.ref_type === 'branch' && /^refs\/heads\/./.test(ref ?? '') && issuer.reviewed(claims)
  return proven ? { refusal: null, run_identity: 'token_verified', ref } : unverified
}

// From integration/v0.22: no pull request reverts itself.
const ownRevertProblems = ({ pull_request: reverted, reverted_by: revertedBy }) =>
  reverted === revertedBy ? ['a pull request reverts itself'] : []

// Which merged pull requests stand reverted. A revert counts while nothing that merged after it reverted it, so each
// step looks at a later instant and the walk ends. Every instant is YYYY-MM-DDTHH:MM:SSZ, so its text sorts as time does.
function standReverted({ merges, reverts, read_to: readTo }) {
  const isUndone = (number, since) =>
    reverts.some(
      (revert) =>
        revert.pull_request === number &&
        revert.reverted_at > since &&
        revert.reverted_at < readTo &&
        !isUndone(revert.reverted_by, revert.reverted_at),
    )
  return merges
    .filter((merge) => isUndone(merge.pull_request, merge.merged_at))
    .map((merge) => merge.pull_request)
    .toSorted((left, right) => left - right)
}

function revertReadProblems(vector) {
  const [read, stated] = [standReverted(vector), vector.reverted].map((numbers) => JSON.stringify(numbers))
  return read === stated ? [] : [`the rule reads ${read}, the example states ${stated}`]
}

// From integration/v0.16: a statement of an estimate that priced nothing.
function estimateProblems({ outcomes }) {
  const projects = outcomes.map((entry) => entry.project)
  return new Set(projects).size === projects.length ? [] : ['a project is named twice']
}

// The run token of a statement is read as an export's: GitHub's alone, for its repository and its pull request.
function estimateRunAnswer(vector, schemaNamed) {
  const { installation_id: installation, owner_id: owner, claims, repo, pull_request: pullRequest } = vector
  const refused = (refusal) => ({ refusal, run_identity: null })
  if (claims === null) return { refusal: null, run_identity: 'unverified' }
  if (!GITHUB_INSTALLATION.test(installation)) return refused('RUN_TOKEN_OWNER_MISMATCH')
  if (!schemaNamed('ExportRunTokenClaims')(claims)) return refused('RUN_TOKEN_INVALID')
  if (claims.repository_owner_id !== owner) return refused('RUN_TOKEN_OWNER_MISMATCH')
  const named = pullRequestOf(claims)
  const isAnother =
    `github.com/${claims.repository}`.toLowerCase() !== repo ||
    (named !== undefined && named !== String(pullRequest))
  return isAnother
    ? refused('ESTIMATE_IDENTITY_MISMATCH')
    : { refusal: null, run_identity: 'token_verified' }
}

// The commit whose estimate is the pull request's. Every instant is YYYY-MM-DDTHH:MM:SSZ, so its text sorts as time does.
function estimateRead({ merged_at: mergedAt, rows, statements }) {
  const counts = ({ received_at: receivedAt }) => mergedAt === null || receivedAt <= mergedAt
  const lastBy = (entries, key) =>
    entries.filter(counts).toSorted((a, b) => (a[key] < b[key] ? -1 : a[key] > b[key] ? 1 : 0)).at(-1)
  const priced = lastBy(rows, 'received_at')
  const stated = lastBy(statements, 'planned_at')
  if (priced === undefined && stated === undefined) return null
  const isStated = priced === undefined || (stated !== undefined && stated.planned_at > priced.received_at)
  const { commit_sha: commit } = isStated ? stated : priced
  return { commit_sha: commit, has_rows: rows.filter(counts).some((row) => row.commit_sha === commit) }
}

function estimateReadProblems(vector) {
  const [read, stated] = [estimateRead(vector), vector.estimate].map((estimate) => JSON.stringify(estimate))
  return read === stated ? [] : [`the rule reads ${read}, the example states ${stated}`]
}

// From integration/v0.20: the question a provider's bill asks before it takes the place of what the month holds.
function billQuestion({ held, taken_out: takenOut, sent }) {
  if (takenOut) return 'taken_out_by_a_person'
  if (held === null) return null
  const totals = (charges, keyOf) => {
    const sums = new Map()
    for (const charge of charges) {
      const key = keyOf(charge)
      sums.set(key, addDecimals(sums.get(key) ?? '0', charge.amount))
    }
    return sums
  }
  const compared = (keyOf, wrong) => {
    const after = totals(sent, keyOf)
    return [...totals(held.charges, keyOf)].some(
      ([key, amount]) => !after.has(key) || wrong(compareDecimals(after.get(key), amount)),
    )
  }
  if (held.brought_by === 'person')
    return compared(({ day, currency }) => `${day} ${currency}`, (order) => order !== 0)
      ? 'uploaded_by_a_person'
      : null
  const isLess =
    compared(({ day }) => day, () => false) ||
    compared(({ account }) => account, () => false) ||
    compared(({ currency }) => currency, (order) => order < 0)
  return isLess ? 'less_than_held' : null
}

const inUnits = (decimal, scale) => {
  const { digits, scale: own } = scaled(decimal)
  return digits * 10n ** BigInt(scale - own)
}
const decimalScale = (...decimals) => Math.max(...decimals.map((decimal) => scaled(decimal).scale))

function compareDecimals(left, right) {
  const scale = decimalScale(left, right)
  const difference = inUnits(left, scale) - inUnits(right, scale)
  return difference < 0n ? -1 : difference > 0n ? 1 : 0
}

function addDecimals(left, right) {
  const scale = decimalScale(left, right)
  const sum = inUnits(left, scale) + inUnits(right, scale)
  const digits = String(sum < 0n ? -sum : sum).padStart(scale + 1, '0')
  const cut = digits.length - scale
  return `${sum < 0n ? '-' : ''}${digits.slice(0, cut)}${scale === 0 ? '' : `.${digits.slice(cut)}`}`
}

function billCaseProblems(vector) {
  const question = billQuestion(vector)
  const status = question === null ? 'counted' : 'waiting'
  return status === vector.status && question === vector.waits_because
    ? []
    : [`the rule answers ${status} ${question}, the example states ${vector.status} ${vector.waits_because}`]
}

function billRowProblems(row) {
  const problems = []
  if (row.ServiceProviderName !== row.InvoiceIssuerName) problems.push('two providers in one row')
  if (row.ChargePeriodStart.slice(0, 7) !== row.BillingPeriodStart.slice(0, 7))
    problems.push('a day outside the month')
  return problems
}

// From integration/v0.21: what a day of counts does to the month it lies in.
function repeatedValueProblems({ counts }) {
  const values = counts.map(({ value }) => value)
  return values
    .filter((value, place) => values.indexOf(value) !== place)
    .map((value) => `${JSON.stringify(value)} is counted twice`)
}

function monthOf({ stated, days }, day) {
  if (stated !== null) return { month_count: stated, month_basis: 'stated' }
  const [year, month] = day.split('-').map(Number)
  const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate()
  const counts = Object.values(days)
  return counts.length === daysInMonth
    ? { month_count: counts.reduce(addDecimals), month_basis: 'counted' }
    : { month_count: null, month_basis: null }
}

function countsAfter({ held, day, sent }) {
  const heldOf = new Map(held.map((line) => [line.value, line]))
  const sentOf = new Map(sent.counts.map(({ value, count }) => [value, count]))
  return [...new Set([...heldOf.keys(), ...sentOf.keys()])]
    .map((value) => {
      const { stated, days } = heldOf.get(value) ?? { stated: null, days: {} }
      const others = Object.entries(days).filter(([other]) => other !== day)
      const counted = sentOf.has(value) ? [...others, [day, sentOf.get(value)]] : others
      return { value, stated, days: Object.fromEntries(counted.toSorted()) }
    })
    .filter(({ stated, days }) => stated !== null || Object.keys(days).length > 0)
    .map((line) => ({ ...line, ...monthOf(line, day) }))
}

const inOrder = (lines) =>
  JSON.stringify(
    lines
      .map(({ value, stated, days }) => [value, stated, Object.entries(days).toSorted()])
      .toSorted(([left], [right]) => (left < right ? -1 : 1)),
  )

const monthsOf = (lines) =>
  JSON.stringify(
    lines
      .map(({ value, month_count: count, month_basis: basis }) => [value, count, basis])
      .toSorted(([left], [right]) => (left < right ? -1 : 1)),
  )

function unitCountCaseProblems(vector) {
  const after = countsAfter(vector)
  const changed = inOrder(after) !== inOrder(vector.held)
  const problems = repeatedValueProblems(vector.sent)
  if (inOrder(after) !== inOrder(vector.after))
    problems.push(`the rule leaves ${inOrder(after)}, the example states ${inOrder(vector.after)}`)
  if (monthsOf(after) !== monthsOf(vector.after))
    problems.push(`the rule counts ${monthsOf(after)}, the example states ${monthsOf(vector.after)}`)
  if (changed !== vector.changed)
    problems.push(`the rule answers changed ${changed}, the example states ${vector.changed}`)
  return problems
}

// From integration/v0.23: the days of the costs so far, their end, and one entry for each day, currency and model.
const DAY_IN_MS = 86_400_000
const MAX_DAYS_SO_FAR = 31

function costsSoFarProblems({ asked_at: askedAt, from, until, costs }) {
  const problems = []
  const first = Date.parse(`${from}T00:00:00Z`)
  const end = Date.parse(until)
  if (end > Date.parse(askedAt)) problems.push('the end is after the costs were asked for')
  if (end < first) problems.push('the end is before the first day')
  if (Math.ceil((end - first) / DAY_IN_MS) > MAX_DAYS_SO_FAR) problems.push('more than 31 days')
  const entries = costs.map(({ day, currency, model }) => JSON.stringify([day, currency, model]))
  for (const [place, { day }] of costs.entries()) {
    const start = Date.parse(`${day}T00:00:00Z`)
    if (Number.isNaN(start) || start < first || start >= end) problems.push(`${day} is outside the days`)
    if (entries.indexOf(entries[place]) !== place) problems.push(`${entries[place]} stands twice`)
  }
  return problems
}

const runProblems = (answered) => (vector, schemaNamed) =>
  Object.entries(answered(vector, schemaNamed))
    .filter(([key, value]) => vector[key] !== value)
    .map(([key, value]) => `the rules answer ${key} ${value}, the example states ${vector[key]}`)

const DOCUMENT_RULES = new Map([
  ['MergeRunCase', runProblems(mergeRunAnswer)],
  ['ClosureRunCase', runProblems(closureRunAnswer)],
  ['SweepDocument', sweepProblems],
  ['RevertDocument', ownRevertProblems],
  ['Revert', ownRevertProblems],
  ['RevertReadCase', revertReadProblems],
  ['OpportunityMatchQuery', billedResourceIdProblems],
  ['OpportunityMatchList', opportunityMatchProblems],
  ['UsageReadingQuery', usageQueryProblems],
  ['UsageReadingList', usageReadingProblems],
  ['UsageFitCase', usageFitProblems],
  ['EstimateDocument', estimateProblems],
  ['Estimate', estimateProblems],
  ['EstimateRunCase', runProblems(estimateRunAnswer)],
  ['EstimateReadCase', estimateReadProblems],
  ['BillCase', billCaseProblems],
  ['BillRow', billRowProblems],
  ['UnitCountDocument', repeatedValueProblems],
  ['UnitCountCase', unitCountCaseProblems],
  ['CostsSoFarDocument', costsSoFarProblems],
])

function problemsWith(validate, path, contract, requestIds, schemaNamed) {
  const problems = []
  const rule = CASE_RULES.get(basename(path).split('.')[0])
  const documentRule = DOCUMENT_RULES.get(basename(path).split('.')[0])
  const demotion = isResultFrom(path, FIRST_RESULT_WITH_DEMOTION)
  const searches = isResultFrom(path, FIRST_RESULT_WITH_WEB_SEARCHES)
  const earlierCommit = isResultFrom(path, FIRST_RESULT_WITH_EARLIER_COMMIT)
  const kubernetes = isResultFrom(path, FIRST_RESULT_WITH_KUBERNETES)
  const leftOut = isResultFrom(path, FIRST_RESULT_WITH_LEFT_OUT)
  const noPrice = isResultFrom(path, FIRST_RESULT_WITH_NO_PRICE)
  const month = isResultFrom(path, FIRST_RESULT_WITH_MONTH)
  for (const [index, instance] of instancesOf(path).entries()) {
    if (!validate(instance)) problems.push(`item ${index + 1}: ${describeErrors(validate.errors)}`)
    else if (demotion)
      problems.push(
        ...[
          ...demotionProblems(instance),
          ...(searches ? webSearchProblems(instance) : []),
          ...(earlierCommit ? earlierCommitProblems(instance) : []),
          ...(kubernetes ? leastAboveMostProblems(instance) : []),
          ...(leftOut ? leftOutProblems(instance) : []),
          ...(noPrice ? noPriceProblems(instance) : []),
          ...(month ? monthProblems(instance) : []),
        ].map((problem) => `item ${index + 1}: ${problem}`),
      )
    else if (contract === 'focus-row')
      problems.push(
        ...focusRowProblems(instance, requestIds).map((problem) => `item ${index + 1}: ${problem}`),
      )
    else if (documentRule !== undefined)
      problems.push(...documentRule(instance, schemaNamed).map((problem) => `item ${index + 1}: ${problem}`))
    else if (rule !== undefined)
      problems.push(
        ...caseProblems(rule, instance, schemaNamed, versionOf(path)).map(
          (code) => `item ${index + 1}: ${code}`,
        ),
      )
  }
  return problems
}

function checkExamples(directory, validatorFor, schemaNamed) {
  const contract = basename(dirname(directory))
  const requestIds =
    contract === 'focus-row' ? readJson(join(directory, 'examples-request-ids.json')) : undefined
  const accepted = exampleFiles(join(directory, 'examples'))
  if (accepted.length === 0) report(directory, 'no examples')
  for (const path of accepted) {
    try {
      const problems = problemsWith(validatorFor(path), path, contract, requestIds, schemaNamed)
      if (problems.length > 0) report(path, problems.join(' | '))
      else pass(path, 'accepted')
    } catch (error) {
      report(path, error.message)
    }
  }
  for (const path of exampleFiles(join(directory, 'examples', 'rejected'))) {
    try {
      const problems = problemsWith(validatorFor(path), path, contract, requestIds, schemaNamed)
      if (problems.length === 0) report(path, 'a rejected example was accepted')
      else pass(path, `rejected: ${problems[0]}`)
    } catch (error) {
      report(path, error.message)
    }
  }
}

function checkOpenApi(path, document) {
  if (!/^3\.1\.\d+$/.test(document.openapi ?? '')) report(path, 'not OpenAPI 3.1')
  const walk = (node) => {
    if (typeof node !== 'object' || node === null) return
    for (const [key, value] of Object.entries(node)) {
      if (key === '$ref' && typeof value === 'string') checkReference(path, document, value)
      else if (key === 'externalValue') checkExternalValue(path, value)
      else walk(value)
    }
  }
  walk(document)
  for (const [route, operations] of Object.entries(document.paths ?? {})) {
    for (const [method, operation] of Object.entries(operations)) {
      if (method !== 'parameters' && typeof operation.operationId !== 'string')
        report(path, `${method} ${route} has no operationId`)
    }
  }
}

function checkReference(path, document, reference) {
  if (reference.startsWith('#/')) {
    const target = reference
      .slice(2)
      .split('/')
      .reduce((node, key) => node?.[key], document)
    if (target === undefined) report(path, `${reference} resolves to nothing`)
  } else if (!existsSync(resolve(dirname(path), reference)))
    report(path, `${reference} names no file`)
}

function checkExternalValue(path, value) {
  if (!existsSync(resolve(dirname(path), value))) report(path, `${value} names no file`)
}

function checkRefusalCoverage(directory, document) {
  const contractText = JSON.stringify(document.paths)
  const rejected = readdirSync(join(directory, 'examples', 'rejected'))
  for (const [name, schema] of Object.entries(document.components.schemas)) {
    if (!name.endsWith('RefusalCode')) continue
    const component = name.slice(0, -'Code'.length)
    for (const code of schema.enum ?? []) {
      const example = join('examples', `${component}.${code}.json`)
      if (!contractText.includes(example))
        report(directory, `${component} ${code} has no example in openapi.json`)
      if (name === 'InstallationRefusalCode' && !rejected.some((file) => file.split('.')[1] === code))
        report(directory, `${code} has no negative example`)
    }
  }
}

const README_CODE_ROW = /^\| `([A-Z][A-Z0-9_]*)` +\| [1-5][0-9]{2} +\| (.+?) +\|$/
const FIRST_VERSION_WORDED_ONCE = [0, 7]

function wordsEachCodeOnce(version) {
  const [major, minor] = version.split('.').map(Number)
  const [firstMajor, firstMinor] = FIRST_VERSION_WORDED_ONCE
  return major > firstMajor || (major === firstMajor && minor >= firstMinor)
}

function descriptionsOf(node) {
  if (typeof node !== 'object' || node === null) return []
  return Object.entries(node).flatMap(([key, value]) =>
    key === 'description' && typeof value === 'string' ? [value] : descriptionsOf(value),
  )
}

const plainMeaning = (cell) => cell.replaceAll('`', '').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
const lowerFirst = (text) => text.charAt(0).toLowerCase() + text.slice(1)

function checkCodeWordings(directory, document) {
  if (!wordsEachCodeOnce(document.info.version)) return
  const readme = readFileSync(join(directory, 'README.md'), 'utf8')
  const descriptions = descriptionsOf([document.paths, document.components.responses]).join('\n')
  for (const line of readme.split('\n')) {
    const row = README_CODE_ROW.exec(line)
    if (row === null) continue
    const [, code, cell] = row
    const meaning = plainMeaning(cell)
    const worded = [meaning, lowerFirst(meaning)].some((text) =>
      descriptions.includes(`${code}: ${text}.`),
    )
    if (!worded) report(directory, `${code}: openapi.json does not word it as the README does`)
  }
}

const directories = versionDirectories()
if (directories.length === 0) {
  console.error('FAIL no contract directories')
  process.exit(1)
}

const ajv = new Ajv2020({
  strict: true,
  strictRequired: false,
  allowUnionTypes: true,
  allErrors: true,
})
ajv.addKeyword('components')

const schemaFiles = new Map()
for (const directory of directories) {
  for (const name of readdirSync(directory).filter((entry) => entry.endsWith('.schema.json'))) {
    const path = join(directory, name)
    const schema = readJson(path)
    ajv.addSchema(schema)
    schemaFiles.set(directory, schema.$id)
  }
}

function checkContract(directory) {
  const openApiPath = join(directory, 'openapi.json')
  if (existsSync(openApiPath)) {
    const document = readJson(openApiPath)
    const id = SCHEMA_BASE + relative(ROOT, openApiPath)
    checkOpenApi(openApiPath, document)
    ajv.addSchema({ $id: id, components: { schemas: document.components.schemas } })
    for (const name of Object.keys(document.components.schemas))
      ajv.getSchema(`${id}#/components/schemas/${name}`)
    pass(openApiPath, `${Object.keys(document.components.schemas).length} schemas compiled`)
    const schemaNamed = (component) => ajv.getSchema(`${id}#/components/schemas/${component}`)
    const validatorFor = (path) => {
      const component = basename(path).split('.')[0]
      const validate = schemaNamed(component)
      if (validate === undefined) throw new Error(`no component schema named ${component}`)
      return validate
    }
    checkExamples(directory, validatorFor, schemaNamed)
    checkRefusalCoverage(directory, document)
    checkCodeWordings(directory, document)
  } else {
    const id = schemaFiles.get(directory)
    if (id === undefined) throw new Error('no schema')
    const validate = ajv.getSchema(id)
    pass(join(directory, basename(id)), 'schema compiled')
    checkExamples(directory, () => validate)
  }
}

for (const directory of directories) {
  try {
    checkContract(directory)
  } catch (error) {
    report(directory, error.message)
  }
}

if (failures.length > 0) {
  console.error(`${failures.length} failure(s)`)
  process.exit(1)
}
console.log('all examples match their schemas')
