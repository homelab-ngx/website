---
title: Updates
description: How the OS Image and the Live Extension update, how their versions work, what is checked first, and what happens when an update fails.
---

A **Release**, such as `v0.7.18`, is a published distribution. A Release can
include an **OS Image**, a **Live Extension**, or both. A Release can also
reuse an earlier OS Image.

The host updates the OS Image and the Live Extension separately. It tracks
the active Version of each component independently:

- The **OS Image** is the read-only Arch operating system, kernel and system
  utilities. The host keeps the OS Image in one of two slots.
- The **Live Extension** (`homelab-core`) is a systemd system extension on
  top of the OS Image. It supplies the daemon, the dashboard, the `homelab`
  CLI, Caddy and the sign-in gate.

Your active **OS Image Version** and **Live Extension Version** do not have
to match. Stacks update on their own, and they are not part of either
component.

## OS Image

An OS Image update goes to the inactive slot. It takes effect at the next
**reboot**. The running slot does not change, so the previous OS Image stays
one reboot away as a fallback.

A new OS Image is on probation for its first boots. A boot counts as good
once `/var`, `/nix` and the network are up and the daemon answers. If a new
OS Image fails that check three times, the boot loader falls back to the
previous slot.

## Live Extension

A compatible Live Extension update applies while the host and its stacks
stay up. The update **restarts** the affected System Services
(`homelab-daemon` and Caddy), so the dashboard can briefly disconnect. The
update does not **reboot** the host, and it does not restart stacks.

When a Live Extension update requires a newer OS Image, it waits for that
OS Image update. It activates when the host reboots. If a new Live Extension
fails its health check, or if it fails to answer, the host can restore the
previous Version. The host does not use the failed Version again automatically.

## Signed releases

Each Release has a `SHA256SUMS` that the release key signs. The host checks
the signature and the sums before it stages anything. The host therefore
never installs an OS Image or a Live Extension that does not match. To
check a download by hand, see [Check a release](/docs/install/#check-a-release).

The same tag builds the same OS Image, bit for bit.

## From the command line

```bash
homelab update status     # show active and staged OS Image and Live Extension versions
homelab update download   # check for a newer release and stage it without installing
homelab update extension  # apply the newest staged Live Extension without rebooting
homelab update image      # install the newest staged OS Image into the inactive slot
homelab update image --reboot 03:30
```

`homelab update core` still works as a compatibility alias for
`homelab update extension`.

`homelab update image` installs the OS Image into the inactive slot. The
host boots it at the next reboot, or at the time that `--reboot` gives. The
time can be `now`, or it can be a time today. Settings › Updates in the
dashboard does the same.
