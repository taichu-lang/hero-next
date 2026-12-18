"use client";

import { Alert } from "@heroui/react";
import type { ComponentProps, ReactNode } from "react";

const STATUS = {
  info: "accent",
  tip: "success",
  warn: "warning",
  danger: "danger",
} as const satisfies Record<string, ComponentProps<typeof Alert>["status"]>;

export interface CalloutProps {
  type?: keyof typeof STATUS;
  title?: string;
  children: ReactNode;
}

export function Callout({ type = "info", title, children }: CalloutProps) {
  return (
    <Alert status={STATUS[type]} className="my-5">
      <Alert.Indicator />
      <Alert.Content>
        {title && <Alert.Title>{title}</Alert.Title>}
        {/* Not Alert.Description: MDX children are paragraphs, which cannot nest in its <span>. */}
        <div className="alert__description">{children}</div>
      </Alert.Content>
    </Alert>
  );
}
