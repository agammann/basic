# Basic

[**Find web search tools that work without a key**](https://basic-agent-tools.alx21.chatgpt.site/?q=keyless+web+search). For a narrower search, [try finding duplicate GitHub issues](https://basic-agent-tools.alx21.chatgpt.site/?q=find+duplicate+GitHub+issues&setup=remote). The suggested **Search GitHub issues** keeps the remote filter and leaves duplicate detection unconfirmed.

**Website: [Open Basic](https://basic-agent-tools.alx21.chatgpt.site)**

The hosted website runs on OpenAI Sites and is public. Anyone with the link can browse without signing in. Its anonymous read-only catalog MCP endpoint is `https://basic-agent-tools.alx21.chatgpt.site/api/mcp`; see the website's [connection instructions](https://basic-agent-tools.alx21.chatgpt.site/connect).

Basic is a task-based search engine for MCP servers and tools. It combines official MCP Registry metadata with reviewed publisher sources, explicit unknown requirements, client setup templates and dated protocol observations. This repository contains the original PostgreSQL application, three read-only MCP tools and catalog operator tooling; no paid AI API or LLM key is needed. The hosted Sites edition is a separate deployment using D1 storage and reviewed catalog snapshots.

Basic is a developer-productivity catalog, not a safety certification. Initialization and listing tools do not prove functional capability. See [How checks work](docs/CHECKS.md), [architecture](ARCHITECTURE.md), [security](SECURITY.md), and [operations](OPERATIONS.md).

## Start here

| Your goal | Guide |
| --- | --- |
| Use the hosted website | [Open Basic](https://basic-agent-tools.alx21.chatgpt.site), subject to its access settings |
| Run this repository | [Local setup and troubleshooting](docs/SETUP.md) |
| Verify a change | [Testing guide](docs/TESTING.md) |
| Maintain the catalog | [Operations](OPERATIONS.md) |
| Host the PostgreSQL application | [Deployment](DEPLOYMENT.md) |
| Understand recorded results | [Report index](reports/README.md) and [current status](PROGRESS.md) |

The redesigned Sites website and its D1 deployment are maintained in a separate Sites project. Cloning this repository gives you the original PostgreSQL application and operator tools. Pushing to this GitHub repository does not redeploy the hosted website.

## Quick start for developers

For v2.0.2, use **Node.js 24.x** or **Node.js 26.13.1 or later within 26.x**, **pnpm 11.19.0**, Git, and Docker Engine/Desktop with Compose v2. CI tests Node 24.19.0 and 26.13.1 on Linux. **Breaking installation boundary:** v2 uses PostgreSQL 18 and guarded fresh initialization. Existing PostgreSQL 17 installations must stay on their previous source and mapping until a separately reviewed migration; do not initialize a new volume as a substitute. The immutable v1.0.0 source archive retains PostgreSQL 17 and its included instructions. See [Local setup](docs/SETUP.md). Port 3400 is the website and 55432 is local PostgreSQL.

**Local database required.** Run the setup steps below before `pnpm dev`, `pnpm build` or `pnpm test`. The build reads `DATABASE_URL` from the generated `.env` during page collection. Search needs a running PostgreSQL 18 database with migrations and curated profiles. Use the separate test database described below for tests.

Start Docker with Linux containers enabled. Run each command separately and resolve errors before continuing. Use a fresh terminal without inherited database, PostgreSQL, Docker, Compose or dotenv selectors, and keep them unset for all subsequent commands. Follow the [setup guide](docs/SETUP.md) if this checkout has additional Next.js environment files or Compose overrides.

```sh
git clone https://github.com/agammann/basic.git
cd basic
npm install --global pnpm@11.19.0
pnpm install --frozen-lockfile
node scripts/setup-env.mjs
node scripts/confirm-postgres18-fresh.mjs local
pnpm db:migrate
pnpm catalog:curate
pnpm dev
```

After starting the local server, open `http://localhost:3400` in your browser. This address is only available on your own computer while the server is running. The setup script writes a private `.env` with a unique local database password and matching connection URL. It preserves an existing file; follow [local setup](docs/SETUP.md) to rotate an older installation. Use a clean terminal so another project's `DATABASE_URL` or `POSTGRES_PASSWORD` does not override the local values. Never commit `.env`.

The curated bootstrap loads **30 genuine, source-dated profiles**, not synthetic fixtures. It does not run network checks or execute discovered packages. A fresh database correctly shows “Not tested” until checks are run; archived test reports are not imported as new observations.

Open `http://localhost:3400/ready` and expect `status: "ready"` with 30 profiles after the initial bootstrap. Search for `I need a tool to search GitHub issues` and open the GitHub result. Stop the application with Ctrl+C; `docker compose stop db` stops PostgreSQL while preserving its data. See [Local setup](docs/SETUP.md) for restart and troubleshooting instructions.

## Operator commands

```sh
pnpm db:migrate
pnpm catalog:curate
pnpm catalog:sync
pnpm catalog:reconcile
pnpm catalog:check
pnpm catalog:stale
pnpm catalog:coverage
pnpm evaluate
```

`catalog:sync` follows cursors and uses an incremental checkpoint after a completed pass. `catalog:reconcile` performs a full latest-version lifecycle pass. Bad records are quarantined, not published. Review them before treating upstream coverage as complete. Import and check permissions are separate: only exact endpoints in `curation/approved-endpoints.json` are checked. Checks initialize and list schemas only, without credentials or tool execution.

Edit `curation/profiles/*.json`, preserving source dates and evidence scope, then run `catalog:curate`. Existing upstream metadata is not overwritten by bootstrap snapshots. Adding a profile does not approve its endpoint. See OPERATIONS.md for review and removal commands.

## Tests and production build

```sh
docker compose exec -T db createdb -U basic basic_test
pnpm test
pnpm typecheck
pnpm build
pnpm start
```

If `basic_test` already exists, omit `createdb`. Tests deliberately truncate that disposable database and refuse a different database name. `TEST_DATABASE_URL` can override the connection for CI but must still name `basic_test`.

Stop `pnpm dev` before the production build and leave `pnpm start` running in its own terminal. The [testing guide](docs/TESTING.md) separates application and test databases, browser prerequisites, report generation and live operator actions.

With the application running in another terminal:

```sh
pnpm exec playwright install chromium
pnpm test:browser
pnpm test:mcp
pnpm evaluate
pnpm backup:test
```

Browser tests cover desktop and mobile search, strict constraints, profiles, configuration copying, safe rendering and keyboard navigation. The MCP test uses the official SDK over real HTTP and calls all three tools. Routine tests use offline upstream fixtures; `catalog:check` and `catalog:sync` are the explicit live operations. `backup:test` uses the local `basic-db-1` container and creates/removes a disposable restoration database. Set `BASIC_DB_CONTAINER` to use a different Basic PostgreSQL container, such as one created by a named Compose project.

`fixtures` requires `ENABLE_FIXTURES=true` and `DATABASE_URL` naming `basic_test`. It loads a deliberately synthetic, unpublished record. Production refuses it.

## MCP connection

Local endpoint: `http://localhost:3400/mcp` (Streamable HTTP). Supported tools: `search_servers`, `get_server`, `get_setup_instructions`. See `/connect` for sourced VS Code and Claude Code JSON templates. These templates are syntax-checked; no claim is made that the third-party integrations were installed in those clients.

For the hosted Codex connection, `/mcp` is the authenticated endpoint used by the Basic plugin. If Basic is installed and connected, select **Basic** in the current chat to make its tools available. The anonymous `/api/mcp` endpoint remains available for direct SDK clients. See the [October 2 connected-tool check](docs/TESTING.md#october-2-2026-connected-codex-check).

## Release status and deployment

Visit [Basic on OpenAI Sites](https://basic-agent-tools.alx21.chatgpt.site) for the public hosted website. Browsing and `/api/mcp` require no sign-in. The Sites edition uses a reviewed catalog snapshot; it does not continuously run this repository's registry synchronization or publisher checks.

For this repository's PostgreSQL application, see [PROGRESS.md](PROGRESS.md) and [reports](reports/) for validation and catalog coverage. To host this application yourself, follow [DEPLOYMENT.md](DEPLOYMENT.md) for the included Docker Compose stack with Node, PostgreSQL, Caddy HTTPS, a scheduled worker and backups.

Basic's original source and documentation are available under the [MIT license](LICENSE). Third-party packages, catalog metadata and referenced publisher material retain their respective terms. Basic does not grant rights to third-party services or their content.

The [source delivery guide](docs/v1.md) covers the v2 source ZIP, checksum verification, guarded fresh installation, the supported search/MCP workflow and recovery limits. Its established documentation path is retained. The separate hosted Sites edition follows its own deployment process.

`pnpm start` serves the standalone production build on loopback port 3400. Set BASIC_HOST and PORT explicitly if you need a different local binding. Docker uses its own container listener and private production network. Routine GitHub Actions validation uses stored source snapshots and PostgreSQL fixtures, with no live publisher checks.
