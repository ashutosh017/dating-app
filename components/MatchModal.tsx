"use client";

import React, { useEffect, useState } from "react";
import confetti from "canvas-confetti";
import { Heart, MessageCircle, Send, X, Sparkles } from "lucide-react";
import { UserProfile } from "@/lib/types";

interface MatchModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUserProfile: UserProfile | null;
  matchedProfile: UserProfile | null;
  matchId?: string;
  onOpenChat: (matchId: string) => void;
}

export function MatchModal({
  isOpen,
  onClose,
  currentUserProfile,
  matchedProfile,
  matchId = "match_1",
  onOpenChat,
}: MatchModalProps) {
  const [quickMsg, setQuickMsg] = useState("");
  const [sending, setSending] = useState(false);

  useEffect(() => {
    if (isOpen) {
      // Fire celebratory confetti
      confetti({
        particleCount: 90,
        spread: 80,
        origin: { y: 0.6 },
        colors: ["#FF385C", "#E11D48", "#7C3AED", "#10B981", "#F59E0B"],
      });
    }
  }, [isOpen]);

  if (!isOpen || !matchedProfile) return null;

  const currentPhoto = currentUserProfile?.photos?.[0];
  const matchedPhoto = matchedProfile.photos?.[0];

  const handleSendQuickMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickMsg.trim()) return;

    setSending(true);
    try {
      if (currentUserProfile?.userId) {
        await fetch("/api/messages", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            matchId,
            senderId: currentUserProfile.userId,
            content: quickMsg.trim(),
          }),
        });
      }
      onOpenChat(matchId);
      onClose();
    } catch (err) {
      console.error("Quick message error:", err);
      onOpenChat(matchId);
      onClose();
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-md card p-6 sm:p-8 text-center select-none shadow-2xl border border-white/20 bg-white">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 w-8 h-8 rounded-full bg-surface-muted hover:bg-border text-text-secondary flex items-center justify-center transition-all shadow-xs"
          aria-label="Close"
        >
          <X className="w-4 h-4 stroke-[2.5]" />
        </button>

        {/* Header Badge */}
        <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-accent-soft text-accent text-xs font-bold border border-accent/20 mb-4 shadow-xs">
          <Sparkles className="w-3.5 h-3.5" />
          <span>MUTUAL ATTRACTION</span>
        </div>

        <h2 className="text-3xl sm:text-4xl font-black font-display text-text tracking-tight mb-1">
          It&apos;s a Match!
        </h2>
        <p className="text-xs sm:text-sm font-medium text-text-secondary mb-7">
          You and <span className="text-text font-bold">{matchedProfile.name}</span> liked each other.
        </p>

        {/* Interlocking Avatar Circles with Glowing Rings */}
        <div className="relative flex items-center justify-center mb-8 h-28">
          {/* User 1 Photo */}
          <div className="w-22 h-22 rounded-full p-1 bg-gradient-to-tr from-[#FF385C] to-[#E11D48] shadow-glow absolute left-1/2 -translate-x-16 z-10 -rotate-6 transition-transform">
            <div className="w-full h-full rounded-full overflow-hidden bg-surface-muted ring-3 ring-white flex items-center justify-center font-bold text-2xl text-accent">
              {currentPhoto ? (
                <img src={currentPhoto} alt="You" className="w-full h-full object-cover" />
              ) : (
                <span>{currentUserProfile?.name?.charAt(0) || "U"}</span>
              )}
            </div>
          </div>

          {/* User 2 Photo */}
          <div className="w-22 h-22 rounded-full p-1 bg-gradient-to-tr from-[#7C3AED] to-[#FF385C] shadow-glow absolute left-1/2 -translate-x-2 z-20 rotate-6 transition-transform">
            <div className="w-full h-full rounded-full overflow-hidden bg-surface-muted ring-3 ring-white flex items-center justify-center font-bold text-2xl text-accent">
              {matchedPhoto ? (
                <img src={matchedPhoto} alt={matchedProfile.name} className="w-full h-full object-cover" />
              ) : (
                <span>{matchedProfile.name.charAt(0)}</span>
              )}
            </div>
          </div>

          {/* Floating Central Heart */}
          <div className="absolute left-1/2 -translate-x-1/2 bottom-0 z-30 w-9 h-9 rounded-full bg-accent flex items-center justify-center shadow-lg ring-3 ring-white">
            <Heart className="w-4 h-4 fill-white text-white" />
          </div>
        </div>

        {/* Quick Icebreaker Input */}
        <form onSubmit={handleSendQuickMessage} className="mb-4">
          <div className="flex items-center gap-2 p-1.5 rounded-full bg-surface-muted border border-border focus-within:border-accent transition-all shadow-xs">
            <input
              type="text"
              value={quickMsg}
              onChange={(e) => setQuickMsg(e.target.value)}
              placeholder={`Say something nice to ${matchedProfile.name}...`}
              className="flex-1 px-3 py-1.5 text-xs font-medium bg-transparent focus:outline-none placeholder:text-text-tertiary"
            />
            <button
              type="submit"
              disabled={!quickMsg.trim() || sending}
              className="btn btn-primary px-3 py-1.5 text-xs font-bold disabled:opacity-40"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </div>
        </form>

        {/* Action CTAs */}
        <div className="space-y-2.5">
          <button
            onClick={() => {
              onOpenChat(matchId);
              onClose();
            }}
            className="w-full btn btn-primary py-3 text-xs sm:text-sm font-bold shadow-sm"
          >
            <MessageCircle className="w-4 h-4" />
            <span>Open Conversation</span>
          </button>

          <button
            onClick={onClose}
            className="w-full py-2 text-xs font-semibold text-text-tertiary hover:text-text transition-colors"
          >
            Keep Browsing
          </button>
        </div>
      </div>
    </div>
  );
}
