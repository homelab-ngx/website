---
title: Backups
description: What a backup run reads, the recovery kit, and restoring stacks onto a new or a running server.
---

A backup copies stacks and directories to its destinations on a
schedule. A restic destination keeps encrypted snapshots, and
operators can browse and restore those snapshots in the dashboard. An
S3 destination is a plain mirror of the data directories, and operators
cannot restore an S3 destination from the dashboard. A stack manifest
recommends directories for the copy, and the manifest can also name a
prepare unit that dumps the stack databases first.

## What a run reads

1. The prepare units of the stacks in the backup run. This makes fresh
   dumps.
2. The daemon snapshots, read-only, each subvolume that holds a directory on
   a Cache or a Pool, and each subvolume nested under one.
3. The copy reads the snapshots. restic stores each stack as one snapshot
   with the same paths on every server: `/homelab/stack.json` (the stack's
   source, commit, variables and directory map) and `/stack/<directory>/`. A
   custom path keeps its own path. Directories on `/var` are read live.
4. When the run ends, in any way, the daemon deletes its snapshots.

Each snapshot is consistent on its own, as after a power cut. A
database and its write-ahead log in the same subvolume recover as they
do after a power cut. The host takes snapshots of different subvolumes
one after another, and the host does not take those snapshots at the
same instant. The host keeps no snapshot after a run, so a restore
comes from the destination. If the daemon cannot delete a snapshot, it raises
`snapshot-left:<array>`. It tries again after each run and at start.

