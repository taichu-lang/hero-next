"use client";

import { Button, Popover, Typography } from "@heroui/react";
import { cn } from "@heroui/styles";
import {
  ChatMediaList,
  ChatReasoning,
  ChatReasoningStream,
  ChatSelectionListView,
  MediaContent,
  Message,
  MessageBubble,
  parseSelections,
  Turn,
  TurnBubble,
  TurnBubbleMetadata,
  TurnContextProvider,
  useImageEditor,
  useTurnContext,
} from "hero-next/chat";
import { useMobile } from "hero-next/hooks/useMobile";
import { LinkIcon } from "hero-next/icons/Link";
import { HoverPopover } from "hero-next/layout";
import { HammerIcon } from "lucide-react";
import { memo, useEffect } from "react";
import { Streamdown } from "streamdown";
import { useAnnotationListView } from "./AnnotationListView";
import { ChatToolCalls } from "./ChatToolCalls";

/**
 * One turn: everything the agent did for one user input.
 *
 * The messages are grouped and each group is one ChatMessage with its own metadata: every user
 * message has one (copy that message), while all the assistant messages of the turn share a
 * single one at the end (copy the whole reply), shown once the turn is settled.
 */
export const ChatTurn = memo(function ChatTurn({
  turn,
  draft = null,
}: {
  turn: Turn;

  /**
   * The assistant message still being generated; only meaningful while running.
   */
  draft?: Message | null;
}) {
  const messages = turn.messages;
  const firstAssistant = messages.findIndex((m) => m.role !== "user");
  const separator = firstAssistant === -1 ? messages.length : firstAssistant;
  const assistants = messages.slice(separator);

  return (
    <TurnContextProvider turn={turn}>
      {messages.slice(0, separator).map((m) => (
        <UserMessage key={m.id} message={m} />
      ))}

      {/* Immutable assistant messages. */}
      {assistants.length > 0 && (
        <TurnBubble role="assistant" messages={assistants}>
          {assistants.map((m) => (
            <AssistantContents key={m.id} message={m} />
          ))}

          {turn.status !== "running" && (
            <TurnBubbleMetadata enableTurnInfo={true}>
              <AnnotationSourcesAction />
            </TurnBubbleMetadata>
          )}
        </TurnBubble>
      )}

      {draft && <AssistantContents message={draft} streaming />}
    </TurnContextProvider>
  );
});

function UserMessage({ message }: { message: Message }) {
  // Mobile has native text-selection actions, so the copy button is redundant there.
  const isMobile = useMobile();
  const media = message.contents.filter((c): c is MediaContent => c.type === "media");
  // The texts the user quoted come back as `<selection>` blocks ahead of what they typed. They are split off
  // with parseSelections (a regular expression) rather than rendered as a Streamdown custom tag like `skill`:
  // - A selection's body is markdown copied from a reply. Markdown parses inside the tag, so a blank line or a
  //   list line ends the paragraph and the tag with it, and the next selections leak into the message.
  //   `skill` only has attributes, so it is not affected.
  // - The selections are shown as one ChatSelectionList above the bubble. A tag component renders each tag
  //   by itself, inside the bubble, and gets rendered nodes rather than the plain text the list needs.
  // - The copy action reads the raw text, so it has to strip the tags with the same parser anyway.
  const texts = message.contents.flatMap((c) => (c.type === "text" ? [parseSelections(c.text)] : []));
  const selections = texts.flatMap((t) => t.selections);

  return (
    <TurnBubble role="user" messages={[message]}>
      {media.length > 0 && (
        <div className="flex flex-wrap justify-end gap-2">
          <ChatMediaList media={media} className="max-h-48 w-40" />
        </div>
      )}
      {selections.length > 0 && (
        <div className="flex justify-end">
          <ChatSelectionListView selections={selections} placement="top-end" />
        </div>
      )}
      <MessageBubble variant="filled" radius="lg" data-role="user" data-message-id={message.id}>
        {texts.map((t, idx) => (t.text ? <Markdown key={`${message.id}-${idx}`}>{t.text}</Markdown> : null))}
      </MessageBubble>
      <TurnBubbleMetadata reveal="hover" enableCopy={!isMobile} />
    </TurnBubble>
  );
}

