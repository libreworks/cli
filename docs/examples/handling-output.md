# @libreworks/cli

## Examples

### Handling Output

```javascript
import { Command } from "commander";
import { Streams, LogLevel } from "./lib/index.js";

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function makeLogEntries(logger, colors) {
  logger.info("Time to make the entries!");
  for (let i = 0; i < 10; i++) {
    logger.trace(`Testing ${colors.green(i)}`);
    await sleep(500);
  }
}

const streams = Streams.create({ verbosity: LogLevel.TRACE, color: true });
const { input, output } = streams;

const handler = async function (options, cmd) {
  output.write("You called the handler!");

  output.logger.info("Handler invoked", { options });
  output.logger.info(`Testing ${output.colors.red("123")}`);

  await Promise.all([
    makeLogEntries(output.logger, output.colors),
    output.loading(sleep(5000), "Reticulating Splines"),
  ]);

  output.logger.warn("This is a warning!");

  try {
    throw new Error("A Big Problem");
  } catch (e) {
    output.fail(e);
  }
};

const command = new Command("@libreworks/cli:example-handling-output")
  .description("A test of @libreworks/cli")
  .version("0.0.0")
  .action(handler);

const result = await command.parseAsync();
```
