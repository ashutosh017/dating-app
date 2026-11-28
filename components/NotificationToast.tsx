"use client";

import React from "react";
import { Heart, X, ArrowRight, Sparkles } from "lucide-react";
import { LikeNotification } from "@/lib/types";

interface NotificationToastProps {
  notification: LikeNotification | null;
  onClose: () => void;
  onLikeBack?: (actorId: string) => void;
}

export function NotificationToast({
  notification,
  onClose,
  onLikeBack,
}: NotificationToastProps) {
  if (!notification) return null;

  return (
    <div className="fixed top-20 right-4 sm:right-8 z-50 max-w-sm w-full card shadow-xl p-4 border border-border bg-white/95 backdrop-blur-md animate-in slide-in-from-top-4 duration-300 select-none">
      <div className="flex items-start gap-3.5">
        {/* Avatar with Heart Ping */}
        <div className="relative flex-shrink-0">
          <div className="w-12 h-12 rounded-full overflow-hidden bg-accent-soft ring-2 ring-accent/30 shadow-xs">
            {notification.actorPhoto ? (
              <img
                src={notification.actorPhoto}
                alt={notification.actorName}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center font-bold text-accent text-sm">
                {notification.actorName.charAt(0)}
              </div>
            )}
          </div>
          <div className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-accent flex items-center justify-center shadow-xs ring-2 ring-white">
            <Heart className="w-3 h-3 fill-white text-white" />
          </div>
        </div>

        {/* Text Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-accent flex items-center gap-1">
              <Sparkles className="w-3 h-3" />
              <span>New Attraction</span>
            </span>
            <button
              onClick={onClose}
              className="text-text-tertiary hover:text-text p-0.5 transition-colors"
              aria-label="Close"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          <p className="text-xs sm:text-sm font-bold text-text mt-0.5 leading-snug">
            {notification.actorName} liked your profile!
          </p>
          <p className="text-[11px] text-text-secondary mt-0.5">
            Like them back to connect and start chatting.
          </p>

          {/* Quick Like Back CTA */}
          {onLikeBack && (
            <button
              onClick={() => {
                onLikeBack(notification.actorId);
                onClose();
              }}
              className="mt-2.5 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full btn-primary text-xs font-bold shadow-xs hover:scale-105 active:scale-95 transition-all"
            >
              <span>Like Back to Match</span>
              <ArrowRight className="w-3 h-3 stroke-[2.5]" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