function AssistantContents({ message, streaming = false }: { message: Message; streaming?: boolean }) {
  const { id, contents } = message;
  const openEditor = useImageEditor((s) => s.openEditor);
  // The images of the image model come as one assistant message; they are shown together.
  const media = contents.filter((c): c is MediaContent => c.type === "media");
  const firstMedia = contents.findIndex((c) => c.type === "media");
  return contents.map((c, idx) => {
    switch (c.type) {
      case "media":
        return idx === firstMedia ? (
          <ChatMediaList key={`${id}-media`} media={media} className="w-80" onSelect={openEditor} />
        ) : null;

      case "text":
        return (
          <MessageBubble key={`${id}-${idx}`} data-role="assistant" data-message-id={id}>
            <Markdown isAnimating={streaming}>{c.text}</Markdown>
          </MessageBubble>
        );

      case "reasoning":
        return streaming ? (
          <ChatReasoningStream key={c.id}>
            {/* Show reasoning animation even if summary is none. */}
            {c.summary && <Markdown isAnimating>{c.summary}</Markdown>}
          </ChatReasoningStream>
        ) : (
          c.summary && (
            <ChatReasoning key={c.id}>
              <Markdown>{c.summary}</Markdown>
            </ChatReasoning>
          )
        );

      case "tool_call":
        return <ChatToolCalls key={c.id} {...c} />;

      default:
        return null;
    }
  });
}

function Markdown({ children, isAnimating }: { children: string; isAnimating?: boolean }) {
  return (
    <Streamdown
      controls={false}
      linkSafety={{ enabled: false }}
      isAnimating={isAnimating}
      // Heading overrides replace streamdown's own heading components, so heading rhythm is set here
      // and not inherited: room above (section break), tight below (title belongs to its content).
      // Code blocks opt out of streamdown's default line numbers — the counter classes only render
      // once its dist is scanned (see hero-next core/styles/base.css @source), and chat code reads
      // cleaner without them, like HeroUI prose code.
      lineNumbers={false}
      allowedTags={{
        // id, name are default tags.
        skill: ["source"],
        source: [],
      }}
      components={{
        h1: ({ children, ref, className }) => (
          <Typography type="h1" ref={ref} className={cn(className, "mt-8 mb-3 text-2xl")} data-markdown="h1">
            {children}
          </Typography>
        ),
        h2: ({ children, ref, className }) => (
          <Typography type="h2" ref={ref} className={cn(className, "mt-6 mb-2 text-xl")} data-markdown="h2">
            {children}
          </Typography>
        ),
        h3: ({ children, ref, className }) => (
          <Typography type="h3" ref={ref} className={cn(className, "mt-6 mb-2 text-lg")} data-markdown="h3">
            {children}
          </Typography>
        ),
        // _temp5: `key` is not a prop.
        p: ({ children, ref, className }) => (
          <Typography type="body-sm" ref={ref} className={className} data-markdown="p">
            {children}
          </Typography>
        ),
        skill: ({ name, source }) => {
          return (
            <a
              href={source as string}
              className="text-warning hover:outline-warning mx-1 inline-flex items-center gap-0.5 rounded-full px-1.5 -outline-offset-1 hover:outline"
              target="_blank"
            >
              <HammerIcon className="size-3.5" />
              {name as string}
            </a>
          );
        },
        source: ({ id }) => <AnnotationSource id={id as string} />,
      }}
    >
      {children}
    </Streamdown>
  );
}

function AnnotationSource({ id }: { id: string }) {
  const {
    turn: { annotations },
    addAcceptedSource,
  } = useTurnContext();

  useEffect(() => {
    addAcceptedSource(id);
  }, [addAcceptedSource, id]);

  if (!annotations || annotations.length === 0) {
    return null;
  }

  const source = annotations.find((a) => a.id === id);
  if (!source) {
    return null;
  }

  const title = source.title || new URL(source.url).host;

  return (
    <HoverPopover
      trigger={
        <a
          href={source.url}
          target="_blank"
          className="bg-default mr-0.5 inline-block max-w-20 truncate rounded-full px-2 py-px align-middle text-xs font-normal"
        >
          {title}
        </a>
      }
      className="max-w-xs hover:cursor-pointer"
      placement="bottom left"
    >
      <a href={source.url} target="_blank" autoFocus={false}>
        <Popover.Heading>{title}</Popover.Heading>
        {source.content && <p className="text-muted line-clamp-6 pt-2 text-sm">{source.content}</p>}
      </a>
    </HoverPopover>
  );
}

export function AnnotationSourcesAction() {
  const { setOpen, setAnnotations, setAccepted } = useAnnotationListView();
  const {
    turn: { annotations },
    acceptedSources,
  } = useTurnContext();

  if (annotations.length === 0) {
    return null;
  }

  const handleOpen = () => {
    setOpen(true);
    setAnnotations(annotations);
    setAccepted(acceptedSources);
  };

  return (
    <Button onClick={handleOpen} variant="ghost" size="sm" isIconOnly>
      <LinkIcon className="text-muted size-4 -rotate-45" />
    </Button>
  );
}
