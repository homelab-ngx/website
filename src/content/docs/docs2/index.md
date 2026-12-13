---
title: Overview
description: What homelab-ngx is, the words these docs use, and where to start.
pagefind: false
prev: false
next: false
head:
  - tag: meta
    attrs:
      name: robots
      content: noindex, nofollow
---

homelab-ngx is a home server OS. The host runs a read-only Arch image. It
keeps its data on bcachefs. Each service you add runs in a stack. Each stack
is a NixOS system in a container. You use a dashboard in the browser to
control the host.

Version 0.x. Releases can have breaking changes.

## Words used in these docs

- **Host**: the machine and the image it runs.
- **Core extension**: the daemon, dashboard, `homelab` CLI and Caddy. They update
  together without a reboot or stack restart.
- **Stack**: a git repository with a `flake.nix` and a `homelab-stack.json`
  manifest. It runs as a NixOS system in a systemd-nspawn container.
- **Grant**: a request from a stack that you approve. A grant can be a
  hostname, port, storage path or the GPU.
- **Pool** and **Cache**: bcachefs arrays. A Pool holds bulk storage. A
  Cache holds the state of stacks.
- **Marketplace**: a public repository that lists stacks. The Add Stack
  page searches it.

## Where to start

1. [Install](/docs2/install/) the host.
2. [Add a stack](/docs2/stacks/add/) from the [catalogue](/docs2/stacks/catalogue/),
   or [write your own](/docs2/stacks/write-your-own/).
3. Make a [Cache or a Pool](/docs2/storage/) for its data.
4. Set up [backups](/docs2/backups/).

You can try the dashboard first in the [demo](https://demo.homelab-ngx.com).
It shows a made-up server in your browser. The demo resets when you reload it.
