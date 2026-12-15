---
title: Overview
description: What homelab-ngx is, the words these docs use, and where to start.
---

homelab-ngx is a home server OS. The host runs a read-only Arch OS Image
and a Live Extension, keeps its data on bcachefs, and runs each service you
add as a stack: its own NixOS system in a container. You run it from a
dashboard in the browser.

Version 0.x. Expect breaking changes between releases.

## Words used in these docs

- **OS Image**: the read-only Arch operating system, kernel and system
  utilities, kept in two slots and activated by rebooting.
- **Live Extension**: the systemd system extension (`homelab-core`) that
  supplies the daemon, the dashboard, the `homelab` CLI, Caddy and the
  sign-in gate. A compatible update restarts those System Services without
  rebooting the host or restarting stacks.
- **System Services**: host services managed by systemd outside stacks, such
  as the daemon, Caddy and the tunnel.
- **Stack**: a git repo with a `flake.nix` and a `homelab-stack.json`
  manifest. It runs as its own NixOS system in a systemd-nspawn container.
- **Grant**: something a stack asks of the host that you approve, such as a
  hostname, a port, a storage path or the GPU.
- **Pool** and **Cache**: bcachefs arrays. A Pool holds bulk storage, a
  Cache holds the state of stacks.
- **Marketplace**: a public repo that lists stacks. The Add Stack page
  searches it.

## Where to start

1. [Install](/docs/install/) the host.
2. [Add a stack](/docs/stacks/add/) from the [marketplace stacks](/docs/stacks/catalogue/),
   or [write your own](/docs/stacks/write-your-own/).
3. Make a [Cache or a Pool](/docs/storage/) for its data.
4. Set up [backups](/docs/backups/).

You can try the dashboard first in the [demo](https://demo.homelab-ngx.com):
a made-up server in your browser that resets on reload.
