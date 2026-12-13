---
title: Backups
description: What a backup run reads, the recovery kit, and restoring stacks onto a new or a running server.
pagefind: false
prev: false
next: false
head:
  - tag: meta
    attrs:
      name: robots
      content: noindex, nofollow
---

A backup copies stacks and folders to its destinations on a schedule. A
restic destination keeps encrypted snapshots. You can browse and restore
them in the dashboard. An S3 destination is a plain mirror of the data
folders. You cannot restore it from the dashboard. A stack's manifest
recommends folders to copy. It can name a prepare unit that dumps its
databases first.

## What a run reads

1. The prepare units of the stacks in the backup run. This makes fresh
   dumps.
2. The daemon snapshots, read-only, each subvolume that holds a folder on
   a Cache or a Pool, and each subvolume nested under one.
3. The copy reads the snapshots. restic stores each stack as one snapshot
   with the same paths on every server: `/homelab/stack.json` (the stack's
   source, commit, variables and folder map) and `/stack/<folder>/`. A
   custom path keeps its own path. Folders on `/var` are read live.
4. When the run ends, in any way, the daemon deletes its snapshots.

Each snapshot is consistent on its own, as after a power cut. A database
and its write-ahead log in the same subvolume recover as they do after a
power cut. The host takes snapshots of different subvolumes one after
another. It does not take them at the same instant. The host keeps no
snapshot after a run. A restore comes from the destination. If the daemon
cannot delete a snapshot, it raises `snapshot-left:<array>`. It tries again
after each run and at start.

A stack whose state is on `/var` gets no snapshot. See
[where app data can live](/docs2/storage/#where-app-data-can-live).

## The recovery kit

When you add a new restic destination, the host makes a recovery kit. This
text file holds the repository, password and logins for the storage behind
it. Type a password when you add the destination. Or leave the field empty
and the server makes one with 32 random bytes. A typed password has 12 to
128 characters. Use letters, digits and `- _ . + = @ % : , /`. A shell can
then read the kit with `set -a; . kit.txt`.

```
# homelab-ngx backup recovery kit: offsite
# Without this repository location, credentials and password, the backup cannot be read.
RESTIC_REPOSITORY=s3:https://s3.example.com/bucket/homelab
RESTIC_PASSWORD=...
AWS_ACCESS_KEY_ID=...
AWS_SECRET_ACCESS_KEY=...
```

Backups do not run to the destination until you confirm that you saved the
kit. Keep it off the server, in a password manager or on paper. To get it
again, use *Show Recovery Kit* on the destination. Or run `homelab backup dest reveal <destination>
--kit`.

The kit is the only thing a new server needs to read the backup. Without
the password, nobody can read the backup. You cannot reset the password.
You can make new storage logins in the storage provider's account. You
cannot make a new password there.

### Changing the password

Use *Change Password* on a restic destination, or run `homelab backup dest password
<destination>`. This gives the repository a new password and shows the new
kit. It runs `restic key add`. The new password gets its own key. No backup
is rewritten. The old key stays. The old kit can still open the repository.
A stopped server that shares the repository can also open it. To read the
new password from stdin, pass `--password-stdin`. Without it, the server
makes a password.

The server refuses the change while a backup, repository check or restore
uses the destination. It does not remove old keys. If an old password
leaked, remove its key by hand. `restic key list` shows each key with the
host and user that added it. `restic key remove <id>` removes a key. A
removed key no longer opens the repository from any kit.

## Restoring on a new server

Use the same steps after a lost disk, on a new machine, or to move to other
hardware.

1. Install homelab-ngx. Create the storage pools for the stacks.
2. A server with no stacks and no destinations shows *Restore from a Backup*
   on the Overview. Open it. It opens *Add Destination* with *Existing Backup*
   selected. On a server that already has stacks or destinations, use
   *Add Destination* on the Backups page. Fill in the repository, password
   and logins from the kit. Or use *Load Recovery Kit*. The form shows what
   the repository holds. For each server it shows the name, number of stacks,
   last backup and core version.
3. Open the destination. Pick the old server. Restore its server settings
   first to bring back its backups, notification channels, host settings,
   arrays and stack SSH deploy keys. The deploy keys let stacks from private
   repositories install.
4. Pick the stacks, or all of them. For each stack, pick its latest snapshot
   or an earlier one. The host installs each stack at the backup's commit,
   with its variables. It restores the folders before the stack first starts.
   The folder list shows each folder's size and destination. You can change
   a target or skip a folder, such as a large media library still on disk.
   The host restores one stack at a time. If a stack fails, the host still
   restores the rest.

The same from the command line:

```bash
homelab backup dest add --existing --value-stdin offsite < recovery-kit.txt
homelab backup browse offsite
homelab backup restore-settings --all offsite <server-snapshot>
homelab backup restore --server <server> --all offsite
```

`homelab backup browse <destination> [server] [stack]` lists the servers,
their stacks and a stack's snapshots, and gives the snapshot ids the other
commands take. `homelab backup restore --plan` shows the folder list without
restoring anything.

The new server gets its own id. It does not take over the old id, even if
it restores the old server's settings. Its backups go to the same repository
under the new id. The old server's snapshots stay. See [One live server
per repository](#one-live-server-per-repository).

## Restoring an installed stack

Open the stack's snapshot on the destination and choose *Restore*, or run
`homelab backup restore-stack <destination> <snapshot>`. By default only the
data comes back: the stack stops, its folders are restored into a fresh
subvolume (a fresh folder on `/var`), and it starts again. Two options add
more:

- *Restore Settings* (`--restore-settings`) also restores the variables,
  links, added folders and egress.
- *Restore Version* (`--restore-version`) also puts the stack back on the
  backup's commit and nixpkgs revision.

The host refuses data from a stack commit newer than the installed commit
unless you tick *Restore Version*. An older stack may not read that data.

The stack's state before the restore is kept as `<name>.old`. The stack page
shows "Previous copy from <date>, <size>" with *Swap Back* and *Remove*. A
stack with a previous copy can't be restored again until the copy is swapped
back or removed. If the restore fails, the old state stays in place.

## Restoring a custom path by hand

A custom path is a folder outside every stack. The dashboard lists its
snapshots but does not restore them. Restore a snapshot with restic over SSH
as root. Load the destination's kit into the shell. Find the snapshot.
Restore it to a new folder:

```bash
set -a; . ./recovery-kit.txt; set +a
restic snapshots --tag homelab-ngx,path=/srv/photos
restic restore latest --tag homelab-ngx,path=/srv/photos --target /srv/restore
```

restic puts the files under the target at their full path. Here that path is
`/srv/restore/srv/photos`. Check the files. Then move them into place. If
the repository holds more than one server, add `--host <server-id>` to pick
the server's snapshot. Get the server id from `homelab backup browse`.

## Versions

A server restores backups written by the same or an older core. A
`stack.json` or server snapshot from a newer core, or a stack whose manifest
needs a newer core, is refused with "Update this server to core X.Y.Z or
later first". A new server installed from an older image updates core first
(Settings, or `homelab update core`), then restores.

## One live server per repository

Several servers can share one restic repository: a live one and the servers
it replaced. Each server's snapshots are kept by host, and the live server's
keep rules prune all of them. restic keeps the last snapshots of each period
that has one, so an old server's last backups stay.

Do not let two live servers write to one repository. This is not supported.
Nothing detects it. Their keep rules would prune each other's snapshots. Give each running
server its own repository.
