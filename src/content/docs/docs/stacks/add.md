---
title: Add a stack
description: Add a stack from a marketplace or by its URL, and approve what it asks of the host.
---

A stack is a git repo with a `flake.nix` and a `homelab-stack.json`
manifest. The host builds it with Nix from the commit you add, and runs it
as its own NixOS system in a container. Each stack updates and rolls back on
its own.

## From a marketplace

The Add Stack page searches the apps of every marketplace the host knows.
A marketplace is a public repo that lists stacks. The host starts with
[`homelab-ngx/marketplace`](https://github.com/homelab-ngx/marketplace),
and you can add others. A few of its stacks are in the
[marketplace stacks](/docs/stacks/catalogue/).

## By URL

Paste the repo on the Add Stack page, as a GitHub URL or a stack source:

```text
https://github.com/homelab-ngx/stack-immich
github:homelab-ngx/stack-immich
git+https://codeberg.org/someone/stack-x?ref=stable
github:owner/repo?dir=stacks/immich
```

The last form adds a stack from a directory in a repo that holds several.
For a private repo, the Add Stack page shows the host's public deploy key
to add to the repo.

## Grants

A stack gets nothing from the host that you did not approve. Its manifest
lists what it asks for, and the Add Stack page shows each one:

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

A stack can ask for variables: settings, secrets and paths. Secrets are
set on the host and stored encrypted with age, never in the stack's repo.
