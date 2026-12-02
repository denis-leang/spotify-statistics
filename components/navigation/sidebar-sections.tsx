import React from "react";

import {
  AnalyticsIcon,
  MicrophoneIcon,
  MusicIcon,
  RecentIcon,
  VinylIcon,
} from "../icons/general-icons";

import { siteConfig } from "@/config/site";

const ICONS: Record<string, React.ReactNode> = {
  "/activity": <RecentIcon />,
  "/trends": <AnalyticsIcon />,
  "/top_artists": <MicrophoneIcon />,
  "/top_albums": <VinylIcon />,
  "/top_songs": <MusicIcon />,
};

export const SIDEBAR_SECTIONS = siteConfig.sidebarNavItems.map((section) => ({
  ...section,
  items: section.items.map((item) => ({ ...item, icon: ICONS[item.href] })),
}));

export function isActivePath(pathname: string, href: string) {
  const normalized = pathname.replace(/\/$/, "") || siteConfig.homePath;

  return normalized === href;
}
