"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { apiRequest } from "@/lib/api";

interface FeedbackMessage {
  id: number;
  feedbackId: number;
  senderId: string;
  senderName: string;
  senderRole: string;
  message: string;
  createdAt: string;
}

interface FeedbackConversationProps {
  feedbackId: number;
  isAdmin: boolean;
}

export default function FeedbackConversation({
  feedbackId,
  isAdmin,
}: FeedbackConversationProps) {
  const [messages, setMessages] = useState<FeedbackMessage[]>([]);
  const [message, setMessage] = useState("");
  const [isClosed, setIsClosed] = useState(false);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [closing, setClosing] = useState(false);
  const [error, setError] = useState("");

  const loadConversation = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const data = await apiRequest<FeedbackMessage[]>(
        `/api/articles/feedback/${feedbackId}/messages`,
      );

      setMessages(data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load this conversation.",
      );
    } finally {
      setLoading(false);
    }
  }, [feedbackId]);

  useEffect(() => {
    loadConversation();
  }, [loadConversation]);

  const sendMessage = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!message.trim() || sending || isClosed) return;

    try {
      setSending(true);
      setError("");

      await apiRequest<FeedbackMessage>(
        `/api/articles/feedback/${feedbackId}/messages`,
        {
          method: "POST",
          body: JSON.stringify({ message: message.trim() }),
        },
      );

      setMessage("");
      await loadConversation();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to send your message.",
      );
    } finally {
      setSending(false);
    }
  };

  const closeConversation = async () => {
    if (!isAdmin || isClosed || closing) return;

    try {
      setClosing(true);
      setError("");

      await apiRequest<void>(
        `/api/articles/feedback/${feedbackId}/close`,
        { method: "PUT" },
      );

      setIsClosed(true);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to close this conversation.",
      );
    } finally {
      setClosing(false);
    }
  };

  return (
    <div className="mt-5 rounded-xl border border-[#DED9CF] bg-white p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-serif text-lg font-bold text-[#172536]">
            Conversation
          </h3>
          <p className="mt-1 text-xs text-[#697582]">
            Feedback discussion
          </p>
        </div>

        <span
          className={`rounded-full px-3 py-1 text-[10px] font-semibold uppercase ${
            isClosed
              ? "bg-gray-100 text-gray-600"
              : "bg-green-50 text-green-700"
          }`}
        >
          {isClosed ? "Closed" : "Open"}
        </span>
      </div>

      {loading ? (
        <p className="py-6 text-center text-sm text-[#697582]">
          Loading conversation...
        </p>
      ) : error && messages.length === 0 ? (
        <div className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">
          {error}
          <button
            type="button"
            onClick={loadConversation}
            className="ml-2 font-semibold underline"
          >
            Retry
          </button>
        </div>
      ) : (
        <>
          <div className="mt-5 max-h-[420px] space-y-4 overflow-y-auto">
            {messages.map((item) => (
              <div
                key={item.id}
                className={`rounded-xl p-4 ${
                  item.senderRole === "Admin"
                    ? "bg-[#F5F3EE]"
                    : "bg-[#172536]/5"
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="text-sm font-semibold text-[#172536]">
                      {item.senderName}
                    </span>
                    <span className="ml-2 text-[10px] font-semibold uppercase text-[#B58B45]">
                      {item.senderRole}
                    </span>
                  </div>

                  <span className="text-[10px] text-[#697582]">
                    {new Date(item.createdAt).toLocaleString()}
                  </span>
                </div>

                <p className="mt-3 whitespace-pre-wrap break-words text-sm leading-6 text-[#465463]">
                  {item.message}
                </p>
              </div>
            ))}

            {messages.length === 0 && (
              <p className="py-5 text-center text-sm text-[#697582]">
                No messages in this conversation.
              </p>
            )}
          </div>

          {error && (
            <p className="mt-3 text-sm text-red-600">{error}</p>
          )}

          {isClosed ? (
            <p className="mt-5 rounded-lg bg-gray-100 p-3 text-center text-xs text-gray-600">
              This conversation has been closed. No further replies are allowed.
            </p>
          ) : (
            <form onSubmit={sendMessage} className="mt-5 border-t border-[#DED9CF] pt-4">
              <label
                htmlFor={`reply-${feedbackId}`}
                className="mb-2 block text-xs font-semibold uppercase tracking-wider text-[#172536]"
              >
                {isAdmin ? "Reply to writer" : "Your reply"}
              </label>

              <textarea
                id={`reply-${feedbackId}`}
                value={message}
                onChange={(event) => setMessage(event.target.value)}
                rows={3}
                maxLength={2000}
                placeholder="Write your message..."
                className="w-full resize-y rounded-lg border border-[#DED9CF] bg-[#FFFEFB] p-3 text-sm text-[#172536] outline-none focus:border-[#B58B45] focus:ring-2 focus:ring-[#B58B45]/15"
              />

              <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                <span className="text-[10px] text-[#697582]">
                  {message.length}/2000
                </span>

                <button
                  type="submit"
                  disabled={!message.trim() || sending}
                  className="rounded-lg bg-[#172536] px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-[#263B52] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {sending ? "Sending..." : "Send reply"}
                </button>
              </div>
            </form>
          )}

          {isAdmin && !isClosed && (
            <div className="mt-4 border-t border-[#DED9CF] pt-4 text-right">
              <button
                type="button"
                onClick={closeConversation}
                disabled={closing}
                className="text-xs font-semibold text-red-600 transition hover:text-red-800 disabled:opacity-50"
              >
                {closing ? "Closing..." : "Close conversation"}
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}