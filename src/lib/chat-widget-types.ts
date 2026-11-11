export type ChatMessage = {
  id: string;
  body: string;
  direction: "inbound" | "outbound" | "system";
  status: "pending" | "sent" | "failed";
  dateAdded: string;
  attachments?: string[];
};

export type ChatAttachment = {
  id: string;
  name: string;
  status: "uploading" | "uploaded" | "failed";
  progress: number;
  url?: string;
  failureText?: string;
};

export type ChatState = {
  isOpen: boolean;
  isPanelOpen: boolean;
  config: any;
  messages: ChatMessage[];
  hasMoreHistory: boolean;
  historyLoading: boolean;
  agentTyping: boolean;
  unreadCount: number;
  canSend: boolean;
  sendBlockedUntil: string | null;
  captchaRequired: boolean;
  captchaStatusMessage: string | null;
  rateLimited: boolean;
  connection: "idle" | "connecting" | "connected" | "reconnecting" | "offline";
  showContactForm: boolean;
  feedbackRequested: boolean;
  feedbackSubmitted: boolean;
  ended: boolean;
  endedReason: string | null;
  contactFormSubmitted: boolean;
  requestState: "idle" | "in_progress" | "completed";
  error: { message: string; field?: string } | null;
  awaitingChatTypeSelection: boolean;
  activeChatType: "liveChat" | "emailChat" | null;
  attachments: ChatAttachment[];
};

export type ChatClient = {
  subscribe: (cb: (state: ChatState) => void) => () => void;
  setPanelOpen: (open: boolean) => void;
  open: () => Promise<void>;
  close: () => void;
  reset: () => void;
  sendMessage: (msg: { text: string; attachments?: string[] }) => Promise<void>;
  sendFeedback: (type: "positive" | "negative") => void;
  restartConversation: () => void;
  setActiveChatType: (type: "liveChat" | "emailChat" | null) => void;
  submitContactForm: (data: Record<string, any>) => Promise<void>;
  uploadAttachment: (file: File) => Promise<void>;
  removeAttachment: (id: string) => void;
  loadOlderMessages: () => Promise<void>;
  setCaptchaAnchor: (el: HTMLElement | null) => void;
};

export type ContactField = {
  value: string;
  label: string;
  placeholder?: string;
  required?: boolean;
  dataType?: "TEXT" | "TEXTAREA" | "PHONE" | "EMAIL" | string;
};
