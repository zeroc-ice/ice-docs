---
title: Post-Quantum Cryptography
description: Where Ice connections use hybrid post-quantum key exchange.
languages:
  - cpp
  - csharp
  - java
  - matlab
  - php
  - python
  - ruby
  - swift
---

Post-quantum cryptography uses algorithms designed to resist attacks by quantum computers. A TLS connection needs it
first for its key exchange: an attacker who records the connection today could decrypt it later, if a quantum computer
breaks the key exchange.

The SSL transport leaves the key exchange to the TLS engine it uses on each platform. A connection uses post-quantum key
exchange when the TLS engines of both peers enable [`X25519MLKEM768`](https://www.rfc-editor.org/rfc/rfc10024.html), a
hybrid of the X25519 and ML-KEM-768 key exchanges. The table below lists the TLS engine that Ice uses on each platform,
and whether this engine provides `X25519MLKEM768`.

{% iflang langs="csharp" %}

Ice for C# relies on the .NET `SslStream` class, which uses Schannel on Windows, OpenSSL on Linux, and Secure Transport
on macOS.

{% /iflang %}

{% iflang langs="cpp,csharp,php,python,ruby" %}

| Platform                                             | TLS engine used by Ice | `X25519MLKEM768`    |
| ---------------------------------------------------- | ---------------------- | ------------------- |
| Windows 11 24H2 and later, Windows Server 2025       | Schannel               | Disabled by default |
| Windows 11 before 24H2, Windows Server 2022          | Schannel               | Not available       |
| Red Hat Enterprise Linux 10, Debian 13, Ubuntu 26.04 | System OpenSSL 3.5     | Enabled by default  |
| Amazon Linux 2023, Red Hat Enterprise Linux 9        | System OpenSSL 3.5     | Disabled by default |
| Debian 12, Ubuntu 24.04                              | System OpenSSL 3.0     | Not available       |
| macOS, iOS                                           | Secure Transport       | Not available       |

On macOS and iOS, Ice uses Secure Transport, Apple's legacy TLS engine, which negotiates TLS 1.2 at most.

To enable `X25519MLKEM768` where it is disabled by default:

- On Windows, install current Windows updates and put `X25519_MLKEM768` first in the TLS curve order of the system, as
  described in the
  [Windows TLS 1.3 and post-quantum FAQ](https://techcommunity.microsoft.com/blog/post-quantum-crypto-tech-blog/windows-tls-1-3-and-post-quantum-crypto-faq/4556389).
- On Amazon Linux 2023 and Red Hat Enterprise Linux 9, enable the `PQ` crypto policy module with
  `update-crypto-policies --set DEFAULT:PQ`.

{% /iflang %}

{% iflang langs="swift" %}

Ice for Swift uses Secure Transport, Apple's legacy TLS engine, which negotiates TLS 1.2 at most: `X25519MLKEM768` is
not available.

{% /iflang %}

{% iflang langs="matlab" %}

| Platform                                       | TLS engine used by Ice      | `X25519MLKEM768`                    |
| ---------------------------------------------- | --------------------------- | ----------------------------------- |
| Windows 11 24H2 and later, Windows Server 2025 | Schannel                    | Disabled by default                 |
| Windows 11 before 24H2, Windows Server 2022    | Schannel                    | Not available                       |
| Linux                                          | OpenSSL bundled with MATLAB | Enabled by default from OpenSSL 3.5 |

To enable `X25519MLKEM768` on Windows, install current Windows updates and put `X25519_MLKEM768` first in the TLS curve
order of the system, as described in the
[Windows TLS 1.3 and post-quantum FAQ](https://techcommunity.microsoft.com/blog/post-quantum-crypto-tech-blog/windows-tls-1-3-and-post-quantum-crypto-faq/4556389).

{% /iflang %}

{% iflang langs="java" %}

Ice for Java uses the TLS engine of the JDK it runs on.

| JDK                                         | `X25519MLKEM768`   |
| ------------------------------------------- | ------------------ |
| JDK 25 from update 25.0.5, JDK 27 and later | Enabled by default |
| JDK 17, JDK 21                              | Not available      |

{% /iflang %}

## See Also

- [The SSL Transport](runtime/ssl-transport)
- [Microsoft: Windows, TLS 1.3 and Post-Quantum Crypto FAQ](https://techcommunity.microsoft.com/blog/post-quantum-crypto-tech-blog/windows-tls-1-3-and-post-quantum-crypto-faq/4556389)
- [JEP 527: Post-Quantum Hybrid Key Exchange for TLS 1.3](https://openjdk.org/jeps/527)
