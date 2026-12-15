---
title: Overview
description: What homelab-ngx is, the words these docs use, and where to start.
---

homelab-ngx is a home server OS. The host runs a read-only Arch OS Image and
a Live Extension, and it keeps its data on bcachefs. Each service that you
add runs as a Stack. Each Stack is its own NixOS system in a container. You
control the host from a dashboard in the browser.

This is Version 0.x software. Releases can have breaking changes, so expect
breaking changes between releases.

## Words used in these docs

- **OS Image**: the read-only Arch operating system, kernel and system
  utilities. The host keeps the OS Image in two slots. The host activates an
  OS Image by rebooting.
- **Live Extension**: the systemd system extension (`homelab-core`). It
  supplies the daemon, the dashboard, the `homelab` CLI, Caddy and the
  sign-in gate. A compatible update restarts those System Services. The
  update does not reboot the host, and it does not restart stacks.
- **System Services**: host services that systemd manages outside stacks.
  Examples are the daemon, Caddy and the tunnel.
- **Stack**: a git repo with a `flake.nix` and a `homelab-stack.json`
  manifest. A Stack runs as its own NixOS system in a systemd-nspawn
  container.
- **Grant**: something that a Stack asks of the host and that you approve.
  Examples are a hostname, a port, a storage path and the GPU.
- **Pool** and **Cache**: bcachefs arrays. A Pool holds bulk storage. A
  Cache holds the state of stacks.
- **Marketplace**: a public repo that lists stacks. The Add Stack page
  searches the Marketplace.

## Where to start

1. [Install](/docs/install/) the host.
2. [Add a stack](/docs/stacks/add/) from the [marketplace stacks](/docs/stacks/catalogue/),
   or [write your own](/docs/stacks/write-your-own/).
3. Make a [Cache or a Pool](/docs/storage/) for its data.
4. Set up [backups](/docs/backups/).

You can try the dashboard first in the [demo](https://demo.homelab-ngx.com):
a made-up server in your browser that resets on reload.
