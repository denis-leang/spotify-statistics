"use client";

import React from "react";
import { Card, CardHeader, CardBody, Divider, Spinner } from "@heroui/react";

import ListeningCalendarChart from "../charts/listening-calendarchart";

interface TrendsCalendarCardProps {
  title: string;
  data: Array<{
    day: string;
    value: number;
  }>;
  year: number;
  isLoading: boolean;
}

export function TrendsCalendarCard({
  title,
  data,
  year,
  isLoading,
}: TrendsCalendarCardProps) {
  return (
    <Card className="flex-1 bg-primary-500 border-primary-400 border-2">
      <CardHeader className="flex bg-primary-700">
        <p className="font-semibold">{title}</p>
      </CardHeader>
      <Divider />
      <CardBody className="p-0">
        <div className="w-full pt-6 overflow-x-auto">
          {isLoading ? (
            <div className="h-[250px] flex items-center justify-center">
              <Spinner color="white" />
            </div>
          ) : (
            <ListeningCalendarChart
              className="w-full min-w-[720px] h-[250px]"
              data={data}
              year={year}
            />
          )}
        </div>
      </CardBody>
    </Card>
  );
}
