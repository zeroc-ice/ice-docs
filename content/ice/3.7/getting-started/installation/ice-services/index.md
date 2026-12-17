---
title: Installing the Ice Services
sidebarLabel: Ice Services
description: Install IceGrid, IceStorm, and the other Ice 3.7 services and their administration tools.
type: how-to
---

The Ice services, such as IceGrid and IceStorm, and their administration tools are C++ programs. You install them on the
computers that run them, whatever language your applications use.

## Linux

After you [add the ZeroC repository](../../installation#linux-package-repositories) for your distribution, install the
packages of the services you need:

| Service   | APT package                           | DNF package               |
| --------- | ------------------------------------- | ------------------------- |
| Glacier2  | `zeroc-glacier2`                      | `glacier2`                |
| IceBox    | `zeroc-icebox`                        | `icebox`                  |
| IceBridge | `zeroc-icebridge`                     | `icebridge`               |
| IceGrid   | `zeroc-icegrid`                       | `icegrid`                 |
| IcePatch2 | `zeroc-icepatch2`                     | `icepatch2`               |
| IceStorm  | `libzeroc-icestorm3.7` `zeroc-icebox` | `libicestorm3.7` `icebox` |

IceStorm runs as an IceBox service, so you install it with IceBox. For example, on Ubuntu or Debian:

```shell
sudo apt-get install libzeroc-icestorm3.7 zeroc-icebox
```

### Administration Tools

| Tool              | APT package        | DNF package  |
| ----------------- | ------------------ | ------------ |
| `iceboxadmin`     | `zeroc-ice-utils`  | `ice-utils`  |
| `icegridadmin`    | `zeroc-ice-utils`  | `ice-utils`  |
| `icegriddb`       | `zeroc-ice-utils`  | `ice-utils`  |
| `icepatch2calc`   | `zeroc-ice-utils`  | `ice-utils`  |
| `icepatch2client` | `zeroc-ice-utils`  | `ice-utils`  |
| `icestormadmin`   | `zeroc-ice-utils`  | `ice-utils`  |
| `icestormdb`      | `zeroc-ice-utils`  | `ice-utils`  |
| IceGrid GUI       | `zeroc-icegridgui` | `icegridgui` |

The IceGrid GUI package requires a Java runtime.

## macOS

The `ice@3.7` formula of the ZeroC Homebrew tap installs every Ice service and administration tool, along with Ice for
C++ and Ice for Objective-C:

```shell
brew install zeroc-ice/tap/ice@3.7
```

To install the IceGrid GUI app, install the `icegridgui@3.7` cask:

```shell
brew install --cask zeroc-ice/tap/icegridgui@3.7
```

The IceGrid GUI app is also available as a disk image:
[IceGridGUI-3.7.12.dmg](https://download.zeroc.com/ice/3.7/IceGridGUI-3.7.12.dmg).

## Windows

The Windows installer, [Ice-3.7.12.msi](https://download.zeroc.com/ice/3.7/Ice-3.7.12.msi), installs every Ice service,
the administration tools, IceGrid GUI, and the Slice compilers. It installs the x64 programs in
`C:\Program Files\ZeroC\Ice-3.7.12`, and it does not include the Ice SDKs. IceGrid GUI requires a Java runtime.

## See Also

- [Installing Ice for Your Language](../ice-for-your-language)
- [Ice 3.7.12 Supported Platforms](../../../releases/ice-3-7-12/supported-platforms)
