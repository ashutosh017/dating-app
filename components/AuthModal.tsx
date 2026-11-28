"use client";

import React, { useState } from "react";
import { X, Heart, ShieldCheck, MessageCircle, Sparkles } from "lucide-react";
import { useAuth } from "@/context/AuthContext";

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

export function AuthModal({ isOpen, onClose, onSuccess }: AuthModalProps) {
  const { signInWithGoogle } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleGoogle = async () => {
    try {
      setLoading(true);
      setError(null);
      await signInWithGoogle();
      onSuccess?.();
      onClose();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to sign in with Google";
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-md card p-6 sm:p-8 bg-white border border-border shadow-2xl">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 w-8 h-8 rounded-full bg-surface-muted hover:bg-border text-text-secondary flex items-center justify-center transition-all shadow-xs"
          aria-label="Close"
        >
          <X className="w-4 h-4 stroke-[2.5]" />
        </button>

        {/* Modal Brand Header */}
        <div className="text-center mb-6">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-[#FF385C] to-[#E11D48] flex items-center justify-center mx-auto mb-4 shadow-glow">
            <Heart className="w-7 h-7 text-white fill-white" />
          </div>

          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-accent-soft text-accent text-xs font-bold mb-2">
            <Sparkles className="w-3.5 h-3.5" />
            <span>AUTHENTIC CONNECTIONS</span>
          </div>

          <h2 className="text-2xl font-bold font-display text-text tracking-tight">
            Welcome to Titanic
          </h2>
          <p className="text-xs sm:text-sm text-text-secondary mt-1 max-w-xs mx-auto">
            Discover profiles nearby, send likes, and chat the moment you match.
          </p>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-xl bg-danger-soft border border-danger/20 text-danger text-xs font-semibold">
            {error}
          </div>
        )}

        {/* Google OAuth Button */}
        <button
          onClick={handleGoogle}
          disabled={loading}
          className="w-full btn btn-secondary py-3.5 text-xs sm:text-sm font-bold flex items-center justify-center gap-3 border border-border hover:border-text-secondary shadow-xs hover:bg-surface-hover transition-all"
        >
          <svg className="w-5 h-5 flex-shrink-0" viewBox="0 0 24 24">
            <path
              fill="#4285F4"
              d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
            />
            <path
              fill="#34A853"
              d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
            />
            <path
              fill="#FBBC05"
              d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
            />
            <path
              fill="#EA4335"
              d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
            />
          </svg>
          <span>{loading ? "Redirecting to Google..." : "Continue with Google"}</span>
        </button>

        {/* Trust Badges */}
        <div className="grid grid-cols-2 gap-2.5 mt-6 pt-5 border-t border-border/80 text-left">
          <div className="flex items-center gap-2 p-2.5 rounded-xl bg-[#FAF9F6]">
            <ShieldCheck className="w-4 h-4 text-emerald-600 flex-shrink-0" />
            <span className="text-[11px] font-semibold text-text-secondary">
              Safe &amp; Genuine
            </span>
          </div>
          <div className="flex items-center gap-2 p-2.5 rounded-xl bg-[#FAF9F6]">
            <MessageCircle className="w-4 h-4 text-accent flex-shrink-0" />
            <span className="text-[11px] font-semibold text-text-secondary">
              Instant Live Chat
            </span>
          </div>
        </div>

        {/* Footer Note */}
        <p className="text-[11px] text-center text-text-tertiary mt-5 font-normal">
          By signing in you agree to Titanic&apos;s Community Guidelines &amp; Privacy Policy.
        </p>
      </div>
    </div>
  );
}
