import { Chip } from "@heroui/react";
import {
  ChatImageGeneration,
  ChatToolCall,
  ImageAspectRatio,
  ToolCallContent,
  useImageEditor,
  WebFetchToolCall,
  WebSearchToolCall,
} from "hero-next/chat";
import { CircleCheckBigIcon, HammerIcon, TerminalIcon } from "lucide-react";

interface SkillToolInput {
  name: string;
}

interface ExecCommandInput {
  cmd: string;
}

interface WebSearchInput {
  query: string;
}

interface WebFetchInput {
  query?: string;
  url: string;
}

interface ImageGenerationInput {
  prompt?: string;
  aspect_ratio?: ImageAspectRatio;
}

interface ImageGenerationOutput {
  // The media ids of the generated images; the images themselves come with the result media.
  images: string[];
  prompt: string;
}

function parseJSON<T>(text: string): T | null {
  try {
    return JSON.parse(text) as T;
  } catch {
    return null;
  }
}

function ImageGenerationTool({ name, arguments: args, result, media }: ToolCallContent) {
  const input = parseJSON<ImageGenerationInput>(args) ?? {};
  // A failed call carries the error text instead of the output json.
  const output = result === undefined ? undefined : parseJSON<ImageGenerationOutput>(result);
  const error = result !== undefined && !output?.images ? result : undefined;
  const openEditor = useImageEditor((s) => s.openEditor);

  return (
    <ChatImageGeneration
      name={name}
      prompt={output?.prompt ?? input.prompt ?? ""}
      aspectRatio={input.aspect_ratio ?? "1:1"}
      images={output?.images ? (media ?? []) : undefined}
      error={error}
      onSelect={openEditor}
    />
  );
}

function SkillTool({ name, arguments: args }: ToolCallContent) {
  const input = JSON.parse(args) as SkillToolInput;
  return (
    <div className="flex items-center gap-3">
      <CircleCheckBigIcon className="text-success size-3.5 shrink-0" />
      <Chip color="accent">
        <HammerIcon className="text-warning size-3.5" />
        <Chip.Label>{name}</Chip.Label>
      </Chip>
      <p className="text-muted text-xs">{input.name}</p>
    </div>
  );
}

function ExecCommandTool({ name, arguments: args, result }: ToolCallContent) {
  const input = JSON.parse(args) as ExecCommandInput;
  return <ChatToolCall name={name} result={result} cmd={input.cmd} Icon={TerminalIcon} />;
}

function WebSearchTool({ name, arguments: args, result }: ToolCallContent) {
  const input = JSON.parse(args) as WebSearchInput;
  return <WebSearchToolCall name={name} completed={!!result} query={input.query} />;
}

function WebFetchTool({ name, arguments: args, result }: ToolCallContent) {
  const input = JSON.parse(args) as WebFetchInput;
  return <WebFetchToolCall name={name} completed={!!result} query={input.query} url={input.url} />;
}

export function ChatToolCalls({ name, ...props }: ToolCallContent) {
  switch (name) {
    case "web_search":
      return <WebSearchTool name={name} {...props} />;
    case "web_fetch":
      return <WebFetchTool name={name} {...props} />;
    case "skill":
      return <SkillTool name={name} {...props} />;
    case "exec_command":
      return <ExecCommandTool name={name} {...props} />;
    case "image_generation":
      return <ImageGenerationTool name={name} {...props} />;
    default:
      return null;
  }
}
