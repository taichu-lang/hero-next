import { Chip } from "@heroui/react";
import { Loading } from "hero-next/effects";
import { CircleCheckBigIcon, GlobeIcon, SearchIcon } from "lucide-react";

interface WebToolCallBaseProps {
  name: string;
  Icon: React.ElementType;
  param: string;
  completed?: boolean;
}

function WebToolCallBase({ name, Icon, param, completed = false }: WebToolCallBaseProps) {
  return (
    <div className="flex min-w-0 items-center gap-3">
      {completed ? <CircleCheckBigIcon className="text-success size-3.5 shrink-0" /> : <Loading />}
      <Chip color="accent" className="shrink-0">
        <Icon className="text-muted size-3.5" />
        <Chip.Label>{name}</Chip.Label>
      </Chip>
      <p className="text-muted min-w-0 truncate text-xs" title={param}>
        {param}
      </p>
    </div>
  );
}

interface WebSearchToolCallProps {
  name: string;
  query: string;
  completed?: boolean;
}

export function WebSearchToolCall({ name, completed, query }: WebSearchToolCallProps) {
  return <WebToolCallBase name={name} Icon={SearchIcon} param={query} completed={completed} />;
}

interface WebFetchToolCallProps {
  name: string;
  query?: string;
  url: string;
  completed?: boolean;
}

export function WebFetchToolCall({ name, url, completed = false }: WebFetchToolCallProps) {
  return <WebToolCallBase name={name} Icon={GlobeIcon} param={url} completed={completed} />;
}
