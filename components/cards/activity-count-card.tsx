import React from "react";
import { Card, CardBody, CardHeader, Divider, Spinner } from "@heroui/react";
import clsx from "clsx";

interface ActivityCountCardProps {
  title: string;
  currentValue: number;
  previousValue: number;
  comparisonLabel: string;
  isLoading: boolean;
  formatValue?: (value: number) => string;
}

export function ActivityCountCard({
  title,
  currentValue,
  previousValue,
  comparisonLabel,
  isLoading,
  formatValue = String,
}: ActivityCountCardProps) {
  const difference = currentValue - previousValue;

  const comparisonText =
    difference === 0
      ? `same as ${comparisonLabel}`
      : `${formatValue(Math.abs(difference))} ${difference > 0 ? "more" : "less"} than ${comparisonLabel}`;

  return (
    <Card className="flex-1 bg-primary-500 border-primary-400 border-2">
      <CardHeader className="flex bg-primary-700">
        <p className="font-semibold">{title}</p>
      </CardHeader>
      <Divider />
      <CardBody className="flex justify-center items-center min-h-16">
        {isLoading ? (
          <Spinner color="white" />
        ) : (
          <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 w-full">
            <p className="text-lg font-semibold">{formatValue(currentValue)}</p>
            <p
              className={clsx(
                "text-sm italic",
                difference > 0 && "text-success-400",
                difference < 0 && "text-danger-400",
              )}
            >
              ({comparisonText})
            </p>
          </div>
        )}
      </CardBody>
    </Card>
  );
}
