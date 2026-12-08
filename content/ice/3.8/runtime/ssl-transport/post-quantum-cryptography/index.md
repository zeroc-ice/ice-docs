---
title: Post-Quantum Cryptography
description: Where Ice connections use hybrid post-quantum key exchange.
type: concept
---

Post-quantum cryptography protects data against an attacker with a large quantum computer. For a TLS connection, key
exchange matters first: an attacker who records encrypted traffic today could decrypt it once such a computer exists.

The hybrid key exchange group `X25519MLKEM768` combines the post-quantum ML-KEM-768 with the classical X25519, so a
connection that uses it is at least as secure as one that uses X25519 alone.

## Key Exchange

{% iflang langs="cpp,csharp,java,matlab,php,python,ruby,swift" %}

The SSL transport leaves the choice of key exchange groups to the platform's TLS engine. An Ice connection uses
`X25519MLKEM768` when the TLS engines of both peers offer it, and a classical group otherwise.

{% /iflang %}

{% iflang langs="cpp,csharp,java" %}

An application that configures the TLS engine through the
[SSL transport configuration APIs](runtime/ssl-transport#configure-the-ssl-transport-programmatically) controls the key
exchange groups itself.

{% /iflang %}

{% iflang langs="cpp,csharp,matlab,php,python,ruby,swift" %}

### C++, C#, and the Language Mappings That Reuse the C++ SSL Transport

The language mappings that reuse the C++ SSL transport are Python, PHP, Ruby, MATLAB, and Swift.

| Platform                                             | Post-quantum key exchange                                                                     |
| ---------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| Windows 11 24H2 and later, Windows Server 2025       | Once the hybrid groups are enabled in the system TLS settings, with current Windows updates   |
| Windows 11 before 24H2, Windows Server 2022          | Not supported                                                                                 |
| Debian 13, Ubuntu 26.04, Red Hat Enterprise Linux 10 | By default                                                                                    |
| Amazon Linux 2023, Red Hat Enterprise Linux 9        | Once the `PQ` crypto policy module is enabled, with `update-crypto-policies --set DEFAULT:PQ` |
| Debian 12, Ubuntu 24.04                              | Not supported: the system OpenSSL predates ML-KEM                                             |
| macOS, iOS                                           | Not supported: Secure Transport and .NET on macOS negotiate TLS 1.2 at most                   |

{% /iflang %}

{% iflang langs="java" %}

### Java

| Runtime                                     | Post-quantum key exchange |
| ------------------------------------------- | ------------------------- |
| JDK 25 from update 25.0.5, JDK 27 and later | By default                |
| JDK 17, JDK 21                              | Not supported             |

{% /iflang %}

{% iflang langs="js" %}

### JavaScript

Ice for JavaScript secures its connections with the [WSS transport](runtime/transports), whose TLS the browser or
Node.js provides. Current releases of Node.js 22 and 24, and current versions of Chrome, Edge, Firefox, and Safari,
offer `X25519MLKEM768` by default.

{% /iflang %}

## Certificates

Certificates authenticate the peers of a connection, and the SSL transport uses the certificates you configure.
Post-quantum key exchange does not depend on the certificate.

## See Also

- [The SSL Transport](runtime/ssl-transport)
- [Microsoft: Windows, TLS 1.3 and Post-Quantum Crypto FAQ](https://techcommunity.microsoft.com/blog/post-quantum-crypto-tech-blog/windows-tls-1-3-and-post-quantum-crypto-faq/4556389)
- [Apple: Quantum-Secure Encryption in TLS](https://support.apple.com/en-us/122756)
- [JEP 527: Post-Quantum Hybrid Key Exchange for TLS 1.3](https://openjdk.org/jeps/527)
