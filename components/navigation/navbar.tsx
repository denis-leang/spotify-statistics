"use client";

import {
  Navbar as NextUINavbar,
  NavbarContent,
  NavbarItem,
  NavbarBrand,
  NavbarMenuToggle,
  NavbarMenu,
  NavbarMenuItem,
} from "@heroui/navbar";
import { Divider } from "@heroui/react";
import { link as linkStyles } from "@heroui/theme";
import NextLink from "next/link";
import { usePathname } from "next/navigation";
import clsx from "clsx";
import { useState } from "react";

import { RabbitIcon } from "../icons/general-icons";

import { isActivePath, SIDEBAR_SECTIONS } from "./sidebar-sections";

import { siteConfig } from "@/config/site";
import { ThemeSwitch } from "@/components/theme-switch";

export const Navbar = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const pathname = usePathname();
  const closeMenu = () => setIsMenuOpen(false);

  return (
    <NextUINavbar
      isBordered
      className="bg-primary-900"
      isMenuOpen={isMenuOpen}
      maxWidth="xl"
      position="sticky"
      onMenuOpenChange={setIsMenuOpen}
    >
      <NavbarContent className="flex-[1]" justify="start">
        <NavbarBrand as="li" className="gap-3 max-w-fit">
          <a
            className="flex justify-start items-center gap-1"
            href="https://denis-leang.github.io/"
          >
            <RabbitIcon />
            <p className="font-bold text-inherit">denis.leang</p>
          </a>
        </NavbarBrand>
      </NavbarContent>

      <NavbarContent className="hidden lg:flex flex-[4]" justify="center">
        <ul className="bg-primary-700 border-primary-600 flex gap-12 justify-start h-[70%] items-center rounded-full border-2 px-4">
          {siteConfig.navItems.map((item) => (
            <NavbarItem
              key={item.label}
              className="flex items-center justify-center"
            >
              <a
                className={clsx(
                  linkStyles({ color: "foreground" }),
                  "text-center font-bold hover:text-primary-300",
                )}
                href={item.href}
              >
                {item.label}
              </a>
            </NavbarItem>
          ))}
        </ul>
      </NavbarContent>

      <NavbarContent className="flex-[1] gap-2" justify="end">
        <NavbarItem className="flex">
          <ThemeSwitch />
        </NavbarItem>
        <NavbarMenuToggle
          aria-label={isMenuOpen ? "Close menu" : "Open menu"}
          className="lg:hidden"
        />
      </NavbarContent>

      <NavbarMenu className="bg-primary-900">
        <div className="mx-4 mt-2 flex flex-col gap-2">
          {SIDEBAR_SECTIONS.map((section) => (
            <div
              key={section.category}
              className="flex flex-col gap-2 md:hidden"
            >
              <p className="text-sm text-foreground font-bold">
                {section.category}
              </p>
              {section.items.map((item) => (
                <NavbarMenuItem
                  key={item.href}
                  isActive={isActivePath(pathname, item.href)}
                >
                  <NextLink
                    className={clsx(
                      "flex items-center gap-2 text-lg text-foreground",
                      isActivePath(pathname, item.href) && "font-bold",
                    )}
                    href={item.href}
                    onClick={closeMenu}
                  >
                    {item.icon}
                    {item.label}
                  </NextLink>
                </NavbarMenuItem>
              ))}
              <Divider />
            </div>
          ))}
          {siteConfig.navItems.map((item) => (
            <NavbarMenuItem key={item.label}>
              <a className="text-lg text-foreground" href={item.href}>
                {item.label}
              </a>
            </NavbarMenuItem>
          ))}
        </div>
      </NavbarMenu>
    </NextUINavbar>
  );
};
