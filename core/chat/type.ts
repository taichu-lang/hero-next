// user: message from user input.
// assistant: message from llm, ex: tool call.
// tool: tool result.
export type Role = "user" | "assistant" | "tool";

export type ChatAlign = "start" | "end" | "stretch";

export interface TextContent {
  type: "text";
  text: string;
}

export interface UsageContent {
  type: "usage";
  input_tokens: number;
  output_tokens: number;
  total_tokens: number;
}

export interface ToolCallContent {
  type: "tool_call";
  id: string;
  name: string;
  arguments: string;
  result?: string; // Assign when the corresponding ToolResultContent is received.
  media?: MediaContent[]; // The media of the result, ex: the images of the image generation tool.
}

export interface ToolResultContent {
  type: "tool_result";
  tool_call_id: string; // mapping to ToolCallContent.id
  name: string;
  result: string;
  media?: MediaContent[];
}

// A media of the user's media library, ex: an attached or generated image. `uri` is the reference
// (raven-file://<id>); `url` is where the client loads it from, signed by the server for a limited time.
export interface MediaContent {
  type: "media";
  media_type: string;
  uri?: string;
  alt?: string;
  // The file name of an uploaded media, ex: an attached document.
  name?: string;
  url?: string;
}

/**
 * A kind of media, named as the input modalities of the models, so a model with "pdf" input takes the media of
 * kind pdf. Markdown is text. Mirrors the server's MediaType.Kind.
 */
export type MediaKind = "image" | "pdf" | "text";

/** The kind of a media type, or undefined for a type of no known kind. */
export function mediaKind(mediaType: string): MediaKind | undefined {
  if (mediaType.startsWith("image/")) {
    return "image";
  }

  switch (mediaType) {
    case "application/pdf":
      return "pdf";
    case "text/markdown":
      return "text";
    default:
      return undefined;
  }
}

const MEDIA_URI_SCHEME = "raven-file://";

/** The media library id of a media reference, or undefined. */
export function MediaID(media: MediaContent): string | undefined {
  return media.uri?.startsWith(MEDIA_URI_SCHEME) ? media.uri.slice(MEDIA_URI_SCHEME.length) : undefined;
}

// The reasoning summary of the model. While streaming, `summary` grows with each llm.reasoning.delta;
// llm.complete delivers the full summary.
export interface ReasoningContent {
  type: "reasoning";
  id: string;
  // Some llm, ex: OpenAI, might only have encrypted content, no summary.
  summary?: string;
}

export type MessageContent =
  TextContent | UsageContent | ToolCallContent | ToolResultContent | ReasoningContent | MediaContent;

export interface Message {
  id: string;
  role: Role;
  contents: MessageContent[];
}

// Key fields:
// npx skills add <source> --skill <name>
export type Skill = {
  name: string;
  description: string;
  source: string;
  version?: string;
  installation?: string;
};

export function CollectMessageContents(message: Message): string {
  return (
    message.contents
      .filter((content) => content.type === "text")
      // The quoted selections are context, not what the user wrote.
      .map((content) => (message.role === "user" ? parseSelections(content.text).text : content.text))
      .join("")
  );
}

const LEADING_SELECTION = /^\s*<selection>([\s\S]*?)<\/selection>/;

/**
 * Splits the `<selection>…</selection>` blocks the server prepends to a sent user message from the text the
 * user typed: `<selection>A</selection><selection>B</selection>\ntext` → `{ selections: [A, B], text }`.
 */
export function parseSelections(raw: string): { selections: string[]; text: string } {
  const selections: string[] = [];
  let rest = raw;
  for (let match = LEADING_SELECTION.exec(rest); match; match = LEADING_SELECTION.exec(rest)) {
    selections.push(match[1]);
    rest = rest.slice(match[0].length);
  }
  return { selections, text: selections.length > 0 ? rest.replace(/^\s*\n/, "") : raw };
}

/**
 * The text of the messages, in order, ex: what the copy action puts on the clipboard.
 */
export function CollectMessagesText(messages: Message[]): string {
  return messages.map(CollectMessageContents).filter(Boolean).join("\n\n");
}

