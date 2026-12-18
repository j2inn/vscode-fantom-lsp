/** Steps of a language server restart, injected so the sequence can be tested without VS Code. */
export interface RestartSteps<C> {
  /** Stops the running client, if any. */
  stop(): Promise<void>;
  /** Reads the (changed) configuration; undefined when it is missing or invalid. */
  readConfig(): Promise<C | undefined>;
  /** Installs the language server pod into the installation `config` points at; false when that failed. */
  deployPod(config: C): Promise<boolean>;
  /** Starts a client for `config`. */
  start(config: C): Promise<void>;
}

/**
 * Restarts the language server after fan.config.json changed. The pod must be
 * deployed into the new installation before the server starts: a changed
 * `fanPath` is a different installation that may not contain it yet.
 * Returns true when a client was started.
 */
export async function restartForConfigChange<C>(steps: RestartSteps<C>): Promise<boolean> {
  await steps.stop();
  const config = await steps.readConfig();
  if (config === undefined) { return false; }
  if (!await steps.deployPod(config)) { return false; }
  await steps.start(config);
  return true;
}
