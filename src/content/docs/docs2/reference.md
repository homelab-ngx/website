---
title: Reference
description: The stack manifest and marketplace formats, and their JSON Schemas.
pagefind: false
prev: false
next: false
head:
  - tag: meta
    attrs:
      name: robots
      content: noindex, nofollow
---

## Stack manifest

Each stack has a `homelab-stack.json`. It declares the services, grants,
variables, backup folders and health check. The format and its
compatibility promise are in
[`docs/manifest.md`](https://github.com/homelab-ngx/homelab-ngx/blob/main/docs/manifest.md)
in the product repository.

JSON Schema: [`https://homelab-ngx.com/schema/stack-1.json`](https://homelab-ngx.com/schema/stack-1.json).
Point a manifest's `$schema` at it. An editor checks the file as you
type.

## Marketplace

A marketplace is a public git repository. Its `marketplace.json` lists
stacks. The format is in
[`docs/marketplace.md`](https://github.com/homelab-ngx/homelab-ngx/blob/main/docs/marketplace.md).

JSON Schema: [`https://homelab-ngx.com/schema/marketplace-2.json`](https://homelab-ngx.com/schema/marketplace-2.json).
Version 1 is still published, at
[`marketplace-1.json`](https://homelab-ngx.com/schema/marketplace-1.json).
