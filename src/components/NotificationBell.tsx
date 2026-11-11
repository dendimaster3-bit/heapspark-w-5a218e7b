import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Bell } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuLabel,
} from "@/components/ui/dropdown-menu";
import { Link } from "@/lib/router-compat";
import { cn } from "@/lib/utils";
import {
  getMyNotifications,
  markRead,
  markAllNotificationsRead,
} from "@/lib/notifications.functions";

/**
 * Header notification bell: unread count badge + dropdown list.
 * Polls every 30s while open so new alerts appear without a refresh.
 */
export function NotificationBell() {
  const fetchNotifs = useServerFn(getMyNotifications);
  const readFn = useServerFn(markRead);
  const allReadFn = useServerFn(markAllNotificationsRead);
  const queryClient = useQueryClient();

  const { data: notifications = [] } = useQuery({
    queryKey: ["my-notifications"],
    queryFn: () => fetchNotifs(),
    refetchInterval: 30000,
  });

  const unread = notifications.filter((n) => !n.read);

  const readMutation = useMutation({
    mutationFn: (id: string) => readFn({ data: { id } }),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ["my-notifications"] }),
  });

  const allReadMutation = useMutation({
    mutationFn: () => allReadFn(),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ["my-notifications"] }),
  });

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          className="relative hidden md:flex h-9 w-9 items-center justify-center rounded-full outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          aria-label="Notifications"
        >
          <Bell className="h-4 w-4" />
          {unread.length > 0 && (
            <span className="absolute -top-0.5 -right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-bold text-primary-foreground">
              {unread.length > 9 ? "9+" : unread.length}
            </span>
          )}
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-80">
        <div className="flex items-center justify-between px-2 py-1.5">
          <DropdownMenuLabel className="p-0">Notifications</DropdownMenuLabel>
          {unread.length > 0 && (
            <button
              className="text-xs text-primary font-medium"
              onClick={() => allReadMutation.mutate()}
            >
              Mark all read
            </button>
          )}
        </div>
        <DropdownMenuSeparator />
        {notifications.length === 0 ? (
          <div className="px-3 py-6 text-center text-sm text-muted-foreground">
            You're all caught up.
          </div>
        ) : (
          <div className="max-h-80 overflow-y-auto">
            {notifications.slice(0, 12).map((n) => (
              <DropdownMenuItem
                key={n.id}
                className="flex-col items-start gap-1 py-2"
                onClick={() => {
                  if (!n.read) readMutation.mutate(n.id);
                }}
                asChild={!!n.link}
              >
                {n.link ? (
                  <Link to={n.link}>
                    <div className="flex items-center gap-2 w-full">
                      <span
                        className={cn(
                          "h-2 w-2 shrink-0 rounded-full",
                          n.read ? "bg-transparent" : "bg-primary",
                        )}
                      />
                      <span
                        className={cn(
                          "text-sm",
                          n.read ? "text-muted-foreground" : "font-medium",
                        )}
                      >
                        {n.title}
                      </span>
                    </div>
                    {n.body && (
                      <p className="text-xs text-muted-foreground pl-4 line-clamp-2">
                        {n.body}
                      </p>
                    )}
                    <p className="text-[10px] text-muted-foreground pl-4">
                      {new Date(n.created_at).toLocaleString("en-GB")}
                    </p>
                  </Link>
                ) : (
                  <div className="w-full">
                    <div className="flex items-center gap-2 w-full">
                      <span
                        className={cn(
                          "h-2 w-2 shrink-0 rounded-full",
                          n.read ? "bg-transparent" : "bg-primary",
                        )}
                      />
                      <span
                        className={cn(
                          "text-sm",
                          n.read ? "text-muted-foreground" : "font-medium",
                        )}
                      >
                        {n.title}
                      </span>
                    </div>
                    {n.body && (
                      <p className="text-xs text-muted-foreground pl-4 line-clamp-2">
                        {n.body}
                      </p>
                    )}
                    <p className="text-[10px] text-muted-foreground pl-4">
                      {new Date(n.created_at).toLocaleString("en-GB")}
                    </p>
                  </div>
                )}
              </DropdownMenuItem>
            ))}
          </div>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
