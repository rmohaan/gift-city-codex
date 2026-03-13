# Multi-Repo Agentic Development Strategy with Claude

## The Problem

You have **5 microservice repos** (1 frontend + 4 backend) and need:

1. **Full context** — Claude must understand the entire system during development
2. **Deployment independence** — Each service must remain independently deployable
3. **Repo individuality** — Each repo retains its own Git history, CI/CD, and ownership

---

## Three Approaches Compared

| Criteria | Approach 1: Monorepo | Approach 2: Meta-Repo (Git Submodules) | Approach 3: Multi-Repo + Context Files |
|---|---|---|---|
| Claude gets full context | ✅ Automatic | ✅ Automatic | ⚠️ Partial (via instructions) |
| Independent deployability | ⚠️ Needs CI config | ✅ Native | ✅ Native |
| Independent Git history | ❌ Shared | ✅ Each repo is standalone | ✅ Each repo is standalone |
| Team familiarity | 🟡 Learning curve | 🟡 Submodule gotchas | ✅ No workflow change |
| Cross-service refactoring | ✅ Atomic commits | ⚠️ Coordinated PRs | ❌ Manual coordination |
| Setup complexity | Low | Medium | Low per repo / Medium overall |

---

## Approach 1: Monorepo (⭐ Recommended)

> [!TIP]
> This is the **strongest approach for agentic development**. Claude sees everything in one workspace, enabling cross-service reasoning, shared type safety, and atomic changes.

### Folder Structure

```
my-platform/                          # Single Git repo
├── CLAUDE.md                          # 🔑 Root-level Claude context
├── .claude/
│   └── settings.json                  # Claude tool permissions
│
├── services/
│   ├── frontend/                      # React/Next.js app
│   │   ├── CLAUDE.md                  # Service-specific instructions
│   │   ├── package.json
│   │   ├── src/
│   │   ├── Dockerfile
│   │   └── .gitlab-ci.yml            # Independent CI/CD per service
│   │
│   ├── user-service/                  # Backend service 1
│   │   ├── CLAUDE.md
│   │   ├── package.json (or pom.xml, go.mod, etc.)
│   │   ├── src/
│   │   ├── Dockerfile
│   │   └── .gitlab-ci.yml
│   │
│   ├── payment-service/               # Backend service 2
│   │   ├── CLAUDE.md
│   │   ├── src/
│   │   ├── Dockerfile
│   │   └── .gitlab-ci.yml
│   │
│   ├── notification-service/          # Backend service 3
│   │   ├── CLAUDE.md
│   │   ├── src/
│   │   ├── Dockerfile
│   │   └── .gitlab-ci.yml
│   │
│   └── analytics-service/            # Backend service 4
│       ├── CLAUDE.md
│       ├── src/
│       ├── Dockerfile
│       └── .gitlab-ci.yml
│
├── shared/                            # Shared types, contracts, utils
│   ├── api-contracts/                 # OpenAPI specs or shared types
│   ├── proto/                         # Protobuf definitions (if gRPC)
│   └── utils/                        # Common libraries
│
├── infra/                             # Terraform / K8s manifests
│   ├── terraform/
│   └── k8s/
│
├── docs/                              # Architecture docs, ADRs
│   ├── architecture.md
│   ├── api-contracts.md
│   └── adr/
│
└── docker-compose.yml                 # Local dev environment
```

### Key File: Root `CLAUDE.md`

```markdown
# Platform Context

## Architecture
This is a microservices platform with 5 services under `services/`.
Each service is independently deployable via its own Dockerfile and CI pipeline.

## Services
- **frontend/** — Next.js app, serves the investor portal UI
- **user-service/** — Handles auth, registration, KYC
- **payment-service/** — Processes transactions, integrates with payment gateways
- **notification-service/** — Email/SMS/push notifications
- **analytics-service/** — Event ingestion, dashboards, reporting

## Shared Contracts
API contracts live in `shared/api-contracts/`. When modifying an API,
update the contract FIRST, then update both the provider and consumer.

## Development Rules
- Always run `docker-compose up` to test cross-service interactions locally
- Never modify another service's database directly; use API calls
- Each service has its own CLAUDE.md with service-specific conventions
- Run tests via `cd services/<name> && npm test` (or equivalent)

## Cross-Cutting Concerns
- Auth tokens are JWT, validated by each service independently
- All services log in structured JSON format
- Distributed tracing uses OpenTelemetry with trace-id propagation
```

