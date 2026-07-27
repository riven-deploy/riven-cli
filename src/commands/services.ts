import { Command } from "commander";
import chalk from "chalk";
import { apiRequest } from "../api/client.js";
import { ConfigStore } from "../config/store.js";
import { env } from "../config/env.js";
import CliTable3 from "cli-table3";
import ora from "ora";

export class ServiceCommands {
  static listServices(program: Command) {
    const list = program.command("list").description("List Riven resources");

    list
      .command("services")
      .description("List all deployed services")
      .action(async () => {
        try {
          const userId = ConfigStore.getUserId();

          const response = await apiRequest<{
            data: {
              _id: string;
              name: string;
              status: string;
              url: string;
              serviceType: string;
              detection: {
                framework: string;
              };
            }[];
            message: string;
          }>({
            path: "/deployment/internal/services",
            options: {
              headers: {
                "x-internal-secret": env.internalSecret!,
                "x-user-id": userId!,
              },
            },
          });

          if (response.data.length === 0) {
            console.log(chalk.yellow("No services deployed."));
            return;
          }

          const dashboardUrl = `${env.appDashboard}/hosting`.replace(
            /([^:]\/)\/+/g,
            "$1",
          );
          console.log(
            `${chalk.green("┌─")} ${chalk.bold.green("Riven Services")} ${chalk.gray("|")} ` +
              `${chalk.bold.white("Status:")} ${chalk.green("Active")} ${chalk.gray("|")} ` +
              `${chalk.bold.white("Dash:")} ${chalk.underline.white(dashboardUrl)}`,
          );

          const table = new CliTable3({
            head: [
              chalk.cyan.bold("ID"),
              chalk.cyan.bold("Service Name"),
              chalk.cyan.bold("Service URL"),
              chalk.cyan.bold("Type"),
              chalk.cyan.bold("Framework"),
              chalk.cyan.bold("Status"),
            ],
            chars: {
              top: "─",
              "top-mid": "┬",
              "top-left": "┌",
              "top-right": "┐",
              bottom: "─",
              "bottom-mid": "┴",
              "bottom-left": "└",
              "bottom-right": "┘",
              left: "│",
              "left-mid": "├",
              mid: "─",
              "mid-mid": "┼",
              right: "│",
              "right-mid": "┤",
              middle: "│",
            },
            style: {
              "padding-left": 1,
              "padding-right": 1,
              head: [],
              border: ["gray"],
            },
          });

          response.data.forEach((service, index) => {
            const displayId = service._id;

            const statusFormatted =
              service.status.toLowerCase() === "live" ||
              service.status.toLowerCase() === "online"
                ? chalk.green("online")
                : chalk.red(service.status);

            table.push([
              displayId,
              chalk.bold.white(service.name),
              chalk.white(service.url),
              chalk.gray(service.serviceType.replace(/_/g, " ")),
              chalk.gray(
                service.detection?.framework?.replace(/-/g, " ") ?? "N/A",
              ),
              statusFormatted,
            ]);
          });

          console.log(table.toString());

          console.log(
            chalk.yellow(`HINT:`),
            chalk.gray("Manage a service using: ") +
              chalk.cyan("riven [start|stop|restart|delete] <service-id>\n"),
          );
        } catch (err: any) {
          console.error(chalk.red(`Fetch service list failed: ${err.message}`));
          process.exit(1);
        }
      });

    list
      .command("deployments <serviceId>")
      .description("List all deployments for a service")
      .action(async (serviceId: string) => {
        try {
          const res = await apiRequest<{ data: { deployments: any[] } }>({
            path: `/mcp/services/${serviceId}/list-deployments`,
          });

          const deployments = res.data.deployments;
          if (!deployments || deployments.length === 0) {
            console.log(chalk.yellow("No deployments found."));
            return;
          }

          const table = new CliTable3({
            head: [
              chalk.cyan.bold("id"),
              chalk.cyan.bold("status"),
              chalk.cyan.bold("commit"),
              chalk.cyan.bold("trigger"),
              chalk.cyan.bold("duration"),
              chalk.cyan.bold("created"),
            ],
          });

          deployments.forEach((d: any) => {
            const statusFormatted =
              d.status === "live"
                ? chalk.green(d.status)
                : d.status === "failed"
                  ? chalk.red(d.status)
                  : chalk.yellow(d.status);

            table.push([
              d._id,
              statusFormatted,
              d.commit?.sha?.slice(0, 7) ?? "-",
              d.trigger ?? "-",
              d.duration ? `${d.duration}s` : "-",
              new Date(d.createdAt).toLocaleString(),
            ]);
          });

          console.log(table.toString());
        } catch (err: any) {
          console.error(chalk.red(`Fetch deployments failed: ${err.message}`));
          process.exit(1);
        }
      });

    return list;
  }

