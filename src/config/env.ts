import { configDotenv } from "dotenv";

configDotenv({
  quiet: true,
});
const Env = process.env;

export const env = {
  internalSecret: Env.INTERNAL_SECRET!,
  appDashboard: Env.DASHBOARD_URL,
};
if (!env.internalSecret) {
  throw Error("Internal Secert Not Found in env");
}
