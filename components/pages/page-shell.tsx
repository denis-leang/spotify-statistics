"use client";

import React from "react";
import { Divider } from "@heroui/react";

import { useTimeZone } from "@/hooks/useTimeZone";

interface PageShellProps {
  title: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
}

export function PageShell({ title, actions, children }: PageShellProps) {
  const timeZone = useTimeZone();

  return (
    <div className="flex flex-col bg-primary-700 md:h-[calc(100vh-106px)]">
      <div className="flex flex-wrap items-center justify-between gap-3 p-4">
        <div>
          <h1 className="text-foreground text-lg font-semibold">{title}</h1>
          <p className="text-foreground text-xs opacity-80 min-h-4">
            {timeZone && `Times shown in ${timeZone}`}
          </p>
        </div>
        {actions}
      </div>
      <Divider />
      <div className="flex-1 min-h-0 p-2 sm:p-4 md:overflow-y-auto">
        {children}
      </div>
    </div>
  );
}
