# Changelog

All notable changes to this project will be documented in this file. See [standard-version](https://github.com/conventional-changelog/standard-version) for commit guidelines.

### [4.0.0](https://github.com/scallop-io/sui-kit/compare/v3.0.0...v4.0.0) (2026-12-02)

### Added

- `SuiTxBlock.moveCall` now also accepts the base `Transaction` object form (`{ target, arguments, typeArguments }`), so third-party clients such as Pyth's `SuiPythClient` work with a `SuiTxBlock` ([19a4065](https://github.com/scallop-io/sui-kit/commit/19a4065d2645fb86e8597354f8424c28b70ed72c))
- `dryRunTxn` and `SuiInteractor.dryRunTx` accept an optional `include`, as `(tx, include)` or `(tx, derivePathParams, include)` ([9e22f6d](https://github.com/scallop-io/sui-kit/commit/9e22f6d98fc5fe973dfbd0b196219d62bb5a77ae))

### Changed

- **BREAKING:** require `@mysten/sui` `^3.0.0` as a peer dependency; 2.x is no longer supported ([ad931fb](https://github.com/scallop-io/sui-kit/commit/ad931fb80c792e8855ac6cd900702681ba512164), [5798f74](https://github.com/scallop-io/sui-kit/commit/5798f74960e4523a96a7574a5cadb9f1c25c4265))
- **BREAKING:** `dryRunTxn` and `inspectTxn` simulate with checks on (previously `inspectTxn` used `checksEnabled: false`), so wallets with only address balance work, but non-public Move functions can no longer be simulated ([9e22f6d](https://github.com/scallop-io/sui-kit/commit/9e22f6d98fc5fe973dfbd0b196219d62bb5a77ae))
- Bump `@scure/bip39` to `^2.4.0` and `@mysten/bcs` to `^2.1.4` ([5798f74](https://github.com/scallop-io/sui-kit/commit/5798f74960e4523a96a7574a5cadb9f1c25c4265), [ad931fb](https://github.com/scallop-io/sui-kit/commit/ad931fb80c792e8855ac6cd900702681ba512164))

### Deprecated

- `inspectTxn`; use `dryRunTxn` ([9e22f6d](https://github.com/scallop-io/sui-kit/commit/9e22f6d98fc5fe973dfbd0b196219d62bb5a77ae))

### Fixed

- `transferCoinToMany` now spends from address balance as well as coin objects (via `coinWithBalance`), for SUI and other coins ([9e22f6d](https://github.com/scallop-io/sui-kit/commit/9e22f6d98fc5fe973dfbd0b196219d62bb5a77ae))
- `SuiTxBlock.splitCoins` is now generic, so a `SuiTxBlock` is assignable to `Transaction` and results can be destructured per amount ([19a4065](https://github.com/scallop-io/sui-kit/commit/19a4065d2645fb86e8597354f8424c28b70ed72c))
- Test gate script finds the repo-local `vitest` binary ([9e0bd24](https://github.com/scallop-io/sui-kit/commit/9e0bd24993ed39a26395ad25aadc96df129fde47))

### [3.0.0](https://github.com/scallop-io/sui-kit/compare/v2.2.0...v3.0.0) (2026-07-28)

### Changed

- **BREAKING:** `SuiTxBlock` now extends `Transaction` instead of wrapping it; `.txBlock` is removed and the constructor, `from` and `fromKind` copy semantics changed ([6934c1c](https://github.com/scallop-io/sui-kit/commit/6934c1c56aeae261e3e278d0d7fcff6a39e2d972))
- Narrow the `@mysten/sui` peer dependency from `^2.0.0` to `~2.22.0` ([e651289](https://github.com/scallop-io/sui-kit/commit/e65128943c43dc9106c63db6e5c6b3d98c3577ed))

### [2.2.0](https://github.com/scallop-io/sui-kit/compare/v2.1.0...v2.2.0) (2026-07-06)

### Added

- Add `SuiInteractor.getClient(idx)` to access a specific client by index ([fbd015d](https://github.com/scallop-io/sui-kit/commit/fbd015d8c13e4539cc526b80a0cb11ecf41dcd8d))

### Changed

- Disable transaction checks (`checksEnabled: false`) in `simulateTransaction` ([e8339f4](https://github.com/scallop-io/sui-kit/commit/e8339f4a7d960759b0c275eec4dd219f93b2f51f))

### Removed

- Remove exported `SuiTransactionResult` type; use `SuiTransactionBlockResponse` instead ([fbd015d](https://github.com/scallop-io/sui-kit/commit/fbd015d8c13e4539cc526b80a0cb11ecf41dcd8d))

### [2.1.0](https://github.com/scallop-io/sui-kit/compare/v2.0.1...v2.1.0) (2026-05-28)

### Changed

- Move `@mysten/sui` to `peerDependencies`; consumers must now explicitly install `@mysten/sui@^2.0.0` ([eb6c535](https://github.com/scallop-io/sui-kit/commit/eb6c535207cec524306bf5f58cf46d4d8d5a180a))

### [2.0.1](https://github.com/scallop-io/sui-kit/compare/v2.0.0...v2.0.1) (2026-03-01)

### Changed

- Include `SuiObjectArg` and `SuiAmountsArg` in `moveCall` argument types ([ba16009](https://github.com/scallop-io/sui-kit/commit/ba16009))

### [2.0.0](https://github.com/scallop-io/sui-kit/compare/v1.4.3...v2.0.0) (2026-02-05)

### ⚠ BREAKING CHANGES

- Migrate to `@mysten/sui@2` and `@mysten/bcs@2` with gRPC support ([5bcae16](https://github.com/scallop-io/sui-kit/commit/5bcae16))
- Minimum Node.js version changed to >=22 ([5bcae16](https://github.com/scallop-io/sui-kit/commit/5bcae16))
- Migrate to ESM-only package, CommonJS support removed ([5bcae16](https://github.com/scallop-io/sui-kit/commit/5bcae16))

### Added

- gRPC client support using `SuiGrpcClient` ([5bcae16](https://github.com/scallop-io/sui-kit/commit/5bcae16))
- Export `getFullnodeUrl` and `SimulateTransactionResponse` ([5bcae16](https://github.com/scallop-io/sui-kit/commit/5bcae16))

### Changed

- Client type from `SuiClient` to `ClientWithCoreApi` ([5bcae16](https://github.com/scallop-io/sui-kit/commit/5bcae16))

### [1.4.3](https://github.com/scallop-io/sui-kit/compare/v1.4.2...v1.4.3) (2025-10-24)

### Changed

- Use `instanceof Uint8Array` instead of `instanceof Transaction` ([82e1e27](https://github.com/scallop-io/sui-kit/pull/53/commits/82e1e276a31838387d1fb5c58397607d49063784))

### [1.4.2](https://github.com/scallop-io/sui-kit/compare/v1.4.1...v1.4.2) (2025-07-21)

### Features

- Add more unit tests and integration tests ([PR](https://github.com/scallop-io/sui-kit/pull/47))
- Add deepwiki badge ([ebb6c18](https://github.com/scallop-io/sui-kit/pull/48/commits/ebb6c18fc293c17a82eb9f6e781c4b57bb6b9e6f))

### [1.4.1](https://github.com/scallop-io/sui-kit/compare/v1.4.0...v1.4.1) (2025-06-01)

### Features

- Better handling on coin objects in `SuiTxBlock` class ([3b7d6bf](https://github.com/scallop-io/sui-kit/commit/3b7d6bfbcfd98660fa6f3245867a40f386d8dccf))

### [1.4.0](https://github.com/scallop-io/sui-kit/compare/v1.3.7...v1.4.0) (2025-05-03)

### Features

- Add batching for `multiGetObjects` ([6228c03](https://github.com/scallop-io/sui-kit/pull/43/commits/6228c03057450c452f8d07c38d7e2324e541f085))

- Improve `SuiInteractor` to allow fullnode switching ([5e56a46](https://github.com/scallop-io/sui-kit/pull/43/commits/5e56a46811d9efee63f7f26397a834fcd0fa3af7))

### [1.3.7](https://github.com/scallop-io/sui-kit/compare/v1.3.6...v1.3.7) (2025-04-20)

### Features

- bump version

### [1.3.6](https://github.com/scallop-io/sui-kit/compare/v1.3.5...v1.3.6) (2025-04-20)

### Features

- update `vitest` package ([e2bd98b](https://github.com/scallop-io/sui-kit/pull/41/commits/e2bd98b5e0fc72e86968598b8bc9098d5b84326b))
- add more tests ([f18c3d4](https://github.com/scallop-io/sui-kit/pull/41/commits/f18c3d487f1bb9ebe87d5573fd784ad14abc1803))

### [1.3.5](https://github.com/scallop-io/sui-kit/compare/v1.3.4...v1.3.5) (2025-03-19)

### [1.3.4](https://github.com/scallop-io/sui-kit/compare/v1.3.3...v1.3.4) (2025-03-19)

### [1.3.3](https://github.com/scallop-io/sui-kit/compare/v1.3.2...v1.3.3) (2025-03-19)

### Features

- add suiClients to class params ([f23186c](https://github.com/scallop-io/sui-kit/commit/f23186c0430149145b9ed2dcc9ea118481f53245))
- allow multiple tag for npm package ([aecd0c5](https://github.com/scallop-io/sui-kit/commit/aecd0c5a659aaf4b7c2722010ad5002b88f0ed7e))

### Bug Fixes

- correct typo in README and package.json ([39d1ec7](https://github.com/scallop-io/sui-kit/commit/39d1ec7942502f345c6904b112b7f7a48fd47302))
- github workflow ([4f125c4](https://github.com/scallop-io/sui-kit/commit/4f125c44f39ca3cd2d2128afb4da9cccf6be18c7))
- minor ([100aa02](https://github.com/scallop-io/sui-kit/commit/100aa02646652f5d04eeb7270e8d0e4328080cd7))
- typo and prettier ([3b9760f](https://github.com/scallop-io/sui-kit/commit/3b9760fb4fbb0f7c701ab60704f6fabecb799af5))

### [1.3.2](https://github.com/scallop-io/sui-kit/compare/v1.3.1...v1.3.2) (2024-12-21)

### Features

- Bump version

### [1.3.1](https://github.com/scallop-io/sui-kit/compare/v1.3.0...v1.3.1) (2024-12-14)

### Features

- Export `SuiInteractor` class ([e7109e0](https://github.com/scallop-io/sui-kit/pull/35/commits/e7109e0324e6ffb028d2ab894d2859a2b79041af))

- Upgrade `@mysten/sui` to version `1.3.1` ([5925815](https://github.com/scallop-io/sui-kit/pull/35/commits/59258155689456736fc05a3c73c52d12680ad5b1))

- Add `createTxBlock`; update `selectCoinsWithAmount` to return `version` and also `digest` instead of `objectId` only ([569c043](https://github.com/scallop-io/sui-kit/pull/35/commits/569c043a6c7e920a743506941d980e4288e969a7))

- Upgrade `@mysten/sui` sdk to 1.7.0 and other related packages ([f17e669](https://github.com/scallop-io/sui-kit/pull/33/commits/f17e669099550854ead93edd37f70eafc5400456))

### [1.3.0](https://github.com/scallop-io/sui-kit/compare/v1.0.1...v1.3.0) (2024-07-25)

### Features

- Update `mysten/sui` sdk ([c0a4691](https://github.com/scallop-io/sui-kit/pull/31/commits/c0a469153b306f4502f8634ee3a49a63b33ba6e1))
- Bump version to match `mysten/sui` version

### [1.0.2](https://github.com/scallop-io/sui-kit/compare/v1.0.1...v1.0.2) (2024-07-12)

### Bug Fixes

- Add `number` and `bigint` check on `convertArgs` ([c73ccb3](https://github.com/scallop-io/sui-kit/pull/30/commits/c73ccb34840e6556e0aaf45ea978a7db99056a6b))
- Fix types and `pure` getter on `SuiTxBlock` ([6cae48f](https://github.com/scallop-io/sui-kit/pull/30/commits/6cae48f1898d91ced89c0446804196efc9c0daa2))

### [1.0.1](https://github.com/scallop-io/sui-kit/compare/v1.0.0...v1.0.1) (2024-07-12)

### Bug Fixes

- Minor fixes ([060761c](https://github.com/scallop-io/sui-kit/pull/28/commits/060761cc32f6c13b541c08c367e1c37ccaad3f2e))

### [1.0.0](https://github.com/scallop-io/sui-kit/compare/v0.45.0...v1.0.0) (2024-07-9)

### ⚠ BREAKING CHANGES

- Upgrade to `@mysten/sui@1` (https://github.com/scallop-io/sui-kit/pull/23)

### [0.52.0](https://github.com/scallop-io/sui-kit/compare/v0.45.0...v0.52.0) (2024-06-14)

### Features

- Add `balance` property to `selectCoins` method in `SuiInteractor` class ([c61c7d8](https://github.com/scallop-io/sui-kit/pull/24/commits/c61c7d86e86bfb213271b9c7c4c32768a072df7f))
- Match version number with `mysten/sui.js` library version

### [0.44.45](https://github.com/scallop-io/sui-kit/compare/v0.44.2...v0.45.0) (2024-05-14)

### [0.44.2](https://github.com/scallop-io/sui-kit/compare/v0.44.1...v0.44.2) (2023-12-30)

### Bug Fixes

- correct VecArg for convertArgs ([c213a7b](https://github.com/scallop-io/sui-kit/commit/c213a7bf670ecb28ad8698b130e27e0240fedd36))

## [0.44.0](https://github.com/scallop-io/sui-kit/compare/v0.42.2...v0.44.0) (2023-10-22)

## [0.42.0](https://github.com/scallop-io/sui-kit/compare/v0.41.0...v0.42.0) (2023-09-27)

### ⚠ BREAKING CHANGES

- change `JsonRpcProvider` to `SuiClient`, and change `getSinger` to `getKeypair` in SuiKit class

### Features

- export transactions from sui sdk ([4bfa0f2](https://github.com/scallop-io/sui-kit/commit/4bfa0f2580c34592bcb7b0b507d94e6daa1f00bc))

- upgrade sui sdk to refactored version ([925f731](https://github.com/scallop-io/sui-kit/commit/925f73138501a40b650059be8d3601b5144cd08f))
