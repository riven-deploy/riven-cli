import { password } from "@inquirer/prompts";
import chalk from "chalk";
import { Command } from "commander";
import { ConfigStore } from "../config/store.js";
import { apiRequest } from "../api/client.js";
import { env } from "../config/env.js";

export class AuthCommands {
  static login = (program: Command) => {
    program
      .command("login")
      .description("Authenticate with your Riven Personal Access Token")
      .action(async () => {
        console.log(
          chalk.dim(`Generate a token from: ${env.appDashboard}/mcp\n`),
        );

        const pat = await password({
          message: "Paste your Riven PAT:",
          mask: "•",
        });

        if (!pat.startsWith("rnv_")) {
          console.log(
            chalk.red("Invalid token format. Riven tokens start with 'rnv_'."),
          );
          process.exit(1);
        }
        ConfigStore.setPat(pat.trim());

        try {
          const responseLogin = await apiRequest({
            path: "/mcp/auth/whoami",
          });
          ConfigStore.setUserId(responseLogin.data.userId);
          console.log(chalk.green("✔ Successfully authenticated with Riven."));
        } catch (err: any) {
          ConfigStore.clearPat();
          console.log(chalk.red(`Login failed: ${err.message}`));
          process.exit(1);
        }
      });
  };

  static whoami = (program: Command) => {
    program
      .command("whoami")
      .description("Get user of autheticated PAT")
      .action(async () => {
        try {
          const responseProfile = await apiRequest({
            path: "/mcp/auth/whoami",
          });

          const result = responseProfile.data;
          const dashboardUrl = `${env.appDashboard}/profile`.replace(
            /([^:]\/)\/+/g,
            "$1",
          );
          console.log(
            chalk.green(
              `Hey ${result.userInfo.username}! & your email is ${result.userInfo.email}`,
            ),
            chalk.gray(`You can manage your profile at ${dashboardUrl}`),
          );
        } catch (err: any) {
          console.log(chalk.red(`Fetch failed: ${err.message}`));
          process.exit(1);
        }
      });
  };

  static logout = (program: Command) => {
    program
      .command("logout")
      .description("Logout from Riven CLI")
      .action(async () => {
        ConfigStore.clearPat();
        console.log(chalk.green(`Logged out successfull`));
      });
  };
}
