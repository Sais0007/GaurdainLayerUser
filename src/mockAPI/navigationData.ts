import {
  LayoutDashboard,
  Building2,
  Map,
  Sparkles,
  Activity,
  Cpu,
} from "lucide-react";

export interface SubMenuItem {
  id: string;
  label: string;
  onClick?: () => void;
  active?: boolean;
}

export interface MenuItem {
  id: string;
  label: string;
  icon?: any;
  onClick?: () => void;
  active?: boolean;
  subItems?: SubMenuItem[];
}

export const getNavigationData = (
  currentPage: string = "directory",
  onNavigate: (pageId: string) => void = () => {},
): MenuItem[] => {
  return [
    {
      id: "dashboard",
      label: "Dashboard",
      icon: LayoutDashboard,
      onClick: () => onNavigate("dashboard"),
      active: currentPage === "dashboard",
    },
    {
      id: "playground",
      label: "Playground",
      icon: Sparkles,
      onClick: () => onNavigate("playground"),
      active: currentPage === "playground",
    },
    {
      id: "ai-gateway",
      label: "AI Gateway",
      icon: Cpu,
      subItems: [
        {
          id: "virtual-key",
          label: "Virtual Key",
          onClick: () => onNavigate("virtual-key"),
          active: currentPage === "virtual-key" || currentPage === "virtual-keys",
        },
      ],
    },
    {
      id: "logs",
      label: "Request Logs",
      icon: Activity,
      onClick: () => onNavigate("logs"),
      active: currentPage === "logs" || currentPage === "request-logs",
    },
    {
      id: "site-map",
      label: "Site Map",
      icon: Map,
      onClick: () => onNavigate("site-map"),
      active: currentPage === "site-map",
    },
    {
      id: "hb-templates",
      label: "Guardian Layer User",
      icon: Building2,
      subItems: [
        {
          id: "ui-kit",
          label: "UI Kit",
          onClick: () => onNavigate("ui-kit"),
          active: currentPage === "ui-kit",
        },
        {
          id: "sample-design",
          label: "Sample Page",
          onClick: () => onNavigate("sample-design"),
          active: currentPage === "sample-design",
        },
      ],
    },
  ];
};