### How Independent Deployment Works

Each service has its **own CI/CD config** that triggers only on changes to its directory:

```yaml
# services/user-service/.gitlab-ci.yml
rules:
  - changes:
      - services/user-service/**/*
      - shared/**/*                    # Also rebuild if shared contracts change
```

> [!IMPORTANT]
> **Monorepo ≠ monolith.** The deployment is still per-service. Tools like GitLab CI `changes:` rules, GitHub Actions path filters, or Nx/Turborepo ensure only affected services are built and deployed.

### Migration Path from Multi-Repo

```bash
# Step-by-step migration (preserves Git history)
mkdir my-platform && cd my-platform && git init

# For each existing repo:
git remote add user-service <url-of-user-service-repo>
git fetch user-service
git merge user-service/main --allow-unrelated-histories \
  --strategy-option theirs -m "Import user-service"
mkdir -p services/user-service
# Then move files into services/user-service/
# Move regular (non-hidden) files/dirs, skipping "services"
for item in *; do
  [ "$item" = "services" ] && continue
  git mv "$item" services/user-service/
done

# Move hidden files/dirs, skipping .git
for item in .*; do
  [ "$item" = "." ] || [ "$item" = ".." ] || [ "$item" = ".git" ] && continue
  git mv "$item" services/user-service/
done

git commit -m "Move user-service files into services/user-service/"

# Repeat for each service...
```

```bash
In-case you don't want to retain the current git log history, go with the below approach,

mkdir my-platform && cd my-platform && git init
# Make an initial empty commit (required for read-tree to work)
git commit --allow-empty -m "Initial monorepo commit"

# === Service 1: rta-client-service ===
git remote add rta-client-service <url>
git fetch rta-client-service
git read-tree --prefix=services/rta-client-service/ -u rta-client-service/main
git commit -m "Import rta-client-service"
git remote remove rta-client-service

# === Service 2: frontend ===
git remote add frontend <url>
git fetch frontend
git read-tree --prefix=services/frontend/ -u frontend/main
git commit -m "Import frontend"
git remote remove frontend

# Repeat for each service...
```


---

## Approach 2: Meta-Repo with Git Submodules

> [!NOTE]
> Best if your organization **mandates separate Git repos** per service (e.g., for access control or compliance reasons).

### Folder Structure

```
platform-workspace/                    # Meta-repo (lightweight)
├── CLAUDE.md                          # 🔑 Root context file
├── .gitmodules                        # Submodule config
├── docker-compose.yml
│
├── services/
│   ├── frontend/                      # 👈 Git submodule → frontend-repo
│   ├── user-service/                  # 👈 Git submodule → user-service-repo
│   ├── payment-service/               # 👈 Git submodule → payment-service-repo
│   ├── notification-service/          # 👈 Git submodule → notification-service-repo
│   └── analytics-service/            # 👈 Git submodule → analytics-service-repo
│
├── shared/                            # Can also be a submodule
│   └── api-contracts/
│
└── docs/
    └── architecture.md
```

### Setup

```bash
mkdir platform-workspace && cd platform-workspace && git init

# Add each service as a submodule
git submodule add <frontend-repo-url> services/frontend
git submodule add <user-service-url> services/user-service
git submodule add <payment-service-url> services/payment-service
git submodule add <notification-service-url> services/notification-service
git submodule add <analytics-service-url> services/analytics-service

# Clone with all submodules
git clone --recurse-submodules <platform-workspace-url>

# Update all submodules to latest
git submodule update --remote --merge
```

### Trade-offs

> [!WARNING]
> Git submodules have well-known friction:
> - Developers must remember `--recurse-submodules` when cloning/pulling
> - Committing across submodules requires coordinated PRs
> - Submodule pointers can become stale, causing "detached HEAD" states

