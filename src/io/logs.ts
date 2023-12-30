import chalk from "chalk";
import { format, TransformFunction } from "logform";
import type { Ora } from "ora";
import { MESSAGE } from "triple-beam";
import { createLogger, config, transports } from "winston";
import type Transport from "winston-transport";

const durationTransformer: TransformFunction = (info, _) => {
  if ("durationMs" in info) {
    const duration = chalk.gray(`[duration=${info.durationMs}ms]`);
    info[MESSAGE] = `${info[MESSAGE]} ${duration}`;
  }
  return info;
};

/**
 * A winston format that shows duration info.
 */
const Formatter = format(durationTransformer);

/**
 * Produce a formatter to use with Winston on the CLI.
 *
 * @param options - The formatter options.
 * @returns The winston format.
 */
export function createFormatter(options: any = {}) {
  return Formatter(options);
}

/**
 * Create a transport for the Winston logger to play nice with stderr.
 *
 * @param spinner - The ora spinner.
 * @param transport - The Winston transport.
 * @returns The proxied Winston transport.
 */
export function createSpinnerAwareTransport(
  spinner: Ora,
  transport: Transport,
) {
  return new Proxy<Transport>(transport, {
    get: (target, property, _) => {
      // @ts-ignore
      const propertyValue = target[property];
      if (typeof propertyValue !== "function" || property !== "log") {
        return propertyValue;
      }

      return (info: any, next: () => void) => {
        if (spinner.isSpinning) {
          spinner.clear();
        }
        try {
          return target.log!(info, next);
        } finally {
          if (spinner.isSpinning) {
            spinner.render();
          }
        }
      };
    },
  });
}

/**
 * Returns a winston logger.
 *
 * @param spinner - The ora spinner.
 * @param verbosity - The logging verbosity (default=4)
 * @param stderr - The standard error stream (default=process.stderr)
 * @returns A configured and ready-to-go winston logger.
 */
export function createWinstonLogger(
  spinner: Ora,
  verbosity: number = config.syslog.levels.warning,
  stderr: NodeJS.WritableStream = process.stderr,
) {
  const levels = config.syslog.levels;
  const levelNames = Object.keys(levels);
  const levelName = verbosity
    ? levelNames.find((key) => levels[key] === verbosity)
    : "warning";

  const consoleTransport = new transports.Stream({
    format: format.combine(format.cli({ levels }), createFormatter()),
    stream: stderr,
  });

  const transport = createSpinnerAwareTransport(spinner, consoleTransport);

  return createLogger({
    levels,
    level: levelName,
    transports: [transport],
  });
}
