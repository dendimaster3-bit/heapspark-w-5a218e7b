import type { ChatState } from "@/lib/chat-widget-types";
import { MessageRow } from "./helpers";

export function Transcript({ state }: { state: ChatState }) {
  return (
    <>
      {state.hasMoreHistory && (
        <button
          onClick={() => {}}
          disabled={state.historyLoading}
          className="w-full text-center text-xs text-muted-foreground hover:text-foreground py-1"
        >
          {state.historyLoading ? "Loading..." : "Load earlier messages"}
        </button>
      )}
      {(state.messages || []).map((msg) => (
        <MessageRow key={msg.id} msg={msg} />
      ))}
      {state.agentTyping && (
        <div className="flex justify-start">
          <div className="rounded-lg bg-muted px-3 py-2 text-sm">
            <span className="animate-pulse">●●●</span>
          </div>
        </div>
      )}
    </>
  );
}
