import Conf from "conf";

interface RivenConfig {
  pat?: string;
  apiUrl?: string;
  userId?: string;
}

const DEFAULT_API_URL = `https://api.rivendeploy.com`;

const config = new Conf<RivenConfig>({
  projectName: "riven-cli",
});

export const ConfigStore = {
  setPat(pat: string) {
    config.set("pat", pat.trim());
  },

  setUserId(userId: string) {
    config.set("userId", userId.trim());
  },

  getUserId() {
    return config.get("userId");
  },

  getPat(): string | undefined {
    return config.get("pat");
  },

  clearPat() {
    config.delete("pat");
  },

  setApiUrl(url: string) {
    config.set("apiUrl", url.replace(/\/+$/, ""));
  },

  getApiUrl(): string {
    return (config.get("apiUrl") ?? DEFAULT_API_URL).replace(/\/+$/, "");
  },
};
