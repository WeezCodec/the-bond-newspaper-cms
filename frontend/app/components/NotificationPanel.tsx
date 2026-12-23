
"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { apiRequest } from "@/lib/api";
import type { Notification } from "@/types/notification";

export default function NotificationPanel() {
  const router = useRouter();
  const panelRef = useRef<HTMLDivElement>(null);

  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState<number | null>(null);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    let isMounted = true;

    const load = async () => {
      try {
        const data = await apiRequest<Notification[]>("/api/notifications");

        if (isMounted) {
          const sortedNotifications = [...data].sort(
            (a, b) =>
              new Date(b.createdAt).getTime() -
              new Date(a.createdAt).getTime(),
          );

          setNotifications(sortedNotifications);
          setError("");
        }
      } catch (err) {
        if (isMounted) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to load notifications.",
          );
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    load();

    const intervalId = setInterval(load, 30_000);

    return () => {
      isMounted = false;
      clearInterval(intervalId);
    };
  }, []);

  // Close the dropdown when clicking outside or pressing Escape.
  useEffect(() => {
    if (!isOpen) return;

    const handleOutsideClick = (event: PointerEvent) => {
      if (
        panelRef.current &&
        !panelRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    };

    document.addEventListener("pointerdown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("pointerdown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [isOpen]);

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

      return true;
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to update notification.",
      );

      return false;
    } finally {
      setUpdatingId(null);
    }
  };

  const handleFeedbackClick = async (notification: Notification) => {
    if (!notification.isRead) {
      await markAsRead(notification.id);
    }

    setIsOpen(false);
    router.push(`/dashboard/articles/${notification.articleId}/edit`);
  };

  const latestNotification = notifications[0];

  const unreadCount = notifications.filter(
    (notification) => !notification.isRead,
  ).length;

  const formatDate = (date: string) =>
    new Date(date).toLocaleString();

  const notificationTypeStyle = (type: Notification["type"]) => {
    switch (type) {
      case "Feedback":
        return "bg-blue-50 text-blue-700";
      case "Published":
        return "bg-green-50 text-green-700";
      case "Rejected":
        return "bg-red-50 text-red-700";
      default:
        return "bg-gray-100 text-gray-600";
    }
  };

  return (
    <div ref={panelRef} className="relative">
      {/* Notification bell */}
      <button
        type="button"
        onClick={() => setIsOpen((current) => !current)}
        className="group relative flex h-10 w-10 items-center justify-center rounded-full border border-[#172536]/10 text-[#172536] transition-all duration-200 hover:border-[#B58B45]/40 hover:bg-[#F5F3EE] active:scale-95"
        aria-label={
          unreadCount > 0
            ? `Notifications, ${unreadCount} unread`
            : "Notifications"
        }
        aria-expanded={isOpen}
        aria-controls="notification-dropdown"
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
          className={`h-5 w-5 transition-transform duration-200 group-hover:scale-110 ${unreadCount > 0
              ? "animate-[notification-ring_2.5s_ease-in-out_infinite]"
              : ""
            }`}
        >
          <path
            d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path d="M10 21h4" strokeLinecap="round" />
        </svg>

        {unreadCount > 0 && (
          <span className="absolute -right-1 -top-1 flex h-5 min-w-5 animate-[notification-pop_0.25s_ease-out] items-center justify-center rounded-full bg-[#B58B45] px-1 text-[10px] font-semibold text-white shadow-sm">
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        )}
      </button>

      {/* Dropdown */}
      <div
        id="notification-dropdown"
        aria-hidden={!isOpen}
        className={`fixed left-3 right-3 top-16 z-50 flex w-auto flex-col overflow-hidden rounded-xl border border-[#172536]/10 bg-white shadow-2xl transition-[opacity,transform,visibility] duration-200 ease-out motion-reduce:transition-none sm:absolute sm:left-auto sm:right-0 sm:top-full sm:mt-3 sm:w-[min(380px,calc(100vw-2rem))] sm:origin-top-right ${isOpen
            ? "visible translate-y-0 opacity-100"
            : "invisible -translate-y-2 opacity-0"
          }`}
        style={{
          maxHeight: "calc(100dvh - 5.5rem)",
        }}
      >
        {/* Dropdown header */}
        <div className="flex shrink-0 items-center justify-between gap-3 border-b border-[#172536]/10 px-4 py-4 sm:px-5">
          <div className="min-w-0">
            <h3 className="font-semibold text-[#172536]">
              Notifications
            </h3>
            <p className="mt-0.5 text-xs text-gray-500">
              {unreadCount} unread
            </p>
          </div>

          <Link
            href="/dashboard/notifications"
            onClick={() => setIsOpen(false)}
            tabIndex={isOpen ? 0 : -1}
            className="shrink-0 text-xs font-semibold text-[#B58B45] transition-colors hover:text-[#172536]"
          >
            View history →
          </Link>
        </div>

        {/* Notification content */}
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-3 sm:p-4">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-8">
              <div className="mb-3 h-7 w-7 animate-spin rounded-full border-2 border-[#DED9CF] border-t-[#B58B45]" />
              <p className="text-sm text-gray-500">
                Loading notifications...
              </p>
            </div>
          ) : error ? (
            <div className="py-7 text-center">
              <p className="text-sm leading-6 text-red-600">{error}</p>
              <p className="mt-2 text-xs text-gray-400">
                Please try again shortly.
              </p>
            </div>
          ) : !latestNotification ? (
            <div className="flex flex-col items-center justify-center px-3 py-9 text-center">
              <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[#F5F3EE]">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  className="h-6 w-6 text-[#B58B45]"
                >
                  <path
                    d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <path d="M10 21h4" strokeLinecap="round" />
                </svg>
              </div>

              <p className="text-sm font-semibold text-[#172536]">
                You're all caught up.
              </p>
              <p className="mt-1 text-xs text-gray-500">
                No notifications yet.
              </p>
            </div>
          ) : (
            <div
              className={`rounded-xl border p-4 transition-colors duration-200 ${latestNotification.isRead
                  ? "border-gray-100 bg-white"
                  : "border-[#B58B45]/30 bg-[#F5F3EE]/60"
                }`}
            >
              <div className="mb-3 flex items-center justify-between gap-2">
                <span
                  className={`rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide ${notificationTypeStyle(
                    latestNotification.type,
                  )}`}
                >
                  {latestNotification.type}
                </span>

                {!latestNotification.isRead && (
                  <span className="flex items-center gap-1.5 text-[10px] font-medium text-[#B58B45]">
                    <span className="h-2 w-2 rounded-full bg-[#B58B45]" />
                    New
                  </span>
                )}
              </div>

              {latestNotification.type === "Feedback" ? (
                <button
                  type="button"
                  onClick={() =>
                    handleFeedbackClick(latestNotification)
                  }
                  className="group w-full text-left outline-none"
                >
                  <h4 className="break-words text-sm font-semibold leading-5 text-[#172536] transition-colors group-hover:text-[#B58B45]">
                    {latestNotification.articleTitle}
                  </h4>

                  <p className="mt-2 line-clamp-3 break-words text-sm leading-6 text-gray-600">
                    {latestNotification.message}
                  </p>

                  <p className="mt-3 text-xs font-semibold text-[#B58B45] transition-transform duration-200 group-hover:translate-x-1">
                    Open article and review feedback →
                  </p>
                </button>
              ) : (
                <div>
                  <h4 className="break-words text-sm font-semibold leading-5 text-[#172536]">
                    {latestNotification.articleTitle}
                  </h4>

                  <p className="mt-2 break-words text-sm leading-6 text-gray-600">
                    {latestNotification.message}
                  </p>
                </div>
              )}

              {/* Notification footer */}
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#172536]/10 pt-3">
                <span className="text-[11px] text-gray-400">
                  {formatDate(latestNotification.createdAt)}
                </span>

                {!latestNotification.isRead && (
                  <button
                    type="button"
                    disabled={updatingId === latestNotification.id}
                    onClick={() => markAsRead(latestNotification.id)}
                    className="text-xs font-medium text-[#172536] transition-colors hover:text-[#B58B45] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {updatingId === latestNotification.id
                      ? "Updating..."
                      : "Mark as read"}
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Local animation definitions */}
      <style jsx>{`
        @keyframes notification-ring {
          0%,
          90%,
          100% {
            transform: rotate(0deg);
          }
          92% {
            transform: rotate(12deg);
          }
          94% {
            transform: rotate(-12deg);
          }
          96% {
            transform: rotate(8deg);
          }
          98% {
            transform: rotate(-8deg);
          }
        }

        @keyframes notification-pop {
          0% {
            transform: scale(0.5);
            opacity: 0;
          }
          70% {
            transform: scale(1.15);
          }
          100% {
            transform: scale(1);
            opacity: 1;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .notification-animation {
            animation: none !important;
          }
        }
      `}</style>
    </div>
  );
}
