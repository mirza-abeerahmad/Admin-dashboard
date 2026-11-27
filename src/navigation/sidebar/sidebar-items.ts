import {
  Activity,
  BellRing,
  Camera,
  ChartNoAxesCombined,
  LayoutDashboard,
  MonitorPlay,
  ScanFace,
  Settings2,
  ShieldCheck,
  UsersRound,
  type LucideIcon,
} from "lucide-react";

export type NavBadge = "new" | "updated" | "soon";

export interface NavSubItem {
  id: string;
  title: string;
  url: string;
  icon?: LucideIcon;
  badge?: NavBadge;
  disabled?: boolean;
  newTab?: boolean;
}

interface NavItemBase {
  id: string;
  title: string;
  icon?: LucideIcon;
  badge?: NavBadge;
  disabled?: boolean;
  newTab?: boolean;
}

export interface NavMainLinkItem extends NavItemBase {
  url: string;
  subItems?: never;
}

export interface NavMainParentItem extends NavItemBase {
  subItems: NavSubItem[];
}

export type NavMainItem = NavMainLinkItem | NavMainParentItem;

export interface NavGroup {
  id: number;
  label?: string;
  items: NavMainItem[];
}

export const sidebarItems: NavGroup[] = [
  {
    id: 1,
    label: "NeuroSight",
    items: [
      {
        id: "dashboard",
        title: "Dashboard",
        url: "/dashboard/default",
        icon: LayoutDashboard,
      },
      { id: "cameras", title: "Cameras", url: "/cameras", icon: Camera },
      { id: "live-view", title: "Live View", url: "/dashboard/live-view", icon: MonitorPlay },
      { id: "alerts", title: "Alerts", url: "/dashboard/alerts", icon: BellRing },
      { id: "face-profiles", title: "Face Profiles", url: "/dashboard/face-profiles", icon: ScanFace },
      { id: "users-roles", title: "Users & Roles", url: "/dashboard/users-roles", icon: UsersRound },
      { id: "rules", title: "Rules", url: "/dashboard/rules", icon: ShieldCheck },
      { id: "event-logs", title: "Event Logs", url: "/dashboard/event-logs", icon: Activity },
      { id: "reports", title: "Reports", url: "/dashboard/reports", icon: ChartNoAxesCombined },
      { id: "settings", title: "Settings", url: "/dashboard/settings", icon: Settings2 },
    ],
  },
];
