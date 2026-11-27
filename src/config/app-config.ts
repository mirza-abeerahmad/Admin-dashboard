import packageJson from "../../package.json";

const currentYear = new Date().getFullYear();

export const APP_CONFIG = {
  name: "NeuroSight",
  url: "https://studio-admin.arhamkhnz.com",
  repository: "https://github.com/arhamkhnz/next-shadcn-admin-dashboard",
  version: packageJson.version,
  copyright: `© ${currentYear}, NeuroSight.`,
  meta: {
    title: "NeuroSight: Intelligent Video Monitoring",
    description:
      "A dashboard concept for local-first video monitoring, security alerts, and configurable camera rules.",
  },
};
