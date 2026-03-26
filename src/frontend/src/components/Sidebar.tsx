import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useQueryClient } from "@tanstack/react-query";
import { FileText, Lock, LogOut, Plus, Settings } from "lucide-react";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import { clearKeyCache } from "../utils/crypto";

interface SidebarProps {
  activeTab: "notes" | "settings";
  onTabChange: (tab: "notes" | "settings") => void;
  onNewNote: () => void;
  isCreating: boolean;
}

export default function Sidebar({
  activeTab,
  onTabChange,
  onNewNote,
  isCreating,
}: SidebarProps) {
  const { identity, clear } = useInternetIdentity();
  const queryClient = useQueryClient();
  const principal = identity?.getPrincipal().toString() ?? "";
  const shortPrincipal =
    principal.length > 20
      ? `${principal.slice(0, 10)}...${principal.slice(-5)}`
      : principal;
  const initials = principal.slice(0, 2).toUpperCase();

  const handleLogout = async () => {
    clearKeyCache();
    await clear();
    queryClient.clear();
  };

  return (
    <aside
      className="sidebar-gradient flex flex-col h-screen sticky top-0"
      style={{ width: "220px", minWidth: "220px" }}
    >
      {/* Brand */}
      <div
        className="flex items-center gap-2.5 px-5 py-5 border-b"
        style={{ borderColor: "oklch(var(--sidebar-border))" }}
      >
        <div
          className="w-8 h-8 rounded-lg flex items-center justify-center"
          style={{ background: "oklch(var(--teal))" }}
        >
          <Lock className="w-4 h-4 text-white" />
        </div>
        <span
          className="text-lg font-bold tracking-tight"
          style={{ color: "oklch(var(--sidebar-foreground))" }}
        >
          CipherNote
        </span>
      </div>

      {/* User profile */}
      <div
        className="flex items-center gap-3 px-5 py-4 border-b"
        style={{ borderColor: "oklch(var(--sidebar-border))" }}
      >
        <Avatar className="w-9 h-9">
          <AvatarFallback
            className="text-xs font-bold"
            style={{ background: "oklch(var(--teal))", color: "white" }}
          >
            {initials}
          </AvatarFallback>
        </Avatar>
        <div className="flex-1 min-w-0">
          <p
            className="text-sm font-semibold truncate"
            style={{ color: "oklch(var(--sidebar-foreground))" }}
          >
            My Account
          </p>
          <p
            className="text-xs truncate"
            style={{ color: "oklch(0.65 0.04 200)" }}
            title={principal}
          >
            {shortPrincipal}
          </p>
        </div>
      </div>

      {/* New Note Button */}
      <div className="px-4 pt-4">
        <Button
          data-ocid="sidebar.primary_button"
          onClick={onNewNote}
          disabled={isCreating}
          className="w-full h-9 font-semibold text-sm rounded-full text-white"
          style={{ background: "oklch(var(--teal))" }}
        >
          <Plus className="w-4 h-4 mr-1.5" />
          New Note
        </Button>
      </div>

      {/* Nav */}
      <nav className="flex flex-col gap-1 px-3 pt-4 flex-1">
        {[
          { id: "notes" as const, icon: FileText, label: "My Notes" },
          { id: "settings" as const, icon: Settings, label: "Settings" },
        ].map(({ id, icon: Icon, label }) => (
          <button
            type="button"
            key={id}
            data-ocid={`nav.${id}.tab`}
            onClick={() => onTabChange(id)}
            className={cn(
              "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium w-full text-left transition-colors",
              activeTab === id ? "text-white" : "hover:bg-white/10",
            )}
            style={
              activeTab === id
                ? {
                    background: "oklch(var(--teal) / 0.25)",
                    color: "oklch(var(--teal))",
                  }
                : { color: "oklch(0.75 0.03 200)" }
            }
          >
            <Icon className="w-4 h-4 flex-shrink-0" />
            {label}
          </button>
        ))}
      </nav>

      {/* Logout */}
      <div
        className="px-4 pb-5 border-t pt-3"
        style={{ borderColor: "oklch(var(--sidebar-border))" }}
      >
        <button
          type="button"
          data-ocid="nav.logout.button"
          onClick={handleLogout}
          className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium w-full text-left transition-colors hover:bg-white/10"
          style={{ color: "oklch(0.65 0.04 15)" }}
        >
          <LogOut className="w-4 h-4" />
          Logout
        </button>
      </div>
    </aside>
  );
}
