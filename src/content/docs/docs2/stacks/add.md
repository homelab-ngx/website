---
title: Add a stack
description: Add a stack from a marketplace or by its URL, and approve what it asks of the host.
pagefind: false
prev: false
next: false
head:
  - tag: meta
    attrs:
      name: robots
      content: noindex, nofollow
---

A stack is a git repository with a `flake.nix` and a `homelab-stack.json`
manifest. The host builds it with Nix from the commit you add. It runs the stack as
a NixOS system in a container. Each stack updates and rolls back on its own.

## From a marketplace

The Add Stack page searches the apps of every marketplace the host knows.
A marketplace is a public repository that lists stacks. The host starts with
[`homelab-ngx/marketplace`](https://github.com/homelab-ngx/marketplace).
You can add other marketplaces. A few stacks from this marketplace are in the
[catalogue](/docs2/stacks/catalogue/).

## By URL

On the Add Stack page, paste the repository as a GitHub page or a flake
reference:

```text
https://github.com/homelab-ngx/stack-immich
github:homelab-ngx/stack-immich
git+https://codeberg.org/someone/stack-x?ref=stable
github:owner/repo?dir=stacks/immich
```

The last form adds a stack from a folder in a repository with several stacks.
For a private repository, the Add Stack page shows the host's public deploy
key. Add the key to the repository.

## Grants

A stack gets nothing from the host that you did not approve. Its manifest
lists what it asks for. The Add Stack page shows each request:

- a route: a hostname that Caddy serves over HTTPS to a port in the stack;
- a port forwarded from the host;
- a storage path, such as a folder on a Pool;
- the GPU;
- running containers, with Podman, for a service that only ships an OCI
  image;
- discovery on the LAN (SSDP, WSD, GDM) and an mDNS announcement;
- an outbound connection to a named destination;
- a scope of the host's API.

## Variables

A stack can ask for stack variables: settings, secrets and paths. Set secrets on the host. The host stores them encrypted with age. It does
not store them in the stack's repository.
