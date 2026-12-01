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

On macOS, Ice for C++ and the language mappings built on Ice for C++ now require TLS 1.2 or later by default.

On Windows, Ice for C++ also provides `icesslopenssl`, an OpenSSL-based alternative to the default SChannel-based IceSSL
plug-in. We now build `icesslopenssl` with OpenSSL 3.5 instead of OpenSSL 1.1.1, so an application that loads it must
deploy the OpenSSL 3.5 DLLs.

## Glacier2 Changes

We made the Glacier2 address filters (`Glacier2.Filter.Address.Accept` and `Glacier2.Filter.Address.Reject`) stricter: a
rule now matches the host name in full. In earlier Ice 3.7 releases, a rule without a wildcard matched every host name
ending with the rule, and a rule ending with a numeric range matched every host name starting with the rule.

Review your address filters when you upgrade: prepend `*` to a rule that relied on a suffix match, and append `*` to a
rule that relied on a prefix match. For example, the following setting accepts `db.internal.example.com` and
`192.168.5.5`, which the rules `internal.example.com 192.168.[0-255]` matched in Ice 3.7.11:

```config
Glacier2.Filter.Address.Accept=*internal.example.com 192.168.[0-255]*
```

## Platform Changes

We added support for Ubuntu 26.04, PHP 8.5, PHP 8.6, and Python 3.15.
