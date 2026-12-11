---
title: Updates
description: How the image and the core update, what is checked first, and what happens when an update does not boot.
---

The host updates in two parts. The image is the OS: a read-only Arch root
in one of two slots. The core is the daemon, the dashboard, the `homelab`
CLI and Caddy, shipped as a system extension on top of the image. Stacks
update on their own and are not part of either.

## The image

An image update is written to the slot the host is not running from, and
the host starts it at the next reboot. The running slot is not changed, so
the version before stays one boot away.

A new image is on probation for its first boots. A boot counts as good once
`/var`, `/nix` and the network are up and the daemon answers. When a new
image fails that check three times, the boot loader starts the slot before.

## The core

A core update replaces the core extension without a reboot or a stack
restart. When a new core does not answer at boot, the core before is tried,
and the one that failed is not used again by itself.

## Signed releases

Each release has a `SHA256SUMS` signed with the release key. The host
checks the signature and the sums before it stages anything, so an image or
a core that does not match is never installed. To check a download by hand,
see [Check a release](/docs/install/#check-a-release).

The same tag builds the same image, bit for bit.

## From the command line

```bash
homelab update status     # the booted, installed and staged versions
homelab update download   # look for a newer release and stage it; nothing is installed
homelab update core       # move to the newest staged core, without a reboot
homelab update image      # install the newest staged image into the free slot
homelab update image --reboot 03:30
```

`homelab update image` installs into the free slot and the host boots it at
the next reboot, or at the time `--reboot` gives (`now`, or a time today).
Settings › Updates in the dashboard does the same.
