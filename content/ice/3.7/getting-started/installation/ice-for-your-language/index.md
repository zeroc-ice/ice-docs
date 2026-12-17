---
title: Installing Ice for Your Language
sidebarLabel: Ice for Your Language
description: Install the Ice 3.7 libraries and the Slice compiler for your programming language.
type: how-to
---

Ice for each programming language provides the Ice libraries of that language and its Slice compiler.

## Ice for C++

Ice for C++ provides the Ice libraries and headers for the C++11 and C++98 mappings, and the Slice-to-C++ compiler
(`slice2cpp`).

### Linux

After you [add the ZeroC repository](../../installation#linux-package-repositories) for your distribution, install the
development package. On Ubuntu and Debian:

```shell
sudo apt-get install libzeroc-ice-dev
```

On Red Hat Enterprise Linux and Amazon Linux:

```shell
sudo dnf install libice-c++-devel
```

The development package installs the headers, and depends on the Slice compilers package and on the package that holds
the shared libraries: `libzeroc-ice3.7` or `libice3.7-c++`. A computer that only runs your application needs this
runtime package alone.

### macOS

The `ice@3.7` formula of the ZeroC Homebrew tap installs Ice for C++, along with Ice for Objective-C and the Ice
services:

```shell
brew install zeroc-ice/tap/ice@3.7
```

### Windows

Ice for C++ is a NuGet package for each Visual Studio toolset:

| Visual Studio | NuGet package                                                   |
| ------------- | --------------------------------------------------------------- |
| 2022 and 2026 | [zeroc.ice.v143](https://www.nuget.org/packages/zeroc.ice.v143) |
| 2019          | [zeroc.ice.v142](https://www.nuget.org/packages/zeroc.ice.v142) |

The package holds the Ice libraries for x64 and Win32, in Debug and Release configurations, and `slice2cpp`. Add it to
your project with the NuGet package manager of Visual Studio. To compile the Slice files of your project as part of the
build, also add the [zeroc.icebuilder.msbuild](https://www.nuget.org/packages/zeroc.icebuilder.msbuild) package.

## Ice for C\#

The [zeroc.ice.net](https://www.nuget.org/packages/zeroc.ice.net) NuGet package provides Ice for C#, with the
Slice-to-C# compiler (`slice2cs`) for Linux on x64 and arm64, macOS on Apple silicon, and Windows on x64. The
[zeroc.icebuilder.msbuild](https://www.nuget.org/packages/zeroc.icebuilder.msbuild) package compiles the Slice files of
your project as part of the build:

```shell
dotnet add package zeroc.ice.net
dotnet add package zeroc.icebuilder.msbuild
```

## Ice for Java

Ice for Java is a set of JAR files on Maven Central, in the `com.zeroc` group: `ice`, `glacier2`, `icebox`, `icebt`,
`icediscovery`, `icegrid`, `icelocatordiscovery`, `icepatch2`, `icessl`, and `icestorm`. The Java Compat mapping has its
own artifacts, named with a `-compat` suffix, such as `ice-compat`.

The Ice Builder for Gradle plugin compiles the Slice files in `src/main/slice` with the Slice-to-Java compiler
(`slice2java`) as part of the build. For example, in `build.gradle`:

```groovy
plugins {
    id 'java'
    id 'com.zeroc.gradle.ice-builder.slice' version '1.5.2'
}

repositories {
    mavenCentral()
}

dependencies {
    implementation 'com.zeroc:ice:3.7.12'
}
```

The plugin runs the `slice2java` of an Ice installation, which you install with the Slice compilers package on Linux
(`zeroc-ice-compilers` or `ice-compilers`), the `ice@3.7` Homebrew formula on macOS, or the
[Windows installer](../ice-services#windows). See the
[Ice Builder for Gradle documentation](https://github.com/zeroc-ice/ice-builder-gradle) for its settings.

## Ice for JavaScript

The [ice](https://www.npmjs.com/package/ice) npm package provides Ice for JavaScript and its TypeScript declarations,
for Node.js and browsers:

```shell
npm install ice
```

The [slice2js](https://www.npmjs.com/package/slice2js) package provides the Slice-to-JavaScript compiler (`slice2js`)
for Linux on x64 and arm64, macOS on Apple silicon, and Windows on x64:

```shell
npm install --save-dev slice2js
```

Version `3.7.120` of these packages is Ice 3.7.12. The Ice for JavaScript runtime is also available from
[cdnjs](https://cdnjs.com/libraries/ice).

## Ice for MATLAB

Ice for MATLAB is a MATLAB toolbox for MATLAB R2025b. The toolbox holds the Ice for MATLAB library, the Ice Slice files,
and the Slice-to-MATLAB compiler (`slice2matlab`). Download the toolbox for your platform:

- Linux: [ice-3.7.12-R2025b-linux.mltbx](https://download.zeroc.com/ice/3.7/ice-3.7.12-R2025b-linux.mltbx)
- Windows: [ice-3.7.12-R2025b-win.mltbx](https://download.zeroc.com/ice/3.7/ice-3.7.12-R2025b-win.mltbx)

Then install it from MATLAB:

```matlab
matlab.addons.install('ice-3.7.12-R2025b-linux.mltbx')
```

Development of Ice for MATLAB was sponsored by [ETAS GmbH](https://www.etas.com).

## Ice for {% nowrap %}Objective-C{% /nowrap %}

The `ice@3.7` formula of the ZeroC Homebrew tap installs Ice for {% nowrap %}Objective-C{% /nowrap %} and the
Slice-to-Objective-C compiler (`slice2objc`), along with Ice for C++ and the Ice services:

```shell
brew install zeroc-ice/tap/ice@3.7
```

## Ice for PHP

Ice for PHP is available as packages for Linux. After you
[add the ZeroC repository](../../installation#linux-package-repositories) for your distribution, install the Ice for PHP
package and the Slice compilers package, which holds the Slice-to-PHP compiler (`slice2php`). On Ubuntu and Debian:

```shell
sudo apt-get install php-zeroc-ice zeroc-ice-compilers
```

On Red Hat Enterprise Linux:

```shell
sudo dnf install php-ice ice-compilers
```

On Amazon Linux 2023:

```shell
sudo dnf install php8.4-ice ice-compilers
```

The Ice for PHP package installs the Ice extension for the PHP of your distribution and enables it. On macOS, you build
Ice for PHP from [source](../../installation#source-code).

## Ice for Python

The [zeroc-ice](https://pypi.org/project/zeroc-ice/) package on PyPI provides Ice for Python 3.9 and later, with the
Slice-to-Python compiler (`slice2py`):

```shell
pip install zeroc-ice==3.7.12
```

PyPI has prebuilt wheels of `zeroc-ice` 3.7.12 for Python 3.13 and later, on macOS and on Windows x64. Elsewhere, `pip`
builds the package from source, which requires a C++ compiler, plus the OpenSSL and bzip2 development headers on Linux.

Ice for Python is also available as a Linux package, for the Python 3 of your distribution. After you
[add the ZeroC repository](../../installation#linux-package-repositories), install it with the Slice compilers package,
which holds `slice2py`. On Ubuntu and Debian:

```shell
sudo apt-get install python3-zeroc-ice zeroc-ice-compilers
```

On Red Hat Enterprise Linux and Amazon Linux:

```shell
sudo dnf install python3-ice ice-compilers
```

## Ice for Ruby

The [zeroc-ice](https://rubygems.org/gems/zeroc-ice) gem provides Ice for Ruby 3.0 and later on Linux and macOS, with
the Slice-to-Ruby compiler (`slice2rb`):

```shell
gem install zeroc-ice -v 3.7.12
```

`gem` builds the Ice extension from source, which requires a C++ compiler and the bzip2 development headers, plus the
OpenSSL development headers on Linux.

## Ice for Swift

Ice for Swift is the [ice-spm](https://github.com/zeroc-ice/ice-spm) Swift package. Add it to the dependencies of your
package, along with PromiseKit, which the Ice for Swift API uses for asynchronous calls:

```swift
// swift-tools-version: 5.5

import PackageDescription

let package = Package(
    name: "hello",
    platforms: [.macOS(.v12)],
    dependencies: [
        .package(url: "https://github.com/zeroc-ice/ice-spm.git", from: "3.7.12"),
        .package(url: "https://github.com/mxcl/PromiseKit.git", from: "6.22.1"),
    ],
    targets: [
        .executableTarget(
            name: "Client",
            dependencies: [.product(name: "Ice", package: "ice-spm"), "PromiseKit"]
        )
    ]
)
```

The package provides the `Ice`, `Glacier2`, `IceGrid`, and `IceStorm` libraries. You generate Swift code from your Slice
files with the Slice-to-Swift compiler (`slice2swift`), which the `ice@3.7` Homebrew formula installs:

```shell
brew install zeroc-ice/tap/ice@3.7
```

## See Also

- [Installing the Ice Services](../ice-services)
- [Ice 3.7 demos](https://github.com/zeroc-ice/ice-demos/tree/3.7)
