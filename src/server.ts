#!/usr/bin/env node
"use strict";
import { Command } from "commander";
import "./config/env.js";
import {
  AuthCommands,
  ConfigCommand,
  ServiceCommands,
} from "./commands/index.js";
import pkg from "../package.json" with { type: "json" };

const program = new Command();

AuthCommands.login(program);
AuthCommands.whoami(program);
AuthCommands.logout(program);
ConfigCommand.config(program);
ServiceCommands.listServices(program);
ServiceCommands.registerServiceActions(program);
ServiceCommands.redeploy(program);

program
  .name("riven")
  .description("Official CLI for Riven Deploy")
  .version(pkg.version);
program.parse();

if (!process.argv.slice(2).length) {
  program.outputHelp();
}
