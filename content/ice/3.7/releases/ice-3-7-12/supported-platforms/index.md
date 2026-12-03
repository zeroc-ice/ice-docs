---
title: Ice 3.7.12 Supported Platforms
sidebarLabel: Supported Platforms
---

Ice 3.7.12 is supported on the platform, compiler, and environment combinations shown below. Other platforms and
compilers might work as well but have not been tested.

## Operating Systems

| **Operating System**                                                                                                                       | **Architecture**                | **Supported Languages**                                                             |
| ------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------- | ----------------------------------------------------------------------------------- |
| Windows 10, Windows 11, Windows Server 2022, Windows Server 2025                                                                           | x64                             | C++¹, C#¹, Java, JavaScript, MATLAB², Python                                        |
| Amazon Linux 2023, Red Hat Enterprise Linux 9, Red Hat Enterprise Linux 10, Debian 12, Debian 13, Ubuntu 22.04, Ubuntu 24.04, Ubuntu 26.04 | x86_64 (amd64), aarch64 (arm64) | C++, C#, Java, JavaScript³, MATLAB², PHP, Python, Ruby³                             |
| macOS 26, macOS 27                                                                                                                         | Apple Silicon                   | C++, C#, Java, JavaScript, {% nowrap %}Objective-C{% /nowrap %}, PHP, Python, Swift |
| iOS 26, iOS 27                                                                                                                             | Apple Silicon                   | C++, {% nowrap %}Objective-C{% /nowrap %}, Swift                                    |
| Android 5.0 to Android 17                                                                                                                  | All                             | Java                                                                                |

¹ On Windows, Ice for C++ also provides x86 (Win32) libraries, and Ice for C# with .NET Framework also supports x86.

² Ice for MATLAB is only tested on Windows 10 x64, Windows 11 x64, and Ubuntu 24.04 amd64.

³ On Linux, Ice for JavaScript is only tested with Node.js on Ubuntu, and Ice for Ruby only on Debian and Ubuntu.

## Language Versions

| **Ice Framework**                            | **Compiler, Framework, Runtime Environment**                                                          |
| -------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| Ice for C++                                  | Visual Studio 2019, 2022, or 2026 (Windows), Default GCC version (Linux), Xcode 26 or 27 (macOS, iOS) |
| Ice for C#                                   | .NET Framework 4.7.2 or later (Windows), .NET 8.0, .NET 10.0                                          |
| Ice for Java                                 | JDK 17, JDK 21, JDK 25, Android Studio (Android 7.0 or later)                                         |
| Ice for Java Compat                          | JDK 17, Android Studio (Android 5.0 or later)                                                         |
| Ice for JavaScript                           | Recent versions of Chrome, Edge, Firefox, Safari, Node.js 22 LTS, Node.js 24 LTS                      |
| Ice for MATLAB                               | MATLAB R2025b                                                                                         |
| Ice for {% nowrap %}Objective-C{% /nowrap %} | Xcode 26 or 27                                                                                        |
| Ice for PHP                                  | PHP 8.0 to PHP 8.6                                                                                    |
| Ice for Python                               | Python 3.9 to Python 3.15                                                                             |
| Ice for Ruby                                 | Ruby 3.0 to Ruby 3.3                                                                                  |
| Ice for Swift                                | Xcode 26 or 27                                                                                        |
