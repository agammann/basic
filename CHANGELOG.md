# Changelog

## 2.0.5

- Try a fictional tool call and return to a valid results page without losing filters.

## 2.0.4

- Search ignores punctuation-only separators and recognizes queries for tools that need no API key.

## 2.0.3

- Support fresh PostgreSQL 18 initialization with a restrictive umask. The container stages private copies of the initialization scripts without changing host permissions. Existing PostgreSQL 17 installations still require a separate migration.
- The separate hosted Sites edition is unchanged.

## 2.0.2

- Recognize “keyless” as a request for no API key and put the matching setup first when opening a profile from search.
- Offer a broader GitHub issue search when a duplicate issue query has no matches and the same filters still allow results. Duplicate detection remains unconfirmed.
- Show the latest applicable check date on search results, explain stale evidence and name the expected documentation matches.
- This release covers the PostgreSQL application. Fresh installations require PostgreSQL 18. Existing PostgreSQL 17 installations must stay on their previous source and storage mapping pending a separate migration. The hosted Sites edition is unchanged.

## 2.0.1

- Show runtime, authentication and permission evidence in search results, flag unconfirmed read-only access and clarify local database setup.

## 2.0.0

- **Breaking installation boundary:** deliver PostgreSQL 18 for fresh installations with explicit fresh-only confirmation, preserved legacy-volume refusal, initialization/cluster markers and guarded restart. Existing PostgreSQL 17 installations must retain their previous source and storage mapping until a separately reviewed migration; this release does not perform that migration.
- Deliver the already-authored Node 24/26 verification, environment-selector guards, PostgreSQL outage recovery and Caddy updates in a new checksummed source archive. Preserve v1.0.0 and its PostgreSQL 17 instructions unchanged.
- Keep search controls synchronized with the active URL after Clear filters, preset, back and browse navigation; add desktop/mobile browser regression coverage.
- Explain exact-byte migration checksum refusals across CRLF checkouts and LF archives without changing migration history or bypassing checks.
- Enable the SDK's 1,000-element argument ceiling alongside the existing request-body cap, with an HTTP contract regression. Patch the measured Next.js cache advisory and Vite development-tool advisory through compatible pinned updates; no production exploitation or third-party safety claim.
- Preserve the 30 source-dated profiles, strict same-deployment constraints, explicit unknowns, evidence semantics and all three read-only catalog tools. The independent hosted D1 edition is not replaced by this PostgreSQL release.

## 1.0.0

- Deliver the PostgreSQL catalog/search application as a versioned source ZIP with a SHA256 checksum, lockfile, migrations, setup guides and MIT license.
- Preserve the bounded catalog workflow: 30 source-dated profiles, task search and constraints, evidence-aware profiles, and the three read-only Streamable HTTP MCP tools.
- Update the MCP SDK to 1.31.0 and pin patched `proxy-addr` and `source-map-js` transitive versions.
- Publish from an exact main commit only after the complete application validation and source packaging jobs pass. Release retries verify draft ownership, tag identity and asset digests before publication.

The source distribution supports local PostgreSQL installation and includes Linux deployment instructions. Public HTTPS deployment, host firewall enforcement, off-host backups and production capacity remain deployment-specific validation work. The hosted Sites edition is maintained separately.

## September 19, 2026

Natural task wording such as "I need a tool to search GitHub issues" now finds matching catalog entries. Both the PostgreSQL source and separate hosted Sites edition received the correction. Added regression tests and an HTTP acceptance command covering search, filters, pagination and profile routes. Added setup, troubleshooting and testing guides, clarified the two deployment editions, and recorded the [acceptance results](reports/2026-09-19-acceptance.md).

## 0.1.0

- PostgreSQL-backed task search, deployment constraints and evidence-aware profiles.
- 30 curated genuine profiles with registry identity, publisher sources, dated claims and explicit unknowns.
- Controlled registry synchronization, schema validation/normalization/quarantine and transactional resume checkpoints.
- Approved remote MCP initialization/listing with historical outcomes, schema fingerprints and freshness handling.
- Read-only Streamable HTTP catalog MCP with three tools and shared web search logic.
- Reviewed VS Code/Claude Code setup templates, copy controls and explicit missing-information states.
- Tests, fixed search evaluation, local latency report, Docker deployment configuration, backups and recovery documentation.

Public website deployment is separate from this source release. No source-code license was selected.

The release includes fixes for three findings from the initial Codex Security review: excluded production environment material from container build inputs, contained malformed upstream response conversion, and bounded public evidence retrieval without raw schema payloads. Regression tests and both image builds passed. Additional guards reject unsafe source URLs and stalled MCP request bodies.