  static registerServiceActions(program: Command) {
    const commands = [
      {
        name: "start",
        method: "POST",
        path: (id: string) => `/mcp/services/${id}/start`,
      },
      {
        name: "stop",
        method: "POST",
        path: (id: string) => `/mcp/services/${id}/stop`,
      },
      {
        name: "restart",
        method: "POST",
        path: (id: string) => `/mcp/services/${id}/restart`,
      },
      {
        name: "delete",
        method: "DELETE",
        path: (id: string) => `/mcp/services/${id}`,
      },
    ];

    for (const cmd of commands) {
      program
        .command(`${cmd.name} <serviceId>`)
        .description(
          `${cmd.name[0].toUpperCase()}${cmd.name.slice(1)} a service`,
        )
        .action(async (serviceId: string) => {
          try {
            const response = await apiRequest({
              path: cmd.path(serviceId),
              options: {
                method: cmd.method,
                body: cmd.method === "POST" ? JSON.stringify({}) : undefined,
              },
            });
            console.log(
              chalk.green(response.message ?? `Service ${cmd.name}ed`),
            );
          } catch (err: any) {
            console.error(chalk.red(`${cmd.name} failed: ${err.message}`));
            process.exit(1);
          }
        });
    }
  }

  static redeploy(program: Command) {
    program
      .command("deploy <serviceId>")
      .description("Trigger a new deployment for a service")
      .action(async (serviceId: string) => {
        try {
          const triggerRes = await apiRequest<{
            data: { deployment: { _id: string } };
          }>({
            path: `/mcp/services/${serviceId}/redeploy`,
            options: { method: "POST", body: JSON.stringify({}) },
          });

          const deploymentId = triggerRes.data.deployment._id;
          await pollDeployment(serviceId, deploymentId);
        } catch (err: any) {
          console.error(chalk.red(`Deploy failed: ${err.message}`));
          process.exit(1);
        }
      });
  }
}

async function pollDeployment(serviceId: string, deploymentId: string) {
  const spinner = ora("Starting deployment...").start();
  const statusMessages: Record<string, string> = {
    queued: "Queued...",
    cloning: "Cloning repository...",
    detecting: "Detecting framework...",
    building: "Building Docker image...",
    pushing: "Pushing image to registry...",
    deploying: "Deploying to Kubernetes...",
  };

  while (true) {
    const res = await apiRequest<{ data: { deployments: any[] } }>({
      path: `/mcp/services/${serviceId}/deployments?limit=5`,
    });

    const deployment = res.data.deployments.find((d) => d._id === deploymentId);
    if (!deployment) {
      spinner.fail("Deployment not found.");
      break;
    }

    if (deployment.status === "live") {
      spinner.succeed(`Deployed! ${deployment.url}`);
      break;
    }
    if (deployment.status === "failed") {
      spinner.fail(`Deployment failed: ${deployment.error}`);
      break;
    }

    spinner.text = statusMessages[deployment.status] ?? deployment.status;
    await new Promise((r) => setTimeout(r, 3000));
  }
}
