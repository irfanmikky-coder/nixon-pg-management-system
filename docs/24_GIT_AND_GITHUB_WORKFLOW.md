# 24 – Git and GitHub Workflow

## 1. Purpose
Provides a clean branching, commit, and pull-request workflow for a six-member college engineering team.

## 2. Branching Strategy
- `main` — Stable, verified code ready for demo/viva.
- `develop` — Shared integration branch.
- Feature branches per member: `feature/auth-module`, `feature/building-models`, `feature/customer-portal`, `feature/booking-allocation`, `feature/rent-finance`, `feature/dashboard-tests`.

## 3. Commit Message Convention
- `feat: add atomic bed allocation service`
- `fix: prevent overpayment beyond remaining rent balance`
- `docs: update API documentation for rent generation`
- `test: add RBAC isolation tests for customer routes`

## 4. Pull Request Checklist
1. Pull latest `develop` and resolve merge conflicts locally.
2. Verify `npm test --prefix backend` passes with 0 failures.
3. Verify `npm run build --prefix frontend` completes cleanly.
4. Confirm no `.env` files or `node_modules/` are staged (`git status`).
5. Request review from at least one teammate before merging.
