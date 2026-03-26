import { Button } from "@/components/ui/button";
import { Lock, Shield } from "lucide-react";
import { motion } from "motion/react";
import { useInternetIdentity } from "../hooks/useInternetIdentity";

export default function LoginScreen() {
  const { login, loginStatus } = useInternetIdentity();
  const isLoggingIn = loginStatus === "logging-in";

  return (
    <div
      className="min-h-screen flex items-center justify-center"
      style={{ background: "oklch(var(--background))" }}
    >
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: "easeOut" }}
        className="bg-card shadow-card rounded-xl p-10 w-full max-w-md flex flex-col items-center text-center gap-6"
      >
        {/* Brand */}
        <div className="flex items-center gap-3 mb-2">
          <div
            className="w-12 h-12 rounded-xl flex items-center justify-center"
            style={{ background: "oklch(var(--teal))" }}
          >
            <Lock className="w-6 h-6 text-white" />
          </div>
          <span
            className="text-2xl font-bold tracking-tight"
            style={{ color: "oklch(var(--foreground))" }}
          >
            CipherNote
          </span>
        </div>

        {/* Tagline */}
        <div className="space-y-2">
          <h1 className="text-xl font-semibold text-foreground">
            Your notes, always private
          </h1>
          <p className="text-sm text-muted-foreground leading-relaxed max-w-xs">
            End-to-end encrypted notes secured by Internet Identity. Only you
            can read your notes — no one else.
          </p>
        </div>

        {/* Features */}
        <div className="w-full grid grid-cols-3 gap-3">
          {[
            { icon: Shield, label: "AES-256 Encrypted" },
            { icon: Lock, label: "Zero Knowledge" },
            { icon: Shield, label: "Decentralized" },
          ].map(({ icon: Icon, label }) => (
            <div
              key={label}
              className="flex flex-col items-center gap-1.5 p-3 rounded-lg"
              style={{ background: "oklch(var(--secondary))" }}
            >
              <Icon
                className="w-4 h-4"
                style={{ color: "oklch(var(--teal))" }}
              />
              <span className="text-xs text-muted-foreground font-medium">
                {label}
              </span>
            </div>
          ))}
        </div>

        {/* Login */}
        <Button
          data-ocid="login.primary_button"
          onClick={login}
          disabled={isLoggingIn}
          className="w-full h-11 font-semibold text-sm rounded-lg text-white"
          style={{ background: isLoggingIn ? undefined : "oklch(var(--teal))" }}
        >
          {isLoggingIn ? "Connecting..." : "Sign in with Internet Identity"}
        </Button>

        <p className="text-xs text-muted-foreground">
          Your identity is fully anonymous. No email required.
        </p>
      </motion.div>

      {/* Footer */}
      <div className="absolute bottom-6 text-xs text-muted-foreground">
        © {new Date().getFullYear()}. Built with love using{" "}
        <a
          href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
          target="_blank"
          rel="noopener noreferrer"
          className="underline hover:opacity-80"
        >
          caffeine.ai
        </a>
      </div>
    </div>
  );
}
