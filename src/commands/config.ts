import { Command } from "commander";
import { ConfigStore } from "../config/store.js";

export class ConfigCommand {
  static config(program: Command) {
    const config = program
      .command("config")
      .description("Manage CLI configuration");

    config
      .command("set-url <url>")
      .description("Set the Riven API base URL")
      .action((url: string) => {
        ConfigStore.setApiUrl(url);
        console.log(`API URL set to: ${url}`);
      });
  }
}
