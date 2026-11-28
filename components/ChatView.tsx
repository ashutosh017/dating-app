"use client";

import React, { useState, useEffect, useRef } from "react";
import { Send, ArrowLeft, Check, Heart } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { ChatMessage, UserProfile } from "@/lib/types";
import { getPusherClient } from "@/lib/pusher/client";
import { ProfileDetailModal } from "@/components/ProfileDetailModal";

interface ChatViewProps {
  matchId: string;
  matchedProfile: UserProfile;
  onBack: () => void;
}

export function ChatView({ matchId, matchedProfile, onBack }: ChatViewProps) {
  const { user } = useAuth();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState("");
  const [loading, setLoading] = useState(true);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const icebreakers = [
    "What's your favorite hidden spot in the city?",
    "Coffee or dinner for our first date?",
    "What kind of music have you had on repeat lately?",
  ];

  // Load chat history
  useEffect(() => {
    async function loadHistory() {
      try {
        const res = await fetch(`/api/messages?matchId=${matchId}`);
        if (res.ok) {
          const data = await res.json();
          setMessages(data.messages || []);
        }
      } catch (e) {
        console.error("Failed to load messages:", e);
      } finally {
        setLoading(false);
      }
    }
    loadHistory();
  }, [matchId]);

  // Pusher realtime subscription
  useEffect(() => {
    const pusher = getPusherClient();
    if (!pusher) return;

    const channelName = `match-${matchId}`;
    const channel = pusher.subscribe(channelName);

    const handleNewMessage = (data: ChatMessage) => {
      setMessages((prev) => {
        if (prev.some((m) => m.id === data.id)) return prev;

        const pendingIndex = prev.findIndex(
          (m) =>
            m.senderId === data.senderId &&
            m.content === data.content &&
            (m.id === data.id ||
              Math.abs(
                new Date(m.createdAt).getTime() - new Date(data.createdAt).getTime()
              ) < 5000)
        );

        if (pendingIndex !== -1) {
          const updated = [...prev];
          updated[pendingIndex] = data;
          return updated;
        }

        return [...prev, data];
      });
    };

    channel.bind("new-message", handleNewMessage);

    return () => {
      channel.unbind("new-message", handleNewMessage);
      pusher.unsubscribe(channelName);
    };
  }, [matchId, user?.uid]);

  // Scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSendMessage = async (textToSend?: string) => {
    const content = (textToSend || inputText).trim();
    if (!content || !user) return;

    const clientMsgId = `msg_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;

    const outgoing: ChatMessage = {
      id: clientMsgId,
      matchId,
      senderId: user.uid,
      content,
      createdAt: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, outgoing]);
    if (!textToSend) setInputText("");

    try {
      const res = await fetch("/api/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: clientMsgId,
          matchId,
          senderId: user.uid,
          content,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        if (data.message) {
          setMessages((prev) =>
            prev.map((m) => (m.id === clientMsgId ? data.message : m))
          );
        }
      }
    } catch (err) {
      console.error("Message send error:", err);
    }
  };

  return (
    <div className="flex flex-col h-[calc(100dvh-130px)] max-h-[760px] w-full max-w-xl mx-auto card shadow-xl overflow-hidden select-none border border-border/80">
      {/* Chat Header */}
      <div className="flex items-center justify-between px-4 sm:px-5 py-3.5 border-b border-border/80 bg-white/95 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <button
            onClick={onBack}
            className="w-9 h-9 rounded-full bg-surface-muted hover:bg-border/60 flex items-center justify-center text-text-secondary hover:text-text transition-all"
            aria-label="Back"
          >
            <ArrowLeft className="w-4 h-4 stroke-[2.5]" />
          </button>

          {/* User Avatar with Status */}
          <div
            onClick={() => setShowProfileModal(true)}
            className="relative cursor-pointer hover:opacity-85 transition-opacity"
            title={`View ${matchedProfile.name}'s profile`}
          >
            <div className="w-10 h-10 rounded-full overflow-hidden bg-accent-soft ring-2 ring-accent/20">
              {matchedProfile.photos?.[0] ? (
                <img
                  src={matchedProfile.photos[0]}
                  alt={matchedProfile.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center font-bold text-accent text-sm">
                  {matchedProfile.name.charAt(0)}
                </div>
              )}
            </div>
            <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-500 border-2 border-white shadow-xs" />
          </div>

          <div
            onClick={() => setShowProfileModal(true)}
            className="cursor-pointer hover:opacity-85 transition-opacity"
            title={`View ${matchedProfile.name}'s profile`}
          >
            <h3 className="font-bold text-sm text-text font-display flex items-center gap-1.5">
              <span>{matchedProfile.name}</span>
            </h3>
            <p className="text-[11px] text-text-secondary truncate max-w-[150px] sm:max-w-[200px]">
              {matchedProfile.profession || matchedProfile.address || "Active now"}
            </p>
          </div>
        </div>
      </div>

      {/* Messages Scroll Area */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-3 bg-[#FAF9F6]">
        {/* Match Announcement Header */}
        <div className="text-center py-3">
          <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-accent-soft text-accent text-xs font-bold border border-accent/20 shadow-xs">
            <Heart className="w-3.5 h-3.5 fill-accent" />
            <span>Matched with {matchedProfile.name}</span>
          </span>
        </div>

        {loading ? (
          <div className="py-12 text-center text-xs font-bold text-text-tertiary">
            Loading your conversation...
          </div>
        ) : messages.length === 0 ? (
          <div className="py-8 text-center max-w-sm mx-auto">
            <p className="text-xs text-text-secondary mb-4">
              Break the ice! Pick a conversation starter:
            </p>
            <div className="flex flex-col gap-2">
              {icebreakers.map((ib) => (
                <button
                  key={ib}
                  onClick={() => handleSendMessage(ib)}
                  className="p-3 text-xs font-medium text-left bg-white hover:bg-accent-soft hover:text-accent rounded-xl border border-border/80 shadow-xs transition-all"
                >
                  &ldquo;{ib}&rdquo;
                </button>
              ))}
            </div>
          </div>
        ) : (
          messages.map((msg) => {
            const isMe = user?.uid === msg.senderId;
            const time = new Date(msg.createdAt).toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
            });

            return (
              <div
                key={msg.id}
                className={`flex flex-col ${isMe ? "items-end" : "items-start"}`}
              >
                <div
                  className={`max-w-[78%] px-4 py-2.5 text-xs sm:text-sm font-medium leading-relaxed rounded-2xl ${
                    isMe
                      ? "bg-gradient-to-r from-[#FF385C] to-[#E11D48] text-white rounded-br-xs shadow-xs"
                      : "bg-white border border-border/80 text-text rounded-bl-xs shadow-xs"
                  }`}
                >
                  {msg.content}
                </div>
                <div className="flex items-center gap-1 mt-1 text-[10px] text-text-tertiary px-1">
                  <span>{time}</span>
                  {isMe && <Check className="w-3 h-3 text-emerald-500" />}
                </div>
              </div>
            );
          })
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Message Composer */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void handleSendMessage();
        }}
        className="p-3 sm:p-4 border-t border-border/80 bg-white flex items-center gap-2.5"
      >
        <input
          type="text"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          placeholder={`Message ${matchedProfile.name}...`}
          className="flex-1 px-4 py-2.5 text-xs sm:text-sm font-medium bg-surface-muted/60 rounded-full border border-transparent focus:border-accent focus:bg-white focus:outline-none transition-all placeholder:text-text-tertiary"
        />
        <button
          type="submit"
          disabled={!inputText.trim()}
          className="w-10 h-10 rounded-full bg-accent text-white flex items-center justify-center hover:scale-105 active:scale-95 disabled:opacity-40 disabled:hover:scale-100 transition-all shadow-sm"
          aria-label="Send"
        >
          <Send className="w-4 h-4 stroke-[2.5]" />
        </button>
      </form>

      {showProfileModal && (
        <ProfileDetailModal
          profile={matchedProfile}
          onClose={() => setShowProfileModal(false)}
          onLike={() => {}}
          onMessage={() => setShowProfileModal(false)}
        />
      )}
    </div>
  );
}
