---
title: Install
description: What the host needs, how to install homelab-ngx from a USB stick, and how to check a release's signature.
pagefind: false
prev: false
next: false
head:
  - tag: meta
    attrs:
      name: robots
      content: noindex, nofollow
---

## Requirements

- x86_64 with UEFI. Secure Boot off: the kernel is not signed.
- A 64 GB disk or larger, blank or with that much free space.
- 4 GB of RAM; 6 GB if the host builds its own updates.
- A wired network with DHCP for the install. No Wi-Fi.
- Intel or AMD graphics. No Nvidia.

The image has drivers for NVMe, SATA, USB and eMMC disks. It also has
drivers for common RAID and SAS controllers. The image check boots virtio,
USB, VMware SCSI and MegaRAID disks in a VM. The other drivers are untested.

## Install

1. Download the [installer](https://dl.homelab-ngx.com/installer).
2. Write it to a USB stick of 8 GB or more. This erases the stick.
3. Boot the host from the stick. On another device, open the address that
   the console shows.
4. Pick a disk. Set the host name, time zone, SSH keys and network. Install.
5. Restart. Open `<hostname>.local`. Set the dashboard's password.

If at least 64 GiB remains on the disk after the system, step 4 offers to
split the disk. The split makes a system and a Cache for app data. See
[the app-data folder](/docs2/storage/#the-app-data-folder).

On Linux, step 2 with the stick at `/dev/sdX`:

```bash
sudo dd if=homelab-ngx_VERSION.img of=/dev/sdX bs=4M conv=fsync status=progress
```

The host's screen and keyboard give a root shell without a login. Root has
no password. SSH takes keys only. Without a key, you cannot use a remote
shell. Run `homelab auth reset` on the host to remove a forgotten dashboard
password.

## Check a release

`SHA256SUMS` lists the files in each release. It is signed with the release
key `74BE38EB9E1F070C2AF87E4481D74B7E90B6ADB0`. The key is in the product
repository, at
[`apps/core/internal/sysupdates/release-signing.asc`](https://github.com/homelab-ngx/homelab-ngx/blob/main/apps/core/internal/sysupdates/release-signing.asc).

```bash
v=0.7.14
curl -fLO https://dl.homelab-ngx.com/$v/homelab-ngx_$v.img
curl -fLO https://dl.homelab-ngx.com/$v/SHA256SUMS -O https://dl.homelab-ngx.com/$v/SHA256SUMS.gpg
curl -fL https://raw.githubusercontent.com/homelab-ngx/homelab-ngx/v$v/apps/core/internal/sysupdates/release-signing.asc | gpg --import
gpg --verify SHA256SUMS.gpg SHA256SUMS   # compare the fingerprint it prints
sha256sum -c --ignore-missing SHA256SUMS
```

The host runs the same check before it stages an update.
