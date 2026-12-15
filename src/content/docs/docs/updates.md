---
title: Updates
description: How the OS Image and the Live Extension update, how their versions work, what is checked first, and what happens when an update fails.
---

A **Release** (such as `v0.7.17`) is a published distribution that can
include an **OS Image**, a **Live Extension**, or both. A release can reuse
an earlier OS Image.

The host updates those two components separately and tracks their active
versions independently:

- The **OS Image** is the read-only Arch operating system, kernel and system
  utilities, kept in one of two slots.
- The **Live Extension** (`homelab-core`) is a systemd system extension on
  top of the OS Image that supplies the daemon, the dashboard, the `homelab`
  CLI, Caddy and the sign-in gate.

Your active **OS Image Version** and **Live Extension Version** do not have
to match. Stacks update on their own and are not part of either.

## OS Image

An OS Image update is written to the inactive slot and takes effect at the
next **reboot**. The running slot is unchanged, so the previous OS Image
stays one reboot away as a fallback.

A new OS Image is on probation for its first boots. A boot counts as good
once `/var`, `/nix` and the network are up and the daemon answers. When a
new OS Image fails that check three times, the boot loader falls back to the
previous slot.

## Live Extension

A compatible Live Extension update applies while the host and its stacks
stay up. Applying it **restarts** the affected System Services
(`homelab-daemon` and Caddy), so the dashboard can briefly disconnect,
without **rebooting** the host or restarting stacks.

When a Live Extension update requires a newer OS Image, it waits for that OS
Image update and activates when the host reboots. If a new Live Extension
fails its health check or fails to answer, the host can restore the previous
version, and the failed version is not used again automatically.

## Signed releases

Each release has a `SHA256SUMS` signed with the release key. The host
checks the signature and the sums before staging anything, so an OS Image or
a Live Extension that does not match is never installed. To check a download
by hand, see [Check a release](/docs/install/#check-a-release).

The same tag builds the same OS Image, bit for bit.

## From the command line

```bash
homelab update status     # show active and staged OS Image and Live Extension versions
homelab update download   # check for a newer release and stage it without installing
homelab update core       # apply the newest staged Live Extension without rebooting
homelab update image      # install the newest staged OS Image into the inactive slot
homelab update image --reboot 03:30
```

`homelab update image` installs into the inactive slot and the host boots it
at the next reboot, or at the time `--reboot` gives (`now`, or a time
today). Settings › Updates in the dashboard does the same.
