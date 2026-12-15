---
title: Add a stack
description: Add a stack from a marketplace or by its URL, and approve what it asks of the host.
---

A Stack is a git repo with a `flake.nix` and a `homelab-stack.json`
manifest. The host builds the Stack with Nix from the commit that you add.
It runs the Stack as its own NixOS system in a container. Each Stack updates
and rolls back on its own.

## From a marketplace

The Add Stack page searches the apps of every Marketplace that the host
knows. A Marketplace is a public repo that lists stacks. The host starts
with [`homelab-ngx/marketplace`](https://github.com/homelab-ngx/marketplace),
and you can add others. A few stacks from this Marketplace are in the
[marketplace stacks](/docs/stacks/catalogue/).

## By URL

On the Add Stack page, paste the repo as a GitHub URL or as a stack source:

```text
https://github.com/homelab-ngx/stack-immich
github:homelab-ngx/stack-immich
git+https://codeberg.org/someone/stack-x?ref=stable
github:owner/repo?dir=stacks/immich
```

The last form adds a stack from a directory in a repo that holds several
stacks. For a private repo, the Add Stack page shows the host's public
deploy key. Add the key to the repo.

## Grants

A Stack gets nothing from the host that you did not approve. Its manifest
lists what it asks for, and the Add Stack page shows each request:

- a route: a hostname that Caddy serves over HTTPS to a port in the stack;
- a port forwarded from the host;
- a storage path, such as a directory on a Pool;
- the GPU;
- running containers, with Podman, for a service that only ships an OCI
  image;
- discovery on the LAN (SSDP, WSD, GDM) and an mDNS announcement;
- an outbound connection to a named destination;
- a scope of the host's API.

## Variables

A Stack can ask for variables: settings, secrets and paths. You set secrets
on the host. The host stores secrets encrypted with age. It never stores
secrets in the stack's repo.
