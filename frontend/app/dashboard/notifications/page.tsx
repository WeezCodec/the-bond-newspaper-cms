
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { apiRequest } from "@/lib/api";
import type { Notification } from "@/types/notification";

export default function NotificationHistoryPage() {
    const router = useRouter();

    const [notifications, setNotifications] = useState<Notification[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [updatingId, setUpdatingId] = useState<number | null>(null);

    useEffect(() => {
        const loadNotifications = async () => {
            try {
                const data = await apiRequest<Notification[]>("/api/notifications");
                setNotifications(data);
            } catch (err) {
                setError(
                    err instanceof Error
                        ? err.message
                        : "Unable to load notification history.",
                );
            } finally {
                setLoading(false);
            }
        };

        loadNotifications();
    }, []);

    const markAsRead = async (id: number) => {
        try {
            setUpdatingId(id);

            await apiRequest<void>(`/api/notifications/${id}/read`, {
                method: "PUT",
            });

            setNotifications((current) =>
                current.map((notification) =>
                    notification.id === id
                        ? { ...notification, isRead: true }
                        : notification,
                ),
            );
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : "Unable to update notification.",
            );
        } finally {
            setUpdatingId(null);
        }
    };

    const openFeedback = async (notification: Notification) => {
        if (!notification.isRead) {
            await markAsRead(notification.id);
        }

        router.push(`/dashboard/articles/${notification.articleId}/edit`);
    };

    const unreadCount = notifications.filter(
        (notification) => !notification.isRead,
    ).length;

    return (
        <main className="min-h-screen bg-[#F5F3EE] px-5 py-10 sm:px-8">
            <div className="mx-auto max-w-4xl">
                <Link
                    href="/dashboard"
                    className="text-sm font-medium text-[#B58B45] hover:text-[#172536]"
                >
                    ← Back to dashboard
                </Link>

                <header className="mt-8 border-b border-[#172536]/10 pb-6">
                    <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#B58B45]">
                        Writer workspace
                    </p>

                    <div className="mt-3 flex flex-wrap items-end justify-between gap-3">
                        <div>
                            <h1 className="font-serif text-3xl text-[#172536] sm:text-4xl">
                                Notification history
                            </h1>
                            <p className="mt-2 text-sm text-gray-500">
                                Keep track of feedback and editorial decisions on your articles.
                            </p>
                        </div>

                        <span className="text-sm text-gray-500">
                            {unreadCount} unread
                        </span>
                    </div>
                </header>

                <section className="mt-8 space-y-4">
                    {loading ? (
                        <p className="py-12 text-center text-sm text-gray-500">
                            Loading notification history...
                        </p>
                    ) : error ? (
                        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                            {error}
                        </div>
                    ) : notifications.length === 0 ? (
                        <div className="rounded-xl border border-[#172536]/10 bg-white px-6 py-16 text-center">
                            <h2 className="font-serif text-xl text-[#172536]">
                                No notifications yet
                            </h2>
                            <p className="mt-2 text-sm text-gray-500">
                                Feedback and editorial decisions will appear here.
                            </p>
                        </div>
                    ) : (
                        notifications.map((notification) => (
                            <article
                                key={notification.id}
                                className={`rounded-xl border bg-white p-5 transition ${notification.isRead
                                        ? "border-[#172536]/10"
                                        : "border-[#B58B45]/40 shadow-sm"
                                    }`}
                            >
                                <div className="flex flex-wrap items-center justify-between gap-3">
                                    <span
                                        className={`rounded-full px-3 py-1 text-[10px] font-semibold uppercase tracking-wide ${notification.type === "Feedback"
                                                ? "bg-blue-50 text-blue-700"
                                                : notification.type === "Published"
                                                    ? "bg-green-50 text-green-700"
                                                    : "bg-red-50 text-red-700"
                                            }`}
                                    >
                                        {notification.type}
                                    </span>

                                    <div className="flex items-center gap-2">
                                        {!notification.isRead && (
                                            <span className="h-2 w-2 rounded-full bg-[#B58B45]" />
                                        )}
                                        <span className="text-xs text-gray-400">
                                            {new Date(notification.createdAt).toLocaleString()}
                                        </span>
                                    </div>
                                </div>

                                <h2 className="mt-4 font-serif text-xl text-[#172536]">
                                    {notification.articleTitle}
                                </h2>

                                <p className="mt-2 whitespace-pre-wrap text-sm leading-7 text-gray-600">
                                    {notification.message}
                                </p>

                                <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#172536]/10 pt-4">
                                    {notification.type === "Feedback" ? (
                                        <button
                                            type="button"
                                            onClick={() => openFeedback(notification)}
                                            className="text-sm font-semibold text-[#B58B45] hover:text-[#172536]"
                                        >
                                            Open article and view feedback →
                                        </button>
                                    ) : (
                                        <span className="text-xs text-gray-400">
                                            Editorial update
                                        </span>
                                    )}

                                    {!notification.isRead && (
                                        <button
                                            type="button"
                                            disabled={updatingId === notification.id}
                                            onClick={() => markAsRead(notification.id)}
                                            className="text-xs font-medium text-[#172536] hover:text-[#B58B45] disabled:opacity-50"
                                        >
                                            {updatingId === notification.id
                                                ? "Updating..."
                                                : "Mark as read"}
                                        </button>
                                    )}
                                </div>
                            </article>
                        ))
                    )}
                </section>
            </div>
        </main>
    );
}