A stack whose state is on `/var` gets no snapshot. See
[where app data can live](/docs/storage/#where-app-data-can-live).

## The recovery kit

When operators add a new restic destination, the host makes a recovery
kit. The kit is a text file, and it holds the repository, the password,
and the logins for the storage behind the destination. Operators type
a password when they add the destination, or operators leave the field
empty and the server makes a password with 32 random bytes. A typed password has
12 to 128 characters. Use letters, digits, and `- _ . + = @ % : , /`.
A shell can then read the kit with `set -a; . kit.txt`.

```
# homelab-ngx backup recovery kit: offsite
# Without this repository location, credentials and password, the backup cannot be read.
RESTIC_REPOSITORY=s3:https://s3.example.com/bucket/homelab
RESTIC_PASSWORD=...
AWS_ACCESS_KEY_ID=...
AWS_SECRET_ACCESS_KEY=...
```

Backups do not run to the destination until operators confirm that
they saved the kit. Operators keep the kit off the server, in a
password manager or on paper. To get the kit again,
operators use *Show Recovery Kit* on the destination. Operators can
also run `homelab backup dest reveal <destination> --kit`.

The kit is the only thing a new server needs to read the backup.
Without the password, nobody can read the backup, and operators cannot
reset the password. Operators can make new storage logins in the
storage provider account, but operators cannot make a new password there.

### Changing the password

Operators use *Change Password* on a restic destination. Alternatively,
operators run `homelab backup dest password <destination>`. The change
gives the repository a new password and shows the new kit. The change
runs `restic key add`, so the new password gets its own key and no
backup is rewritten during the change. The old key stays valid.
The old kit can therefore still open the repository. A stopped server
that shares the repository can also open it with the old key. Operators
pass `--password-stdin` to read the new password from stdin. Without
that option, the server makes a password.

The server refuses the change while a backup uses the destination,
and the refusal also applies during a repository check or a restore.
The server does not remove old keys from the repository. If an old
password leaked, operators remove its key by hand. The command
`restic key list` shows each key with the host and user that added it.
The command `restic key remove <id>` removes a key. A removed key no
longer opens the repository from any kit.

## Restoring on a new server

Operators use the same steps after a lost disk. Operators also use the
same steps on a new machine or when they move to other hardware.

1. Install homelab-ngx. Create the arrays (Pools or Caches) for the stacks.
2. A server with no stacks and no destinations shows *Restore from a Backup*
   on the Overview. Open it. It opens *Add Destination* with *Existing Backup*
   selected. On a server that already has stacks or destinations, use
   *Add Destination* on the Backups page. Fill in the repository, password
   and logins from the kit. Or use *Load Recovery Kit*. The form shows what
   the repository holds. For each server it shows the name, number of stacks,
   last backup and Live Extension Version.
3. Open the destination. Pick the old server. Restore its server settings
   first to bring back its backups, notification channels, host settings,
   arrays and stack SSH deploy keys. The deploy keys let stacks from private
   repositories install.
4. Pick the stacks, or all of them. For each stack, pick its latest snapshot
   or an earlier one. The host installs each stack at the backup's commit,
   with its variables. It restores the directories before the stack first starts.
   The directory list shows each directory's size and destination. You can change
   a target or skip a directory, such as a large media library still on disk.
   The host restores one stack at a time. If a stack fails, the host still
   restores the rest.

The same from the command line:

```bash
homelab backup dest add --existing --value-stdin offsite < recovery-kit.txt
homelab backup browse offsite
homelab backup restore-settings --all offsite <server-snapshot>
homelab backup restore --server <server> --all offsite
```

The command `homelab backup browse <destination> [server] [stack]`
lists the servers and their stacks. The command also lists a stack's
snapshots and gives the snapshot ids the other commands take. The
command `homelab backup restore --plan` shows the directory list
without restoring anything.

The new server gets its own id and does not take over the old id, even
if it restores the old server's settings. Its backups go to the same
repository under the new id, and the old server's snapshots stay in the
repository. See [One live server per repository](#one-live-server-per-repository).

## Restoring an installed stack

Operators open the stack snapshot on the destination and choose
*Restore*. Alternatively, operators run `homelab backup restore-stack
<destination> <snapshot>`. By default, only the data comes back. The
stack stops during the restore. The host restores its directories into
a fresh subvolume, or into a fresh directory on `/var`, and the stack
then starts again. Two options add more:

- *Restore Settings* (`--restore-settings`) also restores the variables,
  links, added directories and Outbound Access rules.
- *Restore Version* (`--restore-version`) also puts the stack back on the
  backup's commit and nixpkgs revision.

The host refuses data from a stack commit newer than the installed
commit, unless operators tick *Restore Version* for that stack. An older stack may not read that data.

The host keeps the stack state before the restore as `<name>.old`. The
stack page shows "Previous copy from <date>, <size>" with *Swap Back*
and *Delete*. Selecting *Delete* opens *Delete Previous Copy* to confirm
permanent deletion. Operators cannot restore a stack again while it has a
previous copy. Operators must swap that copy back or delete it first.
If the restore fails, the old state stays in place.

## Restoring a custom directory by hand

A custom directory is a directory outside every stack. The dashboard
lists its snapshots but does not restore them. Operators restore a
snapshot with restic over SSH as root, after they load the destination
kit into the shell and find the snapshot. Operators then restore the
snapshot to a new directory:

```bash
set -a; . ./recovery-kit.txt; set +a
restic snapshots --tag homelab-ngx,path=/srv/photos
restic restore latest --tag homelab-ngx,path=/srv/photos --target /srv/restore
```

restic puts the files under the target at their full path. Here that
path is `/srv/restore/srv/photos`. Operators check the files first.
Operators then move the files into place. If the repository holds more
than one server, operators add `--host <server-id>`. That option picks
the snapshot for the correct server. Operators get the server id from
`homelab backup browse`.

## Versions

A server restores backups that the same Live Extension Version wrote,
or that an older Live Extension Version wrote. The host refuses a
`stack.json` or server snapshot from a newer Live Extension. The host
also refuses a stack whose manifest needs a newer Live Extension. The
refusal message is "Update this server to Live Extension X.Y.Z or
later first". A new server installed from an older OS Image updates
its Live Extension first. Operators use Settings › Updates for that
update, or operators run `homelab update extension`. The `homelab update core`
command still works as an alias. The new server then
restores the backup.

## One live server per repository

Several servers can share one restic repository. The group can include
one live server and the servers that the live server replaced. Each
server's snapshots stay separate by host in the repository. The live
server's keep rules prune all those snapshots. restic keeps the last
snapshots of each period that has one. An old server's last backups
therefore stay in the repository.

Operators do not let two live servers write to one repository. The
host does not support that configuration. Nothing detects that
configuration. Their keep rules would prune each other's snapshots. Operators give each running server its own repository.
