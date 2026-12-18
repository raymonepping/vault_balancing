# Changelog

All notable changes to this project are documented in this file. The format
is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this
project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Fixed

- `make up` re-issues the ticker's secret-id (the `dr-token` step) before it starts the app. Started on an expired one, the ticker agent failed, tripped the 30 s AppRole lockout and wrote nothing for half a minute, so a `make verify` straight after `make up` failed the ticker and Frankfurt lag checks.
- `make test-ui`, `test-ui-headed`, `test-ui-drill`, `test-ui-drill-clicks` and `screenshots` install `e2e/` dependencies when `node_modules` is missing or older than the lockfile.

### Added

- Three sites (Amsterdam primary, Frankfurt performance secondary, Dublin DR
  secondary), each a three-node Raft cluster with its own seal Vault, built
  by `make lab` from empty volumes with scoped tokens only.
- The HAProxy front door that follows each node's health code, with a durable
  fence.
- The ticker, the drill (`make drill`, one make target per act), the drill
  journal and the report (RTO as clients saw it, RPO, the planned failback).
- `make probe`: every replication move proven on scratch clusters
  (`docs/capabilities.md`).
- The read-only situation room API and console, Playwright with axe.
- Rehearsal, doctor, show-ready, backup, clean-slate.
