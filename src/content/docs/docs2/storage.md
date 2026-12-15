---
title: Storage
description: bcachefs Pools and Caches, the app-data folder, health checks, and moving a stack by hand.
pagefind: false
prev: false
next: false
head:
  - tag: meta
    attrs:
      name: robots
      content: noindex, nofollow
---

The host stores its data on bcachefs arrays, and each array is one
bcachefs filesystem. An array can use one or more disks or partitions.
Each array has one of two roles:

- a **Pool** holds bulk storage: media, photos, documents;
- a **Cache** holds the state of stacks, on an SSD or NVMe.

The role sets an array's defaults and also where the Storage page lists
the array. The role does not restrict how the operator uses the array,
so stack state can live on a Pool. A path variable can point into a
Cache.

The system disk holds the OS Image and `/var`. Boot, SSH, Tailscale, and
the dashboard need only the system disk, so a broken array stops only
the stacks on that array. The other functions do not stop.

## bcachefs in the OS Image

bcachefs is not in the mainline Linux kernel, so the OS Image builds it
as an out-of-tree module. The build uses the `bcachefs-dkms` package
and the one kernel in the OS Image. The OS Image also includes
`bcachefs-tools`. The OS Image build fails if the module is missing for
that kernel. A release therefore does not ship a kernel without the
module. A new bcachefs version reaches the host with the next OS Image.

## Caches and Pools

Operators make an array on the Storage page, or with
`homelab storage create --role cache` or `--role pool`. Only bcachefs
makes an array.

A member is a whole disk or a partition that is not mounted. On the
system disk, the host never offers the ESP, the root and verity slots,
or `/var`. The host erases a disk or partition that holds a filesystem
only after the operator types the array label.

A Cache keeps 1 copy of each file. A Pool keeps 2 copies on two or more
disks, and 1 copy on a single disk. Operators can change the number of
copies when they create the array. The host makes every array with lz4
compression. A Pool with SSDs and HDDs writes new data to its SSDs, the
fast disks. It then moves the data to its HDDs, the storage disks.

An HDD in a Cache and a Pool with 1 copy each receive a warning from
the host. The host does not refuse either configuration. With 1 copy, a
disk failure loses the whole array. Operators restore the array from
its backups.

### Mount paths and labels

An array mount path comes from its role and the lowest free number:
`/pool`, `/pool2` … `/pool9`, and `/cache`, `/cache2` … `/cache9`. The
mount path never changes, and the OS Image includes these 18 directories
on its read-only root. The host refuses a tenth array of a role with
`no_mount_point`. While an array is not mounted, its directory sits on
the read-only root, and nothing can write to that directory.

Each array also has a label, "Pool", "Pool 2" or "Cache" unless the
operator gives one. The label is for display only, and operators can
change it at any time (`homelab storage rename <array> <label>`). Path
variables, backups, and the file browser use the mount path.

The daemon mounts an array by its filesystem UUID, so a change to a
disk device name does not affect the mount. systemd cannot mount a
bcachefs filesystem that spans several disks, so arrays do not appear
in fstab.

A host from before roles had pools at `/var/mnt/<name>`. The update
gave each such pool the role Pool and the next mount path, in the order
the operator made the pools. The update also kept the old name as the
label for each pool. The host rewrote stored paths under
`/var/mnt/<name>/` to the new path. The host leaves `/var/mnt/<name>`
as a symlink to the new path.

### Importing a bcachefs

The Storage page finds a bcachefs that no array records, on a disk or a
partition. The page offers **Import** before **Erase** for that
filesystem. On the command line, `homelab storage status` lists the
filesystem. The command `homelab storage import <uuid> --role
cache|pool` imports it.

Operators pick the role and the label, and the filesystem keeps its
own settings: copies, compression, targets, disk labels, subvolumes,
and data. The import gives it the next mount path
for its role.

- A filesystem on several disks is imported only when all its members are
  present. A missing one is named, and nothing is mounted.
- An encrypted bcachefs is refused (`encrypted`).
- A Cache with an HDD among its members gets the HDD warning.

### Encryption

The host does not support encrypted arrays yet, because the host
cannot unlock a bcachefs from a TPM or over the network. A passphrase at boot would
stop an unattended host. Import therefore refuses an encrypted
bcachefs.

### Partitions

Operators can mount a partition with another filesystem (ext4, xfs,
btrfs, zfs) at `/var/mnt/<name>`. The Storage page Advanced section
offers that mount point. The command `homelab storage partition-mount
<device|uuid> [name]` offers the same mount. The partition shows in
the file browser, and operators use it for copying files in a terminal
and for restores from the command line.

A partition mount never holds stack data. The partition cannot be a
member of an array while it holds that other filesystem. The partition
also cannot be the app-data directory, and a path variable cannot
point into the partition. A path variable that already pointed there keeps
working, but raises `stack-path-on-partition:<stack>` until the
operator changes it.

<span id="the-app-data-folder"></span>

## The app-data directory

A stack state occupies its whole directory: `root/`, `variables.age`,
and `net/`. The `root/` directory holds the container tree, its
`/var/lib`, and its journal. New stacks keep their state in the
app-data directory. Each stack has one bcachefs subvolume:

```
/cache/appdata/            a plain folder
/cache/appdata/<stack>/    a subvolume: root/, variables.age, net/
```

The installer sets the app-data directory by default. The plan step
offers **Split the System Disk** if at least 64 GiB of the system disk
remains after a 128 GiB `/var`. The installer selects this option
first. The installer makes the rest of the disk a partition. At its
first start, the daemon formats the partition as a Cache labeled
"Cache". The daemon mounts the Cache at `/cache`. The daemon sets the
directory to `/cache/appdata` before any stack starts. **Keep
Everything on the System** gives `/var` the whole disk, as before. If
the first-start step fails, app data stays on `/var`. The error
`appdata-on-system` names that failure.

