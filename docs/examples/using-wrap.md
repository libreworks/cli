# @libreworks/cli

## Examples

### Using the `.wrap()` Method

```typescript
import type { ChalkInstance } from "chalk";
import type { Logger } from "ts-log";
import { Output, Program } from "@libreworks/cli";

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function makeLogEntries(logger: Logger, colors: ChalkInstance) {
  logger.info("Time to make the entries!");
  for (let i = 0; i < 10; i++) {
    logger.trace(`Testing ${colors.green(i)}`);
    await sleep(500);
  }
}

const output = Output.create({});

const program = new Program(output, "@libreworks/cli:example-handling-output")
  .description("A test of @libreworks/cli")
  .version("0.0.0");

program.action(
  // The loading indicator will display during this async function.
  program.wrap(async function (options, cmd) {
    // Use the logger, which writes to stderr.
    output.log.info("Handler invoked", { options });
    output.log.info(`Testing ${output.colors.red("123")}`);

    // Send logs to stderr at regular intervals.
    makeLogEntries(output.logger, output.colors);
    output.log.warn("This is a warning!");

    // Send data as-is to stdout.
    return "You called the handler!";
  })
);

await command.parseAsync();
```
