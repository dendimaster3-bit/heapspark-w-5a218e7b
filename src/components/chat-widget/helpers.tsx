import type { ChatAttachment, ChatMessage } from "@/lib/chat-widget-types";

export const mediaKind = (u: string) =>
  /\.(mp4|mov|webm)(\?|$)/i.test(u)
    ? "video"
    : /\.(mp3|m4a|wav|ogg)(\?|$)/i.test(u)
      ? "audio"
      : /\.(png|jpe?g|gif|webp|heic)(\?|$)/i.test(u)
        ? "image"
        : "file";

export function formatTime(iso: string) {
  try {
    const d = new Date(iso);
    return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  } catch {
    return "";
  }
}

export function MessageRow({ msg }: { msg: ChatMessage }) {
  const isOut = msg.direction === "outbound";
  const isSys = msg.direction === "system";
  return (
    <div className={`flex ${isOut ? "justify-end" : "justify-start"}`}>
      <div
        className={`max-w-[80%] rounded-lg px-3 py-2 text-sm ${
          isOut
            ? "bg-primary text-primary-foreground"
            : isSys
              ? "bg-muted text-muted-foreground text-center text-xs"
              : "bg-muted text-foreground"
        } ${msg.status === "failed" ? "border border-destructive" : ""} ${msg.status === "pending" ? "opacity-60" : ""}`}
      >
        {msg.body}
        {(msg.attachments || []).map((url) => {
          const kind = mediaKind(url);
          if (kind === "image")
            return (
              <img
                key={url}
                src={url}
                alt=""
                className="mt-1 max-w-full rounded"
              />
            );
          if (kind === "video")
            return (
              <video
                key={url}
                src={url}
                controls
                className="mt-1 max-w-full rounded"
              />
            );
          if (kind === "audio")
            return (
              <audio key={url} src={url} controls className="mt-1 w-full" />
            );
          return (
            <a
              key={url}
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              className="block mt-1 text-xs underline"
            >
              📎 {url.split("/").pop()}
            </a>
          );
        })}
        <div className="mt-0.5 text-[10px] opacity-60">
          {formatTime(msg.dateAdded)}
        </div>
      </div>
    </div>
  );
}

export function AttachmentChips({
  attachments,
  onRemove,
}: {
  attachments: ChatAttachment[];
  onRemove: (id: string) => void;
}) {
  if (!attachments.length) return null;
  return (
    <div className="mb-1 flex flex-wrap gap-1">
      {attachments.map((a) => (
        <span
          key={a.id}
          className={`flex items-center gap-1 rounded-full px-2 py-0.5 text-xs ${
            a.status === "failed"
              ? "bg-destructive/20 text-destructive"
              : "bg-muted"
          }`}
        >
          {a.name}
          {a.status === "uploading" && (
            <span className="animate-pulse">
              {Math.round(a.progress * 100)}%
            </span>
          )}
          {a.status === "failed" && <span>{a.failureText}</span>}
          {a.status !== "uploaded" && (
            <button onClick={() => onRemove(a.id)} className="ml-1">
              ✕
            </button>
          )}
        </span>
      ))}
    </div>
  );
}
