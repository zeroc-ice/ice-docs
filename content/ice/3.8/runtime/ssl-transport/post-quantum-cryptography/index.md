---
title: Post-Quantum Cryptography
description: Where Ice connections use hybrid post-quantum key exchange.
---

Post-quantum cryptography uses algorithms designed to resist attacks by quantum computers. For a TLS connection, key
exchange matters first: traffic recorded today could be decrypted later if quantum computers become able to break
classical key exchange.

## Key Exchange

{% iflang langs="cpp,csharp,java,matlab,php,python,ruby,swift" %}

The SSL transport uses the TLS engine of the platform it runs on and sets no key exchange groups or preferences of its
own. The TLS engines of the two peers decide, from their own configuration, whether a connection uses the hybrid
post-quantum group [`X25519MLKEM768`](https://www.rfc-editor.org/rfc/rfc10024.html). The table below says, for each
supported platform, when the TLS engine offers and prefers that group.

{% /iflang %}

{% iflang langs="cpp,csharp,java" %}

Applications that use the
[SSL transport configuration APIs](runtime/ssl-transport#configure-the-ssl-transport-programmatically) can configure the
key exchange groups themselves, if the TLS engine allows it.

{% /iflang %}

{% iflang langs="cpp,matlab,php,python,ruby,swift" %}

| Platform                                             | TLS engine         | Post-quantum key exchange                                                                           |
| ---------------------------------------------------- | ------------------ | --------------------------------------------------------------------------------------------------- |
| Windows 11 24H2 and later, Windows Server 2025       | Schannel           | Once `X25519_MLKEM768` is enabled first in the system TLS group order, with current Windows updates |
| Windows 11 before 24H2, Windows Server 2022          | Schannel           | Not supported                                                                                       |
| Red Hat Enterprise Linux 10, Debian 13, Ubuntu 26.04 | System OpenSSL 3.5 | By default                                                                                          |
| Amazon Linux 2023, Red Hat Enterprise Linux 9        | System OpenSSL 3.5 | Once the `PQ` crypto policy module is enabled, with `update-crypto-policies --set DEFAULT:PQ`       |
| Debian 12, Ubuntu 24.04                              | System OpenSSL 3.0 | Not supported                                                                                       |
| macOS, iOS                                           | Secure Transport   | Not supported: Secure Transport negotiates TLS 1.2 at most                                          |

{% /iflang %}

{% iflang langs="csharp" %}

Ice for C# uses the .NET `SslStream` class, which relies on the TLS engine of the operating system.

| Platform                                             | TLS engine         | Post-quantum key exchange                                                                           |
| ---------------------------------------------------- | ------------------ | --------------------------------------------------------------------------------------------------- |
| Windows 11 24H2 and later, Windows Server 2025       | Schannel           | Once `X25519_MLKEM768` is enabled first in the system TLS group order, with current Windows updates |
| Windows 11 before 24H2, Windows Server 2022          | Schannel           | Not supported                                                                                       |
| Red Hat Enterprise Linux 10, Debian 13, Ubuntu 26.04 | System OpenSSL 3.5 | By default                                                                                          |
| Amazon Linux 2023, Red Hat Enterprise Linux 9        | System OpenSSL 3.5 | Once the `PQ` crypto policy module is enabled, with `update-crypto-policies --set DEFAULT:PQ`       |
| Debian 12, Ubuntu 24.04                              | System OpenSSL 3.0 | Not supported                                                                                       |
| macOS                                                | Secure Transport   | Not supported: .NET negotiates TLS 1.2 at most on macOS                                             |

{% /iflang %}

{% iflang langs="java" %}

Ice for Java uses the TLS engine of the JDK it runs on.

| JDK                                         | Post-quantum key exchange |
| ------------------------------------------- | ------------------------- |
| JDK 25 from update 25.0.5, JDK 27 and later | By default                |
| JDK 17, JDK 21                              | Not supported             |

{% /iflang %}

{% iflang langs="js" %}

Ice for JavaScript secures its connections with the [WSS transport](runtime/transports), whose TLS the browser or
Node.js provides. Current releases of Node.js 22 and 24, and current versions of Chrome, Edge, Firefox, and Safari,
offer the hybrid post-quantum group [`X25519MLKEM768`](https://www.rfc-editor.org/rfc/rfc10024.html) by default.

{% /iflang %}

## Certificates

Certificates authenticate the peers of a connection, and the SSL transport uses the certificates you configure.
Post-quantum key exchange does not depend on the certificate.

## See Also

- [The SSL Transport](runtime/ssl-transport)
- [Microsoft: Windows, TLS 1.3 and Post-Quantum Crypto FAQ](https://techcommunity.microsoft.com/blog/post-quantum-crypto-tech-blog/windows-tls-1-3-and-post-quantum-crypto-faq/4556389)
- [Apple: Quantum-Secure Encryption in TLS](https://support.apple.com/en-us/122756)
- [JEP 527: Post-Quantum Hybrid Key Exchange for TLS 1.3](https://openjdk.org/jeps/527)