export type TurnStatus = "running" | "done" | "failed" | "interrupted";

export interface AnnotationEvidence {
  id: string;
  url: string;
  title: string;
  content: string;
}

// One turn is everything the agent produced for one user input: the user message(s) plus every
// assistant message of all iterations (reasoning, tool calls, text). The message list rendering
// is turn-based; messages inside a turn keep their own bubbles.
export interface Turn {
  conversation_id: string;
  turn_seq: number;
  status: TurnStatus;
  tokens_used: number;
  iterations: number;
  created_at: number;
  updated_at: number;
  messages: Message[];
  annotations: AnnotationEvidence[];
}

// {@ Arguments of QuestionTool
interface QuestionOption {
  label: string;
  description: string;
}

interface Question {
  id: string;
  header: string;
  question: string;
  options: QuestionOption[];
}

export interface QuestionToolArgs {
  questions: Question[];
}
// @}

// A tool call the agent paused on, waiting for the user's answer (human-in-the-loop).
export interface HumanConfirmation {
  id: string;
  name: string;
  arguments: QuestionToolArgs;
}

export function getTurnKey(turn: Turn): string {
  return `${turn.conversation_id}-${turn.turn_seq}`;
}

// A tool call card renders a call and its result together, but the protocol delivers them as separate
// contents: ToolCallContent on an assistant message, ToolResultContent on a later tool message. These helpers
// attach each result to the call with the matching id.

/**
 * Attach every ToolResultContent to the ToolCallContent with the matching id, and drop the merged tool-result
 * contents — along with any message left empty — from the list. A result without a matching call is kept as-is.
 */
export function MergeToolCallResults<M extends Message>(messages: M[]): M[] {
  const calls = new Set<string>();
  const results = new Map<string, ToolResultContent>();
  for (const message of messages) {
    for (const content of message.contents) {
      if (content.type === "tool_call") {
        calls.add(content.id);
      } else if (content.type === "tool_result" && !results.has(content.tool_call_id)) {
        results.set(content.tool_call_id, content);
      }
    }
  }

  if (results.size === 0) {
    return messages;
  }

  return messages.flatMap((message): M[] => {
    const contents = message.contents.flatMap((content): MessageContent[] => {
      if (content.type === "tool_call") {
        const result = results.get(content.id);
        return result === undefined || content.result !== undefined
          ? [content]
          : [{ ...content, result: result.result, media: result.media }];
      }
      // Drop the result only when its call is in the list and therefore carries it now.
      if (content.type === "tool_result" && calls.has(content.tool_call_id)) {
        return [];
      }
      return [content];
    });

    return contents.length === 0 ? [] : [{ ...message, contents } as M];
  });
}

/**
 * The streaming variant of MergeToolCallResults: attach newly arrived results to the matching calls already in
 * the list. Returns null when no call matched, so the caller can skip the state update.
 */
export function ApplyToolCallResults<M extends Message>(
  messages: M[],
  results: ToolResultContent[],
): M[] | null {
  if (results.length === 0) {
    return null;
  }

  const pending = new Map(results.map((content) => [content.tool_call_id, content]));

  let changed = false;
  const next = messages.map((message) => {
    // Keep the identity of untouched messages, so the virtualized list does not re-render them.
    if (!message.contents.some((content) => content.type === "tool_call" && pending.has(content.id))) {
      return message;
    }

    return {
      ...message,
      contents: message.contents.map((content) => {
        if (content.type === "tool_call" && content.result === undefined) {
          const result = pending.get(content.id);
          if (result !== undefined) {
            changed = true;
            return { ...content, result: result.result, media: result.media };
          }
        }
        return content;
      }),
    } as M;
  });

  return changed ? next : null;
}

/**
 * The aspect ratios of image generation, as "W:H".
 */
export const IMAGE_ASPECT_RATIOS = ["1:1", "4:3", "3:2", "16:9", "3:4", "2:3", "9:16"] as const;

export type ImageAspectRatio = (typeof IMAGE_ASPECT_RATIOS)[number];

/** Trades the quality of a generated image for the time it takes, "low" being the fastest. */
export type ImageQuality = "low" | "medium" | "high";
