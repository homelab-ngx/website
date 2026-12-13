---
title: Updates
description: How the image and the core extension update, what is checked first, and what happens when an update does not boot.
pagefind: false
prev: false
next: false
head:
  - tag: meta
    attrs:
      name: robots
      content: noindex, nofollow
---

The host updates in two parts. The image is the OS. It is a read-only Arch
root in one of two slots. The core extension is the daemon, dashboard, `homelab` CLI
and Caddy. It is a system extension on top of the image. Stacks update on
their own. They are not part of the image or the core extension.

## The image

The host writes an image update to the slot it does not use. It starts the
new image at the next reboot. The running slot does not change. You can boot
the previous version again.

A new image is on probation for its first boots. A boot is good when `/var`,
`/nix` and the network are up and the daemon answers. If a new image fails
that check three times, the boot loader starts the previous slot.

## The core

An update replaces the core extension. It does not reboot the host or
restart the stacks. If a new core extension does not answer at boot, the host tries
the previous core extension. It does not use the failed extension again by itself.

## Signed releases

Each release has a `SHA256SUMS` signed with the release key. The host checks
the signature and the sums before it stages an update. It does not install
an image or core extension that does not match. To check a download by hand, see
[Check a release](/docs2/install/#check-a-release).

The same tag builds the same image, bit for bit.

## From the command line

```bash
homelab update status     # the booted, installed and staged versions
homelab update download   # look for a newer release and stage it; nothing is installed
homelab update core       # move to the newest staged core, without a reboot
homelab update image      # install the newest staged image into the free slot
homelab update image --reboot 03:30
```

`homelab update image` installs the image into the free slot. The host boots
it at the next reboot, or at the time `--reboot` gives. The time can be
`now` or a time today. Settings › Updates in the dashboard does the same.
