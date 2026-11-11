import { useEffect, useRef, useState } from "react";
import { chatWidgetConfig } from "@/lib/chat-widget-config";
import { chatWidgetCopy } from "@/lib/chat-widget-copy";
import type { ChatClient, ChatState } from "@/lib/chat-widget-types";
import { AttachmentChips } from "./chat-widget/helpers";
import { ContactForm } from "./chat-widget/ContactForm";
import { Transcript } from "./chat-widget/Transcript";

let corePromise: Promise<any> | null = null;
const loadChatCore = (url: string) =>
  (corePromise ??= import(/* @vite-ignore */ url));

export default function ChatWidget() {
  const [state, setState] = useState<ChatState | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [text, setText] = useState("");
  const chatRef = useRef<ChatClient | null>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const openIntentRef = useRef(false);

  useEffect(() => {
    let unsub: (() => void) | null = null;
    let cancelled = false;

    loadChatCore(chatWidgetConfig.coreUrl)
      .then((mod) => {
        if (cancelled) return;
        const createChatClient =
          mod.createChatClient || mod.default?.createChatClient;
        if (!createChatClient) {
          console.error("Chat core: createChatClient not found");
          return;
        }
        const chat = createChatClient({
          locationId: chatWidgetConfig.locationId,
          widgetId: chatWidgetConfig.chatWidgetId,
          marketplaceUrl: chatWidgetConfig.marketplaceUrl,
          source: chatWidgetConfig.source,
        }) as ChatClient;
        chatRef.current = chat;
        unsub = chat.subscribe((s: ChatState) => {
          setState(s);
          if (typeof s.isPanelOpen === "boolean") {
            setIsOpen(s.isPanelOpen);
          }
        });
        // Pre-warm the core by fetching widget config
        chat.open().catch((err: unknown) => {
          console.warn("Chat prewarm:", err);
        });
        if (openIntentRef.current) {
          openIntentRef.current = false;
          setIsOpen(true);
          chat.setPanelOpen(true);
        }
      })
      .catch((err) => {
        console.error("Failed to load chat core module:", err);
      });

    return () => {
      cancelled = true;
      if (unsub) unsub();
      chatRef.current?.close();
    };
  }, []);

  useEffect(() => {
    if (panelRef.current && chatRef.current) {
      chatRef.current.setCaptchaAnchor(panelRef.current);
    }
  }, [isOpen]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [state?.messages?.length, state?.agentTyping]);

  const openPanel = () => {
    setIsOpen(true);
    if (!chatRef.current) {
      openIntentRef.current = true;
      return;
    }
    chatRef.current.setPanelOpen(true);
    chatRef.current.open().catch(() => {});
  };

  const closePanel = () => {
    setIsOpen(false);
    chatRef.current?.setPanelOpen(false);
  };

  const handleSend = async () => {
    if (!chatRef.current || !state) return;
    const uploading = (state.attachments || []).some(
      (a) => a.status === "uploading",
    );
    const ready = (state.attachments || [])
      .filter((a) => a.status === "uploaded")
      .map((a) => a.url)
      .filter((u): u is string => typeof u === "string");
    if (state.canSend && !uploading && (text.trim() || ready.length)) {
      const msg = text.trim();
      setText("");
      await chatRef.current.sendMessage({ text: msg, attachments: ready });
    }
  };

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || !chatRef.current) return;
    for (const f of Array.from(files)) {
      await chatRef.current.uploadAttachment(f);
    }
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleQuickReply = (label: string) => {
    setText(label);
    handleSend();
  };

  const handleContactSubmit = async (
    values: Record<string, string>,
    consentGiven: boolean,
  ) => {
    if (!chatRef.current || !state) return;
    const fields: { value: string }[] = state.config?.contactForm?.fields || [];
    const payload = Object.fromEntries(
      fields.map((f) => [f.value, values[f.value] ?? ""]),
    );
    await chatRef.current.submitContactForm({ ...payload, consentGiven });
  };

  // ---- Render ----

  if (!state) {
    return (
      <div className="fixed bottom-5 right-5 z-[60] flex flex-col items-end gap-2">
        <button
          onClick={() => {
            setIsOpen(true);
            openIntentRef.current = true;
          }}
          className="flex h-14 w-14 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg transition-transform hover:scale-110 focus:outline-hidden focus:ring-2 focus:ring-ring"
          aria-label="Open chat"
        >
          <span className="text-xl">💬</span>
        </button>
        <div className="rounded-lg border bg-card px-3 py-2 text-sm text-card-foreground shadow-lg max-w-[200px]">
          {chatWidgetCopy.teaser}
        </div>
      </div>
    );
  }

  const cfg = state.config || {};
  const liveCfg = cfg.liveChat || {};
  const attachmentsCfg = liveCfg.attachments || {};
  const showComposer =
    state.activeChatType === "liveChat" &&
    !state.feedbackRequested &&
    !state.ended &&
    !state.showContactForm;

  return (
    <>
      {/* Launcher */}
      <div className="fixed bottom-5 right-5 z-[60] flex flex-col items-end gap-2">
        {state.unreadCount > 0 && !isOpen && (
          <span className="rounded-full bg-primary text-primary-foreground text-xs font-bold px-2 py-0.5">
            {state.unreadCount}
          </span>
        )}
        <button
          onClick={isOpen ? closePanel : openPanel}
          className="flex h-14 w-14 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg transition-transform hover:scale-110 focus:outline-hidden focus:ring-2 focus:ring-ring"
          aria-label={isOpen ? "Close chat" : "Open chat"}
        >
          <span className="text-xl">{isOpen ? "✕" : "💬"}</span>
        </button>
        {!isOpen && (
          <div className="rounded-lg border bg-card px-3 py-2 text-sm text-card-foreground shadow-lg max-w-[200px]">
            {chatWidgetCopy.teaser}
          </div>
        )}
      </div>

      {/* Panel */}
      <div
        ref={panelRef}
        className="fixed bottom-20 right-5 z-[60] flex h-[min(640px,calc(100dvh-7rem))] w-[min(380px,calc(100vw-2.5rem))] flex-col overflow-hidden rounded-xl border bg-card shadow-2xl"
        style={{ display: isOpen ? "flex" : "none" }}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b px-4 py-3 bg-primary text-primary-foreground">
          <div>
            <h3 className="font-semibold text-sm">{chatWidgetCopy.heading}</h3>
            <p className="text-xs opacity-80">{chatWidgetCopy.subHeading}</p>
          </div>
          <button
            onClick={closePanel}
            className="text-lg leading-none opacity-80 hover:opacity-100"
          >
            ✕
          </button>
        </div>

        {/* Body */}
        <div className="flex flex-1 flex-col min-h-0">
          {/* Awaiting type selection */}
          {state.awaitingChatTypeSelection && (
            <div className="flex flex-1 flex-col items-center justify-center gap-3 p-4 text-center">
              <p className="text-sm text-muted-foreground">
                Choose how you'd like to chat:
              </p>
              <div className="flex gap-2">
                <button
                  onClick={() => chatRef.current?.setActiveChatType("liveChat")}
                  className="rounded-lg border px-4 py-2 text-sm hover:bg-accent"
                >
                  Live Chat
                </button>
                <button
                  onClick={() =>
                    chatRef.current?.setActiveChatType("emailChat")
                  }
                  className="rounded-lg border px-4 py-2 text-sm hover:bg-accent"
                >
                  Email
                </button>
              </div>
            </div>
          )}

          {/* Email chat */}
          {state.activeChatType === "emailChat" && (
            <div className="flex-1 overflow-y-auto p-4">
              <ContactForm state={state} onSubmit={handleContactSubmit} />
            </div>
          )}

          {/* Live chat */}
          {state.activeChatType === "liveChat" && (
            <>
              {(state.connection === "reconnecting" ||
                state.connection === "offline") && (
                <div className="border-b px-3 py-1.5 text-xs text-center text-muted-foreground bg-muted">
                  {state.connection === "reconnecting"
                    ? "Reconnecting..."
                    : "Connection lost"}
                </div>
              )}

              <div
                ref={scrollRef}
                className="flex-1 min-h-0 overflow-y-auto px-3 py-3 space-y-2"
              >
                <Transcript state={state} />
              </div>

              {/* Quick replies */}
              {state.messages?.length === 0 &&
                chatWidgetCopy.quickReplies.length > 0 && (
                  <div className="flex flex-wrap gap-2 px-3 pb-2">
                    {chatWidgetCopy.quickReplies.map((qr) => (
                      <button
                        key={qr.label}
                        onClick={() => handleQuickReply(qr.label)}
                        className="rounded-full border px-3 py-1 text-xs hover:bg-accent"
                      >
                        {qr.label}
                      </button>
                    ))}
                  </div>
                )}

              {/* Feedback requested */}
              {state.feedbackRequested && !state.feedbackSubmitted && (
                <div className="border-t px-3 py-2 text-center">
                  <p className="text-xs text-muted-foreground mb-2">
                    {liveCfg.feedbackMessage || "How did we do?"}
                  </p>
                  <div className="flex justify-center gap-3">
                    <button
                      onClick={() => chatRef.current?.sendFeedback("positive")}
                      className="text-xl"
                    >
                      👍
                    </button>
                    <button
                      onClick={() => chatRef.current?.sendFeedback("negative")}
                      className="text-xl"
                    >
                      👎
                    </button>
                  </div>
                </div>
              )}

              {/* Feedback submitted */}
              {state.feedbackSubmitted && (
                <div className="border-t px-3 py-2 text-center text-xs text-muted-foreground">
                  {liveCfg.feedbackNote || "Thanks for your feedback!"}
                  <button
                    onClick={() => chatRef.current?.restartConversation()}
                    className="mt-1 text-xs underline"
                  >
                    Start new chat
                  </button>
                </div>
              )}

              {/* Ended */}
              {state.ended &&
                !state.feedbackRequested &&
                !state.feedbackSubmitted && (
                  <div className="border-t px-3 py-2 text-center text-xs text-muted-foreground">
                    <button
                      onClick={() => chatRef.current?.restartConversation()}
                      className="underline"
                    >
                      Start new chat
                    </button>
                  </div>
                )}

              {/* Mid-chat contact form */}
              {state.showContactForm && (
                <div className="border-t p-3">
                  <ContactForm
                    state={state}
                    onSubmit={handleContactSubmit}
                    variant="inline"
                  />
                </div>
              )}

              {/* Composer */}
              {showComposer && (
                <div className="border-t p-2">
                  <AttachmentChips
                    attachments={state.attachments || []}
                    onRemove={(id) => chatRef.current?.removeAttachment(id)}
                  />
                  {state.captchaRequired && (
                    <div className="mb-1 text-xs text-muted-foreground text-center">
                      {state.captchaStatusMessage ||
                        "Please complete the captcha."}
                    </div>
                  )}
                  <div className="flex items-end gap-2">
                    {attachmentsCfg.enabled && (
                      <>
                        <input
                          ref={fileInputRef}
                          type="file"
                          multiple
                          accept={(attachmentsCfg.acceptedTypes || []).join(
                            ",",
                          )}
                          onChange={handleFileSelect}
                          className="hidden"
                        />
                        <button
                          onClick={() => fileInputRef.current?.click()}
                          disabled={
                            (state.attachments || []).length >=
                            (attachmentsCfg.maxFiles || 5)
                          }
                          className="rounded-lg p-1.5 text-muted-foreground hover:bg-accent disabled:opacity-30"
                          aria-label="Attach file"
                        >
                          📎
                        </button>
                      </>
                    )}
                    <textarea
                      value={text}
                      onChange={(e) => setText(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" && !e.shiftKey) {
                          e.preventDefault();
                          handleSend();
                        }
                      }}
                      placeholder="Type a message..."
                      rows={1}
                      className="flex-1 resize-none rounded-lg border border-input bg-background px-3 py-2 text-sm"
                      disabled={!state.canSend || state.captchaRequired}
                    />
                    <button
                      onClick={handleSend}
                      disabled={
                        !state.canSend || state.captchaRequired || !text.trim()
                      }
                      className="rounded-lg bg-primary px-3 py-2 text-sm text-primary-foreground disabled:opacity-50"
                    >
                      Send
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </>
  );
}