On a host without the split, operators set the directory on the
Storage page with **Set Up**. Operators can also use
`homelab storage appdata set <array> [directory]`. The directory
defaults to `appdata`. Set Up suggests a Cache first. If no Cache
exists, Set Up suggests a Pool.

The app-data directory applies only to stacks that operators add after
they set it. A stack that operators add before that point keeps its
state in `/var/lib/homelab/appdata/stacks/<stack>`. That state stays
there until the operator moves it by hand (see [Moving a
stack](#moving-a-stack)). While any stack state remains there, the
host raises the informational problem `appdata-on-system`. The Storage
page also counts those stacks.

### How the daemon finds a stack's state

The daemon does not record where a stack's state is. Each time it
needs the state, it looks in two places. It takes the first that
exists:

1. `/<app-data directory>/<stack>`, such as `/cache/appdata/immich`;
2. `/var/lib/homelab/appdata/stacks/<stack>`.

Only the stack's exact name matches. The daemon does not use a copy that
operators rename to `<stack>.old`. The command
`homelab stacks show <stack>` prints the path the daemon found.

The host makes state only when the operator adds a stack. If the
daemon cannot find the state, the stack does not start, and the daemon
raises `stack-state-missing:<stack>` for that stack. The host does not
give the stack a new, empty directory.

### When the array is missing or read-only

A stack waits if its state is on an array that did not mount at boot.
The stack shows **Waiting for `<array>`** while it waits. When the
array mounts later, waiting stacks with Autostart enabled start.
Stacks on `/var` and on other arrays start as usual.

When an array becomes read-only after an error, the daemon stops the
stacks with state on that array. The daemon raises
`storage-readonly:<array>` for the array. The daemon does not remount
the array. Operators fix the filesystem first, then start the stacks
again.

While the daemon cannot read a stack state, a call that needs
`variables.age` or `root/` answers `storage_unavailable`.

The daemon also checks the health of every array, by default
every 6 hours. The daemon also checks at once when a
mount changes. The daemon can raise `storage-missing`,
`storage-readonly`, `storage-degraded`, `storage-errors`,
`storage-io`, and `storage-full`. Each problem also sends a
notification to the operator, and `storage-full` warns at 90 % and
reports an error at 97 %. Settings › Storage sets how often the daemon checks,
from 1 to 24 hours. Settings › Storage also sets how long an error or
I/O warning stays after its counter last rose. The default retention
is 1 day. A check reads the superblock of every array, and a check can wake
a sleeping disk.

### Where app data can live

| App data on | Snapshot before backup | If the disk fails | Speed |
|---|---|---|---|
| A Cache | Yes | Its stacks stop. You restore them from a backup. | SSD |
| A Pool | Yes | Its stacks stop with its bulk data. A degraded Pool, or one in fsck, stops every stack on it. | HDD, or the fast disks while the data fits |
| A Cache, or a Pool, on 1 disk with 1 copy | Yes | No second copy. The backup is what you restore from. | |
| The system disk (`/var`) | No. Dumps run, then the files are read live. A SQLite file without a dump can be copied mid-write. | `/var` is the system disk, so nothing extra can break. | System disk |

Backups are in [Backups](/docs2/backups/).

## Moving a stack

The product does not move a stack state. Operators move the state by
hand over SSH as root. The daemon then finds the state at its new
place. These steps move `immich` from `/var` to the app-data directory
`/cache/appdata`:

1. Stop the stack: `homelab stacks stop immich`.
2. Make its subvolume: `bcachefs subvolume create /cache/appdata/immich`.
3. Copy its state, keeping owners, modes, hard links, ACLs and xattrs:

   ```bash
   rsync -aHAX --numeric-ids /var/lib/homelab/appdata/stacks/immich/ /cache/appdata/immich/
   ```

4. Rename the old copy, so it cannot be used by mistake if the new one
   is lost: `mv /var/lib/homelab/appdata/stacks/immich
   /var/lib/homelab/appdata/stacks/immich.old`.
5. Start the stack with `homelab stacks start immich` and check it.
   `homelab stacks show immich` prints the new path.
6. Keep `immich.old` until the stack has run well and a backup has read
   it. Then delete it.

To undo the move, stop the stack first. Rename `/cache/appdata/immich`
to `immich.new`. Rename `immich.old` back to `immich`. Start the stack
again.

Operators make the target with `bcachefs subvolume create`, not
`mkdir`. A stack in a plain directory still runs. Its backup snapshots
the whole subvolume that holds the directory.

### Changing the app-data directory

The daemon looks only in the current app-data directory for stack
state. Operators must therefore change the directory for every stack
before a move to another array. While any stack has state in the
current directory, the host refuses the change. The host raises
`appdata_in_use` and names those stacks. To change from
`/cache/appdata` to `/cache2/appdata`, operators follow these steps:

1. Stop every stack in `/cache/appdata`.
2. Make each stack's subvolume in `/cache2/appdata`. Copy its state with
   the rsync line above.
3. Rename the old directory: `mv /cache/appdata /cache/appdata.old`. The
   stacks now raise `stack-state-missing` until the next step.
4. Change the setting: `homelab storage appdata set /cache2`.
5. Start the stacks. Check them.
6. Keep `/cache/appdata.old` until a backup has read the new copies.

To undo the change before deleting anything, stop the stacks first.
Rename `/cache2/appdata` to `appdata.new`. Rename
`/cache/appdata.old` back to the old name. Set the directory to
`/cache` again. Start the stacks again.