**Claude still gets full context** because when you open `platform-workspace/` as your project root, all submodule code is on disk and visible.

---

## Approach 3: Multi-Repo with Context Files Only

> [!NOTE]
> Lowest migration overhead. Each repo stays fully independent.

### How It Works

Each repo has a `CLAUDE.md` that describes the **entire system** so Claude understands the broader architecture regardless of which repo is open.

```
# In every individual repo's CLAUDE.md:

## System Context

This service is part of a 5-service microservices platform:

| Service | Repo | Port | Tech |
|---|---|---|---|
| Frontend | gitlab.com/org/frontend | 3000 | Next.js |
| User Service | gitlab.com/org/user-service | 4001 | Node/Express |
| Payment Service | gitlab.com/org/payment-service | 4002 | Node/Express |
| Notification Service | gitlab.com/org/notification-service | 4003 | Python/FastAPI |
| Analytics Service | gitlab.com/org/analytics-service | 4004 | Go |

## API Contracts
<paste or link to shared API specs>

## This Service
<service-specific instructions, coding conventions, test commands>
```

### Limitation

> [!CAUTION]
> Claude can only see **one repo at a time** in this approach. It cannot:
> - Make atomic cross-service changes
> - Verify type compatibility across services
> - Refactor shared patterns across services in a single session
>
> You can mitigate this by pasting API contracts and relevant code snippets into `CLAUDE.md`, but this is manual and brittle.

---

## Final Recommendation

```mermaid
flowchart TD
    A["Do all services share<br/>same access controls?"]
    A -->|Yes| B["Monorepo<br/>(Approach 1) ⭐"]
    A -->|No| C["Are teams willing to<br/>deal with submodule friction?"]
    C -->|Yes| D["Meta-Repo with Submodules<br/>(Approach 2)"]
    C -->|No| E["Multi-Repo + Context Files<br/>(Approach 3)"]
```

### For your specific case (5 services, agentic development with Claude):

**Go with Approach 1 (Monorepo)** if you can, because:

1. **Claude's context window covers everything** — no manual sync of context files
2. **Cross-service changes are atomic** — one PR to update an API contract + all consumers
3. **Shared types/contracts are first-class** — the `shared/` directory prevents contract drift
4. **Independent deployability is fully preserved** via CI path filters
5. **`CLAUDE.md` hierarchy works naturally** — root context + per-service overrides

**Fall back to Approach 2 (Submodules)** if org policy requires separate repos — you still get full context when developing locally.

**Use Approach 3 only** if you cannot change repo structure at all and need a zero-migration-cost solution.

---

## Bonus: Claude Configuration Best Practices

### `CLAUDE.md` Hierarchy (Works in Approaches 1 & 2)

```
project-root/
├── CLAUDE.md                    # System-wide architecture & rules
├── services/
│   ├── frontend/
│   │   └── CLAUDE.md            # "Use React Query for data fetching"
│   ├── user-service/
│   │   └── CLAUDE.md            # "Use Prisma ORM, run `npm test`"
│   └── payment-service/
│       └── CLAUDE.md            # "Never log card numbers"
```

Claude reads the **root CLAUDE.md first**, then the **child CLAUDE.md** for whichever service you're working in. This gives you layered context.

### `.claude/settings.json` (Project-Level Permissions)

```json
{
  "permissions": {
    "allow": [
      "Bash(npm run test:*)",
      "Bash(docker-compose up)",
      "Bash(cd services/* && npm run lint)"
    ],
    "deny": [
      "Bash(rm -rf *)",
      "Bash(docker-compose down --volumes)"
    ]
  }
}
```

### Key `CLAUDE.md` Content to Include

| Section | Purpose |
|---|---|
| Architecture overview | How services communicate |
| API contracts | Request/response schemas between services |
| Coding conventions | Per-service standards (language, framework, patterns) |
| Test commands | Exact commands to run tests per service |
| Environment setup | How to run the full stack locally |
| Do's and Don'ts | Guard rails (e.g., "never call DB directly across services") |
