---
title: Ice 3.7.12 Release Notes
sidebarLabel: Release Notes
---

This [patch release](https://archive.zeroc.com/ice/3.7/release-notes/backward-compatibility-of-ice-versions) includes
bug fixes and small improvements to Ice 3.7.

We list below the main highlights. Please refer to the
[changelog](https://github.com/zeroc-ice/ice/blob/3.7/CHANGELOG-3.7.md) for a detailed description of all the changes
included in this release.

## Security and Robustness

We fixed a number of bugs across the Ice runtime, the language mappings, and the Ice services. These fixes make Ice more
reliable and more robust, in particular when processing invalid or malicious data received from the network.

## SSL Changes

We tightened the default SSL configuration on macOS, which now requires TLS 1.2 or later. On Windows, the OpenSSL-based
IceSSL plug-in now uses OpenSSL 3.5.

## Glacier2 Changes

We made the Glacier2 address filters stricter: a rule now matches the host name in full. Review your address filters
when you upgrade.

## PHP Changes

We added support for PHP 8.6.
