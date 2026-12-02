"use client";

import React from "react";
import NextLink from "next/link";
import { Divider, Spacer } from "@heroui/react";
import { Button } from "@heroui/button";
import { usePathname } from "next/navigation";
import clsx from "clsx";

import { isActivePath, SIDEBAR_SECTIONS } from "./sidebar-sections";

export const Sidebar = () => {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Statistics"
      className="hidden md:flex md:w-48 lg:w-56 shrink-0 flex-col p-1 bg-primary-800 border-r border-divider"
    >
      {SIDEBAR_SECTIONS.map((section, sectionIndex) => (
        <div key={section.category}>
          <p className="text-sm text-foreground font-bold mb-2">
            {section.category}
          </p>

          {section.items.map((item) => (
            <Button
              key={item.href}
              as={NextLink}
              className={clsx(
                "text-foreground w-full justify-start",
                isActivePath(pathname, item.href)
                  ? "bg-primary-600"
                  : "bg-primary-800 hover:bg-primary-600",
              )}
              href={item.href}
              size="lg"
              startContent={item.icon}
            >
              {item.label}
            </Button>
          ))}

          <Spacer y={2} />

          {sectionIndex < SIDEBAR_SECTIONS.length - 1 && <Divider />}
        </div>
      ))}
    </nav>
  );
};
