"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { apiRequest } from "@/lib/api";
import type { Article } from "@/types/article";

interface ArticleFeedback {
    id: number;
    articleId: number;
    message: string;
    createdAt: string;
    isClosed: boolean;
}

interface FeedbackMessage {
    id: number;
    feedbackId: number;
    senderId: string;
    senderName: string;
    senderRole: string;
    message: string;
    createdAt: string;
}

interface InboxItem {
    feedbackId: number;
    articleId: number;
    articleTitle: string;
    message: string;
    senderName: string;
    createdAt: string;
    isClosed: boolean;
}

interface WriterMessageInboxProps {
    articles: Article[];
}

export default function WriterMessageInbox({
    articles,
}: WriterMessageInboxProps) {
    const router = useRouter();

    const [conversations, setConversations] = useState<InboxItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        let active = true;

        async function loadInbox() {
            try {
                setLoading(true);
                setError("");

                const feedbackLists = await Promise.all(
                    articles.map(async (article) => {
                        try {
                            const feedback = await apiRequest<ArticleFeedback[]>(
                                `/api/articles/${article.id}/feedback`,
                            );

                            return feedback.map((item) => ({
                                feedback: item,
                                article,
                            }));
                        } catch {
                            return [];
                        }
                    }),
                );

                const feedbackItems = feedbackLists.flat();

                const inboxItems = await Promise.all(
                    feedbackItems.map(async ({ feedback, article }) => {
                        let latestMessage: FeedbackMessage | undefined;

                        try {
                            const messages = await apiRequest<FeedbackMessage[]>(
                                `/api/articles/feedback/${feedback.id}/messages`,
                            );

                            latestMessage = [...messages].sort(
                                (a, b) =>
                                    new Date(b.createdAt).getTime() -
                                    new Date(a.createdAt).getTime(),
                            )[0];
                        } catch {
                            // Keep the original admin feedback if messages cannot load.
                        }

                        return {
                            feedbackId: feedback.id,
                            articleId: article.id,
                            articleTitle: article.title,
                            message: latestMessage?.message ?? feedback.message,
                            senderName: latestMessage?.senderName ?? "Admin",
                            createdAt: latestMessage?.createdAt ?? feedback.createdAt,
                            isClosed: feedback.isClosed,
                        };
                    }),
                );

                if (active) {
                    setConversations(
                        inboxItems.sort(
                            (a, b) =>
                                new Date(b.createdAt).getTime() -
                                new Date(a.createdAt).getTime(),
                        ),
                    );
                }
            } catch (err) {
                if (active) {
                    setError(
                        err instanceof Error
                            ? err.message
                            : "Unable to load your messages.",
                    );
                }
            } finally {
                if (active) setLoading(false);
            }
        }

        loadInbox();

        return () => {
            active = false;
        };
    }, [articles]);

    return (
        <section className="mt-14">
            <div className="flex flex-col justify-between gap-4 border-b border-[#DED9CF] pb-6 sm:flex-row sm:items-end">
                <div>
                    <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#B58B45]">
                        Editorial communication
                    </p>

                    <h2 className="mt-2 font-serif text-2xl font-bold text-[#172536] sm:text-3xl">
                        Message Inbox
                    </h2>

                    <p className="mt-2 text-sm text-[#697582]">
                        Feedback and conversations from your editorial team.
                    </p>
                </div>

                <span className="text-sm font-medium text-[#697582]">
                    {conversations.length}{" "}
                    {conversations.length === 1 ? "conversation" : "conversations"}
                </span>
            </div>

            {loading ? (
                <div className="mt-6 rounded-xl border border-[#DED9CF] bg-[#FFFEFB] px-6 py-12 text-center">
                    <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-[#DED9CF] border-t-[#B58B45]" />
                    <p className="mt-4 text-sm text-[#697582]">
                        Loading your messages...
                    </p>
                </div>
            ) : error ? (
                <div className="mt-6 rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">
                    {error}
                </div>
            ) : conversations.length === 0 ? (
                <div className="mt-6 rounded-xl border border-dashed border-[#CFC8BC] bg-[#FFFEFB] px-6 py-12 text-center">
                    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#F5F3EE] text-xl text-[#B58B45]">
                        ✉
                    </div>

                    <h3 className="mt-4 font-serif text-xl font-bold text-[#172536]">
                        No messages yet.
                    </h3>

                    <p className="mt-2 text-sm leading-6 text-[#697582]">
                        When the editorial team sends feedback on your articles, your
                        conversations will appear here.
                    </p>
                </div>
            ) : (
                <div className="mt-6 space-y-4">
                    {conversations.map((conversation) => (
                        <button
                            key={conversation.feedbackId}
                            type="button"
                            onClick={() =>
                                router.push(
                                    `/dashboard/articles/${conversation.articleId}/edit?feedbackId=${conversation.feedbackId}`,
                                )
                            }
                            className="group w-full rounded-xl border border-[#DED9CF] bg-[#FFFEFB] p-5 text-left transition hover:border-[#B58B45]/60 hover:shadow-md sm:p-6"
                        >
                            <div className="flex flex-wrap items-center justify-between gap-3">
                                <span className="rounded-full bg-[#F5F3EE] px-3 py-1.5 text-[10px] font-bold uppercase tracking-wide text-[#B58B45]">
                                    Editorial feedback
                                </span>

                                <span
                                    className={`rounded-full border px-3 py-1.5 text-[10px] font-bold uppercase tracking-wide ${conversation.isClosed
                                            ? "border-gray-200 bg-gray-50 text-gray-500"
                                            : "border-green-200 bg-green-50 text-green-700"
                                        }`}
                                >
                                    {conversation.isClosed ? "Closed" : "Open"}
                                </span>
                            </div>

                            <h3 className="mt-4 font-serif text-lg font-bold text-[#172536] transition group-hover:text-[#B58B45]">
                                {conversation.articleTitle}
                            </h3>

                            <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                                <span className="text-xs font-semibold text-[#697582]">
                                    {conversation.senderName}
                                </span>

                                <span className="text-xs text-[#9A9B98]">
                                    {new Date(conversation.createdAt).toLocaleString()}
                                </span>
                            </div>

                            <p className="mt-3 line-clamp-2 text-sm leading-6 text-[#697582]">
                                {conversation.message}
                            </p>

                            <div className="mt-5 flex items-center justify-between border-t border-[#EAE6DE] pt-4">
                                <span className="text-xs text-[#697582]">
                                    {conversation.isClosed
                                        ? "Conversation closed"
                                        : "Continue conversation"}
                                </span>

                                <span className="text-sm font-semibold text-[#B58B45] transition group-hover:translate-x-1">
                                    Open →
                                </span>
                            </div>
                        </button>
                    ))}
                </div>
            )}
        </section>
    );
}