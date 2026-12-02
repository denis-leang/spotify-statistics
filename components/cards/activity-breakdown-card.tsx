"use client";

import React from "react";
import { Card, CardHeader, CardBody, Divider } from "@heroui/react";

import { ActivityTabs, ActivityTab } from "../tabs/activity-tabs";

interface ActivityBreakdownCardProps {
  title: string;
  tabs: ActivityTab[];
}

export function ActivityBreakdownCard({
  title,
  tabs,
}: ActivityBreakdownCardProps) {
  return (
    <Card className="flex-1 bg-primary-500 border-primary-400 border-2">
      <CardHeader className="flex bg-primary-700">
        <p className="font-semibold">{title}</p>
      </CardHeader>
      <Divider />
      <CardBody className="p-0">
        <ActivityTabs
          contentClassName="flex w-full items-center justify-center"
          tabs={tabs}
        />
      </CardBody>
    </Card>
  );
}
