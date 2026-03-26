import { Info, Key, Shield } from "lucide-react";
import { useInternetIdentity } from "../hooks/useInternetIdentity";

export default function SettingsPanel() {
  const { identity } = useInternetIdentity();
  const principal = identity?.getPrincipal().toString() ?? "";

  return (
    <div className="flex-1 bg-card p-8 overflow-auto">
      <h2 className="text-xl font-bold text-foreground mb-6">Settings</h2>

      <div className="max-w-lg space-y-6">
        {/* Account */}
        <section className="space-y-3">
          <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
            <Key className="w-4 h-4" style={{ color: "oklch(var(--teal))" }} />
            Account
          </h3>
          <div className="bg-secondary/50 rounded-lg p-4 space-y-3">
            <div>
              <p className="text-xs text-muted-foreground mb-1">Principal ID</p>
              <p className="text-xs font-mono text-foreground break-all">
                {principal}
              </p>
            </div>
          </div>
        </section>

        {/* Encryption */}
        <section className="space-y-3">
          <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
            <Shield
              className="w-4 h-4"
              style={{ color: "oklch(var(--teal))" }}
            />
            Encryption
          </h3>
          <div className="bg-secondary/50 rounded-lg p-4 space-y-2">
            <p className="text-sm text-foreground">End-to-End Encryption</p>
            <p className="text-xs text-muted-foreground">
              All your notes are encrypted with AES-256-GCM using a key derived
              from your principal ID via PBKDF2. Your notes are unreadable by
              anyone, including the server.
            </p>
            <div className="flex items-center gap-2 mt-2">
              <span
                className="inline-flex items-center gap-1 text-xs font-medium px-2.5 py-1 rounded-full"
                style={{
                  background: "oklch(var(--green-ribbon) / 0.15)",
                  color: "oklch(var(--green-ribbon))",
                }}
              >
                <Shield className="w-3 h-3" />
                AES-256-GCM Active
              </span>
            </div>
          </div>
        </section>

        {/* Info */}
        <section className="space-y-3">
          <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
            <Info className="w-4 h-4" style={{ color: "oklch(var(--teal))" }} />
            About
          </h3>
          <div className="bg-secondary/50 rounded-lg p-4">
            <p className="text-sm font-medium text-foreground">CipherNote</p>
            <p className="text-xs text-muted-foreground mt-1">
              A decentralized, end-to-end encrypted notes app running on the
              Internet Computer. Your notes are stored on-chain and encrypted
              client-side.
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
