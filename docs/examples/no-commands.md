# @libreworks/cli

## Examples

### A Program With No Commands

```typescript
#!/usr/bin/env node
import { Command } from "commander";
import { Streams } from "@libreworks/cli";

const { output } = Streams.create({});

const handler = function () {
  output.write("You called the handler!");
};

const command = new Command("@libreworks/cli:example-no-commands")
  .description("A test of @libreworks/cli")
  .version("0.0.0")
  .action(handler);

const result = await command.parseAsync();
```
