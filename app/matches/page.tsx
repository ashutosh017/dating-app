"use client";

import React, { useState, useEffect, useMemo } from "react";
import { Navbar } from "@/components/Navbar";
import { ChatView } from "@/components/ChatView";
import { AuthModal } from "@/components/AuthModal";
import { ProfileDetailModal } from "@/components/ProfileDetailModal";
import { AuthProvider, useAuth } from "@/context/AuthContext";
import { UserProfile, MatchItem } from "@/lib/types";
import {
  MessageCircle,
  Heart,
  Clock,
  Compass,
  Search,
  Sparkles,
  ChevronRight,
  ShieldCheck,
} from "lucide-react";
import Link from "next/link";

function MatchesContent() {
  const { user, signInWithGoogle } = useAuth();
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [matches, setMatches] = useState<MatchItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeChatProfile, setActiveChatProfile] = useState<UserProfile | null>(null);
  const [activeMatchId, setActiveMatchId] = useState<string | null>(null);
  const [viewingProfile, setViewingProfile] = useState<UserProfile | null>(null);

  useEffect(() => {
    if (!user) return;

    let isMounted = true;
    setLoading(true);
    fetch(`/api/matches?userId=${user.uid}`)
      .then((res) => (res.ok ? res.json() : { matches: [] }))
      .then((data) => {
        if (isMounted) {
          setMatches(data.matches || []);
          setLoading(false);
        }
      })
      .catch((err) => {
        console.error("Failed to load matches:", err);
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [user]);

  const refreshMatches = () => {
    if (!user) return;
    fetch(`/api/matches?userId=${user.uid}`)
      .then((res) => (res.ok ? res.json() : { matches: [] }))
      .then((data) => setMatches(data.matches || []))
      .catch((err) => console.error("Failed to refresh matches:", err));
  };

  const handleViewUserProfile = async (userId: string, matchUser?: MatchItem["user"]) => {
    try {
      const res = await fetch(`/api/profile?userId=${userId}`);
      if (res.ok) {
        const data = await res.json();
        if (data.profile) {
          setViewingProfile(data.profile);
          return;
        }
      }
    } catch (e) {
      console.warn("Could not fetch profile:", e);
    }

    if (matchUser) {
      setViewingProfile({
        id: matchUser.id,
        userId: matchUser.id,
        name: matchUser.name,
        age: matchUser.age,
        gender: "unspecified",
        sexualOrientation: "straight",
        interestedIn: ["everyone"],
        bio: "",
        address: matchUser.address,
        photos: matchUser.photos,
        interests: [],
      });
    }
  };

  const handleOpenChat = async (match: MatchItem) => {
    try {
      const res = await fetch(`/api/profile?userId=${match.user.id}`);
      if (res.ok) {
        const data = await res.json();
        if (data.profile) {
          setActiveChatProfile(data.profile);
          setActiveMatchId(match.id);
          return;
        }
      }
    } catch (e) {
      console.warn("Could not fetch full profile for chat:", e);
    }

    const fallbackProfile: UserProfile = {
      id: match.user.id,
      userId: match.user.id,
      name: match.user.name,
      age: match.user.age,
      gender: "unspecified",
      sexualOrientation: "straight",
      interestedIn: ["everyone"],
      bio: "",
      address: match.user.address,
      photos: match.user.photos,
      interests: [],
    };
    setActiveChatProfile(fallbackProfile);
    setActiveMatchId(match.id);
  };

  const filteredMatches = useMemo(() => {
    if (!searchQuery.trim()) return matches;
    const q = searchQuery.toLowerCase();
    return matches.filter(
      (m) =>
        m.user.name.toLowerCase().includes(q) ||
        m.lastMessage?.content.toLowerCase().includes(q)
    );
  }, [matches, searchQuery]);

  return (
    <div className="min-h-screen flex flex-col bg-bg">
      <Navbar onOpenAuth={() => setIsAuthOpen(true)} unreadCount={0} />

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 py-6 pb-28 sm:pb-12">
        {activeChatProfile && activeMatchId ? (
          <ChatView
            matchId={activeMatchId}
            matchedProfile={activeChatProfile}
            onBack={() => {
              setActiveChatProfile(null);
              setActiveMatchId(null);
              refreshMatches();
            }}
          />
        ) : (
          <div>
            {/* Page Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
              <div>
                <h1 className="text-2xl sm:text-3xl font-extrabold font-display text-text tracking-tight flex items-center gap-2">
                  <span>Messages</span>
                  {matches.length > 0 && (
                    <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-accent-soft text-accent border border-accent/20">
                      {matches.length}
                    </span>
                  )}
                </h1>
                <p className="text-xs sm:text-sm font-medium text-text-secondary mt-1">
                  Chat and connect with people who liked you back.
                </p>
              </div>

              {/* Search Bar */}
              {matches.length > 0 && (
                <div className="relative w-full sm:w-64">
                  <Search className="w-4 h-4 text-text-tertiary absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search conversations..."
                    className="w-full pl-9 pr-3 py-2 text-xs font-medium bg-white rounded-xl border border-border focus:border-accent focus:outline-none transition-all placeholder:text-text-tertiary shadow-xs"
                  />
                </div>
              )}
            </div>

            {loading ? (
              <div className="w-full py-24 flex flex-col items-center justify-center">
                <div className="w-9 h-9 border-2 border-border border-t-accent rounded-full animate-spin mb-3" />
                <span className="text-xs font-bold text-text-secondary">
                  Loading conversations...
                </span>
              </div>
            ) : !user ? (
              <div className="card p-10 text-center max-w-md mx-auto my-12 shadow-sm border border-border/80">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-[#FF385C] to-[#E11D48] flex items-center justify-center mx-auto mb-4 shadow-glow">
                  <Heart className="w-7 h-7 text-white fill-white" />
                </div>
                <h3 className="text-xl font-bold font-display text-text mb-2">
                  Sign in to view messages
                </h3>
                <p className="text-xs text-text-secondary max-w-xs mx-auto mb-6">
                  Sign in to see your messages and start chatting.
                </p>
                <button
                  onClick={() => {
                    void signInWithGoogle();
                  }}
                  className="btn btn-primary px-6 py-2.5 text-xs font-bold"
                >
                  Sign In with Google
                </button>
              </div>
            ) : matches.length === 0 ? (
              /* Genuine Empty State */
              <div className="card p-10 text-center max-w-md mx-auto my-12 border border-border/80 shadow-sm">
                <div className="w-14 h-14 rounded-2xl bg-accent-soft text-accent flex items-center justify-center mx-auto mb-4">
                  <Sparkles className="w-7 h-7" />
                </div>
                <h3 className="text-xl font-bold font-display text-text mb-2">
                  No messages yet
                </h3>
                <p className="text-xs text-text-secondary max-w-xs mx-auto mb-6 leading-relaxed">
                  Browse profiles in Discover and send likes. When someone likes you back, your conversation will appear right here in your messages box!
                </p>
                <Link
                  href="/"
                  className="btn btn-primary px-6 py-2.5 text-xs font-bold inline-flex items-center gap-2"
                >
                  <Compass className="w-4 h-4" />
                  <span>Explore Discover</span>
                </Link>
              </div>
            ) : (
              <div className="space-y-6">
                {/* Horizontal "New Sparks" Story Tray */}
                <div>
                  <h2 className="text-xs font-bold uppercase tracking-wider text-text-secondary mb-3 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-accent" />
                    <span>Recent Connections</span>
                  </h2>

                  <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-none">
                    {matches.map((match) => (
                      <div
                        key={match.id}
                        onClick={() => handleOpenChat(match)}
                        className="flex flex-col items-center gap-1.5 cursor-pointer group flex-shrink-0"
                      >
                        <div
                          onClick={(e) => {
                            e.stopPropagation();
                            void handleViewUserProfile(match.user.id, match.user);
                          }}
                          className="relative w-16 h-16 rounded-full p-0.5 bg-gradient-to-tr from-[#FF385C] to-[#E11D48] shadow-sm group-hover:scale-105 transition-all duration-300"
                          title={`View ${match.user.name}'s profile`}
                        >
                          <div className="w-full h-full rounded-full overflow-hidden bg-surface-muted ring-2 ring-white">
                            {match.user.photos?.[0] ? (
                              <img
                                src={match.user.photos[0]}
                                alt={match.user.name}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center font-bold text-accent">
                                {match.user.name.charAt(0)}
                              </div>
                            )}
                          </div>
                          {/* Active Online Indicator */}
                          <span className="absolute bottom-0 right-0 w-3.5 h-3.5 bg-emerald-500 rounded-full border-2 border-white shadow-xs" />
                        </div>
                        <span className="text-xs font-bold text-text group-hover:text-accent transition-colors truncate max-w-[70px]">
                          {match.user.name.split(" ")[0]}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Conversation List */}
                <div>
                  <h2 className="text-xs font-bold uppercase tracking-wider text-text-secondary mb-3">
                    Conversations
                  </h2>

                  <div className="space-y-2.5">
                    {filteredMatches.map((match) => (
                      <div
                        key={match.id}
                        onClick={() => handleOpenChat(match)}
                        className="card p-4 flex items-center gap-4 cursor-pointer hover:border-accent/40 hover:shadow-md transition-all group"
                      >
                        {/* Avatar */}
                        <div
                          onClick={(e) => {
                            e.stopPropagation();
                            void handleViewUserProfile(match.user.id, match.user);
                          }}
                          className="relative w-13 h-13 rounded-full overflow-hidden bg-accent-soft flex-shrink-0 ring-2 ring-transparent group-hover:ring-accent/30 transition-all cursor-pointer hover:opacity-85"
                          title={`View ${match.user.name}'s profile`}
                        >
                          {match.user.photos?.[0] ? (
                            <img
                              src={match.user.photos[0]}
                              alt={match.user.name}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center font-bold text-accent text-sm">
                              {match.user.name.charAt(0)}
                            </div>
                          )}
                        </div>

                        {/* Middle Content */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between mb-1">
                            <h3 className="font-bold text-sm text-text truncate group-hover:text-accent transition-colors">
                              {match.user.name}
                              {match.user.age > 0 && `, ${match.user.age}`}
                            </h3>
                            <span className="text-[11px] font-semibold text-text-tertiary flex items-center gap-1">
                              <Clock className="w-3 h-3" />
                              {new Date(match.matchedAt).toLocaleDateString([], {
                                month: "short",
                                day: "numeric",
                              })}
                            </span>
                          </div>

                          <p className="text-xs text-text-secondary truncate font-normal leading-relaxed">
                            {match.lastMessage
                              ? match.lastMessage.content
                              : `Say hello to ${match.user.name.split(" ")[0]}!`}
                          </p>

                          {match.user.address && (
                            <div className="mt-1">
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-surface-muted text-[10px] font-medium text-text-secondary">
                                {match.user.address}
                              </span>
                            </div>
                          )}
                        </div>

                        {/* Right Arrow */}
                        <div className="w-8 h-8 rounded-full bg-surface-hover flex items-center justify-center text-text-tertiary group-hover:text-accent group-hover:translate-x-0.5 transition-all flex-shrink-0">
                          <ChevronRight className="w-4 h-4 stroke-[2.5]" />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </main>

      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
        onSuccess={refreshMatches}
      />

      {viewingProfile && (
        <ProfileDetailModal
          profile={viewingProfile}
          onClose={() => setViewingProfile(null)}
          onLike={() => {}}
          onMessage={(prof) => {
            setViewingProfile(null);
            const targetMatch = matches.find((m) => m.user.id === prof.userId || m.user.id === prof.id);
            if (targetMatch) {
              handleOpenChat(targetMatch);
            }
          }}
        />
      )}
    </div>
  );
}

export default function MatchesPage() {
  return (
    <AuthProvider>
      <MatchesContent />
    </AuthProvider>
  );
}
