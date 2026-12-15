---
title: Reference
description: The stack manifest and marketplace formats, and their JSON Schemas.
---

## Stack manifest

Each Stack has a `homelab-stack.json`. It declares its services, grants,
variables, backup directories and health check. The format and its
compatibility promise are in
[`docs/manifest.md`](https://github.com/homelab-ngx/homelab-ngx/blob/main/docs/manifest.md)
in the product repo.

JSON Schema: [`https://homelab-ngx.com/schema/stack-1.json`](https://homelab-ngx.com/schema/stack-1.json).
Point a manifest's `$schema` at it, and an editor checks the file as you
type.

## Marketplace

A Marketplace is a public git repo with a `marketplace.json`. The file lists
stacks. The format is in
[`docs/marketplace.md`](https://github.com/homelab-ngx/homelab-ngx/blob/main/docs/marketplace.md).

JSON Schema: [`https://homelab-ngx.com/schema/marketplace-2.json`](https://homelab-ngx.com/schema/marketplace-2.json).
Version 1 is still published, at
[`marketplace-1.json`](https://homelab-ngx.com/schema/marketplace-1.json).
