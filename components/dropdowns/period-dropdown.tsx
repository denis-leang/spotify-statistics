import React from "react";
import {
  Dropdown,
  DropdownTrigger,
  DropdownMenu,
  DropdownItem,
  Button,
  SharedSelection,
} from "@heroui/react";

import { ChevronDownIcon } from "../icons/general-icons";

interface DropdownItemProps {
  key: string;
  label: string;
}

interface PeriodDropdownProps {
  items: DropdownItemProps[];
  selectedKey: string;
  onSelectionChange: (key: string) => void;
}

export default function PeriodDropdown({
  items,
  selectedKey,
  onSelectionChange,
}: PeriodDropdownProps) {
  const selectedLabel =
    items.find((item) => item.key === selectedKey)?.label ?? selectedKey;

  const handleSelectionChange = (keys: SharedSelection) => {
    const [key] = Array.from(keys);

    if (key !== undefined) onSelectionChange(String(key));
  };

  return (
    <Dropdown classNames={{ content: "bg-primary-400" }}>
      <DropdownTrigger>
        <Button
          className="bg-primary-500 border-primary-400 hover:bg-primary-300 text-foreground"
          endContent={<ChevronDownIcon className="text-small" />}
          size="lg"
          variant="bordered"
        >
          {selectedLabel}
        </Button>
      </DropdownTrigger>
      <DropdownMenu
        disallowEmptySelection
        aria-label="Select a period"
        className="max-h-80 overflow-y-auto"
        items={items}
        selectedKeys={new Set([selectedKey])}
        selectionMode="single"
        variant="bordered"
        onSelectionChange={handleSelectionChange}
      >
        {(item) => (
          <DropdownItem key={item.key} className="hover:bg-primary-500">
            {item.label}
          </DropdownItem>
        )}
      </DropdownMenu>
    </Dropdown>
  );
}
