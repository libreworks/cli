# @libreworks/cli

[![MIT](https://img.shields.io/github/license/libreworks/cli)](https://github.com/libreworks/cli/blob/main/LICENSE)
[![npm](https://img.shields.io/npm/v/@libreworks/cli)](https://www.npmjs.com/package/@libreworks/cli)
[![GitHub Workflow Status (branch)](https://img.shields.io/github/workflow/status/libreworks/cli/release/main?label=release)](https://github.com/libreworks/cli/actions/workflows/release.yml)
[![GitHub release (latest SemVer)](https://img.shields.io/github/v/release/libreworks/cli?sort=semver)](https://github.com/libreworks/cli/releases)
[![codecov](https://codecov.io/gh/libreworks/cli/branch/main/graph/badge.svg?token=OHTRGNTSPO)](https://codecov.io/gh/libreworks/cli)

This library builds on [Commander.js](https://github.com/tj/commander.js/) and adds logging, prompting, busy indicators, and other I/O goodies.

## Installation

```shell
npm install @libreworks/cli
```

This library conforms to ECMAScript Modules (ESM). You can import this module using ESM or TypeScript syntax.

```typescript
import { Output, Program } from "@libreworks/cli";
```

If you're using CommonJS, you must use [dynamic imports](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/import) instead.

## Usage

```typescript
const output = Output.create({});
const program = new Program(output, "Sample Program")
  .description("A test of @libreworks/cli")
  .version("0.0.1");
  .action(function () {
    output.write("You called the handler!");
  });
await program.parseAsync();
```

## Documentation

- [Examples](docs/examples)
- [API](docs/api)
