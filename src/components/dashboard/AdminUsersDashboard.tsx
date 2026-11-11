import { useState, useMemo } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Search, Ban, CheckCircle2, Shield } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { DashboardEmptyState } from "@/components/dashboard/DashboardEmptyState";
import {
  adminGetUsers,
  adminSetUserRole,
  adminSetUserBanned,
} from "@/lib/admin.functions";
import { toast } from "sonner";

const ROLES = ["customer", "business", "superadmin", "moderator"];

export function AdminUsersDashboard() {
  const fetchUsers = useServerFn(adminGetUsers);
  const roleFn = useServerFn(adminSetUserRole);
  const banFn = useServerFn(adminSetUserBanned);
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");

  const { data: users = [], isLoading } = useQuery({
    queryKey: ["admin-users"],
    queryFn: () => fetchUsers(),
    staleTime: 1000 * 30,
  });

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return users;
    return users.filter(
      (u) =>
        u.email?.toLowerCase().includes(q) ||
        u.full_name?.toLowerCase().includes(q) ||
        u.id.toLowerCase().includes(q),
    );
  }, [users, search]);

  const roleMutation = useMutation({
    mutationFn: (p: { user_id: string; role: string }) =>
      roleFn({ data: p }),
    onSuccess: () => {
      toast.success("Role updated.");
      queryClient.invalidateQueries({ queryKey: ["admin-users"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const banMutation = useMutation({
    mutationFn: (p: { user_id: string; banned: boolean }) =>
      banFn({ data: p }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-users"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <Shield className="w-5 h-5 text-primary" /> Users
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Search users, change roles, or suspend accounts.
        </p>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by name, email or ID…"
          className="pl-9"
        />
      </div>

      {isLoading ? (
        <div className="flex justify-center py-12">
          <div className="h-8 w-8 rounded-full border-2 border-primary border-t-transparent animate-spin" />
        </div>
      ) : filtered.length === 0 ? (
        <DashboardEmptyState
          title="No users found"
          description="Users who sign up on Heapspark will appear here."
        />
      ) : (
        <div className="grid gap-3">
          {filtered.map((u) => {
            const isBanned = u.role === "banned";
            return (
              <Card key={u.id} className="rounded-lg border bg-card">
                <CardContent className="p-4 flex items-center justify-between gap-3 flex-wrap">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-medium truncate">
                        {u.full_name || "Unnamed"}
                      </span>
                      {isBanned ? (
                        <Badge variant="destructive" className="text-[10px]">
                          Banned
                        </Badge>
                      ) : (
                        <Badge variant="secondary" className="text-[10px]">
                          {u.role}
                        </Badge>
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground truncate">
                      {u.email || u.id}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Select
                      value={isBanned ? "customer" : u.role}
                      onValueChange={(v) =>
                        roleMutation.mutate({ user_id: u.id, role: v })
                      }
                    >
                      <SelectTrigger className="w-32 h-8 text-xs">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {ROLES.map((r) => (
                          <SelectItem key={r} value={r} className="capitalize">
                            {r}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {isBanned ? (
                      <Button
                        variant="outline"
                        size="sm"
                        className="gap-1.5"
                        disabled={banMutation.isPending}
                        onClick={() =>
                          banMutation.mutate({ user_id: u.id, banned: false })
                        }
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" /> Unban
                      </Button>
                    ) : (
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-destructive gap-1.5"
                        disabled={banMutation.isPending}
                        onClick={() =>
                          banMutation.mutate({ user_id: u.id, banned: true })
                        }
                      >
                        <Ban className="w-3.5 h-3.5" /> Ban
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}