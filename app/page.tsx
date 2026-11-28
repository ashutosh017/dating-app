"use client";

import React, { useState, useEffect, useMemo } from "react";
import { Navbar } from "@/components/Navbar";
import { ProfileGrid } from "@/components/ProfileGrid";
import { ProfileDetailModal } from "@/components/ProfileDetailModal";
import { AuthModal } from "@/components/AuthModal";
import { OnboardingModal } from "@/components/OnboardingModal";
import { MatchModal } from "@/components/MatchModal";
import { NotificationToast } from "@/components/NotificationToast";
import { ChatView } from "@/components/ChatView";
import { AuthProvider, useAuth } from "@/context/AuthContext";
import { UserProfile, LikeNotification, LikeItem } from "@/lib/types";
import { getPusherClient } from "@/lib/pusher/client";
import {
  Compass,
  RefreshCw,
  Users,
  Search,
  Heart,
  MessageCircle,
  ShieldCheck,
  X,
  Clock,
  MapPin,
  Briefcase,
} from "lucide-react";

function DiscoverContent() {
  const { user, profile, loading: authLoading, signInWithGoogle } = useAuth();
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [isOnboardingDismissed, setIsOnboardingDismissed] = useState(false);

  // Discover Sub-Page Navigation State: "discover" vs "likes"
  const [activeTab, setActiveTab] = useState<"discover" | "likes">("discover");
  const [likesSubTab, setLikesSubTab] = useState<"received" | "sent" | "disliked">("received");

  // Feed State
  const [profiles, setProfiles] = useState<UserProfile[]>([]);
  const [feedLoading, setFeedLoading] = useState(false);

  // Likes Sent, Received & Disliked State
  const [sentLikes, setSentLikes] = useState<LikeItem[]>([]);
  const [receivedLikes, setReceivedLikes] = useState<LikeItem[]>([]);
  const [dislikedProfiles, setDislikedProfiles] = useState<LikeItem[]>([]);
  const [likesLoading, setLikesLoading] = useState(false);

  // Search Query State
  const [searchQuery, setSearchQuery] = useState("");

  // Profile Detail Sheet
  const [selectedProfile, setSelectedProfile] = useState<UserProfile | null>(null);

  // Active Direct Chat
  const [activeChatProfile, setActiveChatProfile] = useState<UserProfile | null>(null);
  const [activeMatchId, setActiveMatchId] = useState<string | null>(null);

  // Match Celebration
  const [matchedProfile, setMatchedProfile] = useState<UserProfile | null>(null);
  const [isMatchModalOpen, setIsMatchModalOpen] = useState(false);

  // Real-time Notification
  const [incomingNotification, setIncomingNotification] = useState<LikeNotification | null>(null);

  // Home Auth Loading
  const [homeAuthLoading, setHomeAuthLoading] = useState(false);
  const [homeAuthError, setHomeAuthError] = useState<string | null>(null);

  const isOnboardingOpen = Boolean(user && !profile && !authLoading && !isOnboardingDismissed);

  // Fetch profiles from DB
  useEffect(() => {
    if (!user) return;

    let isMounted = true;
    setFeedLoading(true);
    fetch(`/api/feed?userId=${user.uid}`)
      .then((res) => (res.ok ? res.json() : { profiles: [] }))
      .then((data) => {
        if (isMounted) {
          setProfiles(data.profiles || []);
          setFeedLoading(false);
        }
      })
      .catch((err) => {
        console.error("Failed to load feed:", err);
        if (isMounted) setFeedLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [user]);

  // Fetch Likes (Sent, Received and Disliked)
  const fetchLikes = () => {
    if (!user) return;
    setLikesLoading(true);
    fetch(`/api/swipe?userId=${user.uid}`)
      .then((res) => (res.ok ? res.json() : { sentLikes: [], receivedLikes: [], disliked: [] }))
      .then((data) => {
        setSentLikes(data.sentLikes || []);
        setReceivedLikes(data.receivedLikes || []);
        setDislikedProfiles(data.disliked || []);
        setLikesLoading(false);
      })
      .catch((err) => {
        console.error("Failed to load likes activity:", err);
        setLikesLoading(false);
      });
  };

  useEffect(() => {
    if (user) {
      fetchLikes();
    }
  }, [user]);

  const refreshFeed = () => {
    if (!user) return;
    setFeedLoading(true);
    fetch(`/api/feed?userId=${user.uid}`)
      .then((res) => (res.ok ? res.json() : { profiles: [] }))
      .then((data) => {
        setProfiles(data.profiles || []);
        setFeedLoading(false);
      })
      .catch((err) => {
        console.error("Failed to refresh feed:", err);
        setFeedLoading(false);
      });
  };

  const handleDirectGoogle = async () => {
    setHomeAuthLoading(true);
    setHomeAuthError(null);
    try {
      await signInWithGoogle();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Google sign in failed";
      setHomeAuthError(msg);
    } finally {
      setHomeAuthLoading(false);
    }
  };

  // Real-time notifications via Pusher
  useEffect(() => {
    if (!user) return;

    const pusher = getPusherClient();
    if (pusher) {
      const channel = pusher.subscribe(`user-${user.uid}`);

      channel.bind("notification", async (data: { type?: string; actorId?: string; matchId?: string }) => {
        if (!data.actorId) return;

        if (data.type === "MUTUAL_MATCH") {
          try {
            const res = await fetch(`/api/profile?userId=${data.actorId}`);
            if (res.ok) {
              const resData = await res.json();
              if (resData.profile) {
                setMatchedProfile(resData.profile);
                setActiveMatchId(data.matchId || `match_${Date.now()}`);
                setIsMatchModalOpen(true);
                fetchLikes();
                return;
              }
            }
          } catch (e) {
            console.error("Failed to fetch matched profile:", e);
          }
        } else if (data.type === "LIKE_RECEIVED") {
          try {
            fetchLikes();
            const res = await fetch(`/api/profile?userId=${data.actorId}`);
            if (res.ok) {
              const resData = await res.json();
              const actorProfile = resData.profile;
              setIncomingNotification({
                id: `notif_${Date.now()}`,
                actorId: data.actorId,
                actorName: actorProfile?.name || "Someone",
                actorPhoto: actorProfile?.photos?.[0] || "",
                type: "LIKE_RECEIVED",
                createdAt: new Date().toISOString(),
                read: false,
              });
            }
          } catch (e) {
            console.error("Failed to fetch actor profile:", e);
          }
        }
      });

      return () => {
        pusher.unsubscribe(`user-${user.uid}`);
      };
    }
  }, [user]);

  // Handle Like Action
  const handleLike = async (
    targetProfile: UserProfile,
    options?: { closeDetail?: boolean }
  ) => {
    if (!user) return;

    // Instantly upgrade/update the grid by removing the liked profile
    setProfiles((prev) =>
      prev.filter(
        (p) => p.userId !== targetProfile.userId && p.id !== targetProfile.id
      )
    );

    // If liking back from received likes list, remove it from received list
    setReceivedLikes((prev) =>
      prev.filter(
        (item) => item.profile.userId !== targetProfile.userId && item.profile.id !== targetProfile.id
      )
    );

    // If liking a profile that was previously disliked, remove it from disliked list
    setDislikedProfiles((prev) =>
      prev.filter(
        (item) => item.profile.userId !== targetProfile.userId && item.profile.id !== targetProfile.id
      )
    );

    if (options?.closeDetail) {
      setSelectedProfile(null);
    }

    try {
      const res = await fetch("/api/swipe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          swiperId: user.uid,
          targetId: targetProfile.userId,
          type: "LIKE",
        }),
      });
      const data = await res.json();
      if (data.isMatch) {
        setMatchedProfile(targetProfile);
        setActiveMatchId(data.matchId);
        setIsMatchModalOpen(true);
      }
      fetchLikes();
    } catch (err) {
      console.error("Like error:", err);
    }
  };

  // Handle Dislike / Pass Action
  const handleDislike = async (
    targetProfile: UserProfile,
    options?: { closeDetail?: boolean }
  ) => {
    if (!user) return;

    // Instantly remove profile from discover grid
    setProfiles((prev) =>
      prev.filter(
        (p) => p.userId !== targetProfile.userId && p.id !== targetProfile.id
      )
    );

    // Remove from received likes list if passed there
    setReceivedLikes((prev) =>
      prev.filter(
        (item) => item.profile.userId !== targetProfile.userId && item.profile.id !== targetProfile.id
      )
    );

    // Add to disliked profiles list
    setDislikedProfiles((prev) => [
      {
        id: `pass_${Date.now()}`,
        createdAt: new Date().toISOString(),
        profile: targetProfile,
      },
      ...prev.filter(
        (item) => item.profile.userId !== targetProfile.userId && item.profile.id !== targetProfile.id
      ),
    ]);

    if (options?.closeDetail) {
      setSelectedProfile(null);
    }

    try {
      await fetch("/api/swipe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          swiperId: user.uid,
          targetId: targetProfile.userId,
          type: "PASS",
        }),
      });
    } catch (err) {
      console.error("Dislike error:", err);
    }
  };

  // Open Chat directly from Profile Detail
  const handleMessageFromDetail = async (targetProfile: UserProfile) => {
    if (!user) return;
    setSelectedProfile(null);

    // Instantly update the grid by removing this profile
    setProfiles((prev) =>
      prev.filter(
        (p) => p.userId !== targetProfile.userId && p.id !== targetProfile.id
      )
    );

    try {
      const res = await fetch("/api/matches", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          currentUserId: user.uid,
          targetUserId: targetProfile.userId,
        }),
      });
      const data = await res.json();
      const matchId = data.matchId || `match_${[user.uid, targetProfile.userId].sort().join("_")}`;
      setActiveMatchId(matchId);
      setActiveChatProfile(targetProfile);
    } catch (err) {
      console.error("Open chat error:", err);
      const fallbackId = `match_${[user.uid, targetProfile.userId].sort().join("_")}`;
      setActiveMatchId(fallbackId);
      setActiveChatProfile(targetProfile);
    }
  };

  // Like Back from Notification Toast
  const handleLikeBack = async (actorId: string) => {
    if (!user) return;
    try {
      const res = await fetch("/api/swipe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          swiperId: user.uid,
          targetId: actorId,
          type: "LIKE",
        }),
      });
      const data = await res.json();
      if (data.isMatch) {
        const actorRes = await fetch(`/api/profile?userId=${actorId}`);
        if (actorRes.ok) {
          const actorData = await actorRes.json();
          setMatchedProfile(actorData.profile);
          setActiveMatchId(data.matchId);
          setIsMatchModalOpen(true);
        }
      }
      fetchLikes();
    } catch (e) {
      console.error("Like back error:", e);
    }
  };

  // Client-Side Filtered Profiles (No gender filter option on Discover page)
  const filteredProfiles = useMemo(() => {
    return profiles.filter((p) => {
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesName = p.name?.toLowerCase().includes(q);
        const matchesCity = p.address?.toLowerCase().includes(q);
        const matchesJob = p.profession?.toLowerCase().includes(q);
        const matchesInterest = p.interests?.some((i) => i.toLowerCase().includes(q));
        if (!matchesName && !matchesCity && !matchesJob && !matchesInterest) {
          return false;
        }
      }
      return true;
    });
  }, [profiles, searchQuery]);

  // Loading Splash Screen
  if (authLoading) {
    return (
      <div className="min-h-screen flex flex-col bg-bg items-center justify-center">
        <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-[#FF385C] to-[#E11D48] flex items-center justify-center shadow-sm mb-4">
          <Heart className="w-6 h-6 text-white fill-white" />
        </div>
        <span className="text-sm font-bold tracking-tight text-text font-display">
          titanic<span className="text-accent">.</span>
        </span>
      </div>
    );
  }

  // Unauthenticated Landing Page
  if (!user) {
    return (
      <div className="min-h-screen flex flex-col bg-bg">
        <Navbar onOpenAuth={() => {
          const el = document.getElementById("home-signin-card");
          el?.scrollIntoView({ behavior: "smooth" });
        }} />

        <main className="flex-1 max-w-4xl w-full mx-auto px-6 py-12 sm:py-20 flex flex-col items-center justify-center text-center">
          <h1 className="text-4xl sm:text-6xl font-black text-text tracking-tight font-display max-w-2xl leading-[1.1] mb-5">
            Meet genuine singles nearby.
          </h1>

          <p className="text-sm sm:text-base font-medium text-text-secondary max-w-lg mx-auto mb-10 leading-relaxed">
            Browse profiles, connect over shared passions, and start chatting the moment sparks fly.
          </p>

          {/* Sign In Card */}
          <div id="home-signin-card" className="w-full max-w-md card p-8 sm:p-10 shadow-lg border border-border/80">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-[#FF385C] to-[#E11D48] flex items-center justify-center mx-auto mb-5 shadow-sm">
              <Heart className="w-7 h-7 text-white fill-white" />
            </div>

            <h2 className="text-2xl font-bold font-display text-text mb-2">
              Sign in to start exploring
            </h2>
            <p className="text-xs sm:text-sm font-medium text-text-secondary mb-6">
              Connect and chat with people nearby.
            </p>

            {homeAuthError && (
              <div className="mb-4 p-3 rounded-xl bg-danger-soft border border-danger/20 text-danger text-xs font-semibold">
                {homeAuthError}
              </div>
            )}

            {/* Google Sign-in */}
            <button
              onClick={handleDirectGoogle}
              disabled={homeAuthLoading}
              className="w-full btn btn-secondary py-3.5 px-4 text-sm font-bold flex items-center justify-center gap-3 border border-border hover:border-text-secondary hover:bg-surface-hover shadow-xs transition-all"
            >
              <svg className="w-5 h-5 flex-shrink-0" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
              </svg>
              <span>{homeAuthLoading ? "Connecting to Google..." : "Continue with Google"}</span>
            </button>
          </div>
        </main>
      </div>
    );
  }

  // Authenticated State: Discover Singles / Likes Activity View
  return (
    <div className="min-h-screen flex flex-col bg-bg">
      <Navbar onOpenAuth={() => setIsAuthOpen(true)} />

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-6 pb-28 sm:pb-12">
        {activeChatProfile && activeMatchId ? (
          <div className="w-full flex justify-center py-2">
            <ChatView
              matchId={activeMatchId}
              matchedProfile={activeChatProfile}
              onBack={() => {
                setActiveChatProfile(null);
                setActiveMatchId(null);
              }}
            />
          </div>
        ) : (
          <>
            {/* Top Navigation Tabs: Discover vs Likes Sent & Received */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
              <div className="flex items-center gap-2 p-1.5 bg-white border border-border rounded-2xl shadow-xs">
                <button
                  onClick={() => setActiveTab("discover")}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
                    activeTab === "discover"
                      ? "bg-text text-white shadow-xs"
                      : "text-text-secondary hover:text-text hover:bg-surface-hover"
                  }`}
                >
                  <Compass className="w-4 h-4" />
                  <span>Discover Singles</span>
                  <span
                    className={`text-[10px] px-2 py-0.5 rounded-full ${
                      activeTab === "discover"
                        ? "bg-white/20 text-white"
                        : "bg-surface-muted text-text-secondary"
                    }`}
                  >
                    {filteredProfiles.length}
                  </span>
                </button>

                <button
                  onClick={() => {
                    setActiveTab("likes");
                    fetchLikes();
                  }}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
                    activeTab === "likes"
                      ? "bg-text text-white shadow-xs"
                      : "text-text-secondary hover:text-text hover:bg-surface-hover"
                  }`}
                >
                  <Heart className={`w-4 h-4 ${activeTab === "likes" ? "fill-white" : "text-accent fill-accent"}`} />
                  <span>Likes Activity</span>
                  {(receivedLikes.length > 0 || sentLikes.length > 0) && (
                    <span
                      className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                        activeTab === "likes"
                          ? "bg-white/20 text-white"
                          : "bg-accent text-white"
                      }`}
                    >
                      {receivedLikes.length}
                    </span>
                  )}
                </button>
              </div>

              {/* Refresh Button */}
              <button
                onClick={() => {
                  if (activeTab === "discover") {
                    refreshFeed();
                  } else {
                    fetchLikes();
                  }
                }}
                className="btn btn-secondary px-4 py-2 text-xs font-bold shadow-xs flex items-center gap-2 self-end sm:self-auto"
              >
                <RefreshCw
                  className={`w-3.5 h-3.5 ${
                    feedLoading || likesLoading ? "animate-spin text-accent" : ""
                  }`}
                />
                <span>Refresh</span>
              </button>
            </div>

            {/* TAB 1: DISCOVER SINGLES */}
            {activeTab === "discover" && (
              <>
                {/* Search Bar Row (Gender filter removed per requirement 3) */}
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 mb-6 p-2 rounded-2xl bg-white border border-border shadow-xs">
                  <div className="relative flex-1">
                    <Search className="w-4 h-4 text-text-tertiary absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search name, city, job, passions..."
                      className="w-full pl-9 pr-3 py-2 text-xs font-medium bg-surface-muted/60 rounded-xl border border-transparent focus:border-accent focus:bg-white focus:outline-none transition-all placeholder:text-text-tertiary"
                    />
                  </div>
                  {searchQuery && (
                    <button
                      onClick={() => setSearchQuery("")}
                      className="text-xs font-bold text-text-secondary hover:text-text px-3 py-1.5 self-end sm:self-auto"
                    >
                      Clear
                    </button>
                  )}
                </div>

                {/* Profile Grid or Loading / Empty States */}
                {feedLoading ? (
                  <div className="w-full py-24 flex flex-col items-center justify-center">
                    <div className="w-10 h-10 border-2 border-border border-t-accent rounded-full animate-spin mb-3" />
                    <p className="text-xs font-bold text-text-secondary">
                      Curating profiles near you...
                    </p>
                  </div>
                ) : filteredProfiles.length > 0 ? (
                  <ProfileGrid
                    profiles={filteredProfiles}
                    onSelectProfile={setSelectedProfile}
                    onQuickLike={(targetProfile) => handleLike(targetProfile)}
                    onQuickDislike={(targetProfile) => handleDislike(targetProfile)}
                  />
                ) : (
                  <div className="card p-10 text-center max-w-md mx-auto my-12 border border-border/80 shadow-sm">
                    <div className="w-14 h-14 rounded-full bg-accent-soft text-accent flex items-center justify-center mx-auto mb-4">
                      <Users className="w-7 h-7" />
                    </div>
                    <h3 className="text-xl font-bold font-display text-text mb-2">
                      No profiles match your search
                    </h3>
                    <p className="text-xs text-text-secondary mb-6 leading-relaxed">
                      Try clearing your search query to see more wonderful people nearby.
                    </p>
                    <div className="flex items-center justify-center gap-2">
                      {searchQuery && (
                        <button
                          onClick={() => setSearchQuery("")}
                          className="btn btn-secondary px-4 py-2 text-xs font-bold"
                        >
                          Clear Search
                        </button>
                      )}
                      <button
                        onClick={refreshFeed}
                        className="btn btn-primary px-4 py-2 text-xs font-bold"
                      >
                        Refresh Feed
                      </button>
                    </div>
                  </div>
                )}
              </>
            )}

            {/* TAB 2: LIKES SUB-PAGE (LIKES SENT & RECEIVED) */}
            {activeTab === "likes" && (
              <div className="space-y-6 animate-in fade-in duration-200">
                {/* Sub-Tabs: Received vs Sent */}
                <div className="flex items-center gap-2 border-b border-border/80 pb-3">
                  <button
                    onClick={() => setLikesSubTab("received")}
                    className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
                      likesSubTab === "received"
                        ? "bg-accent text-white shadow-xs"
                        : "bg-surface-muted text-text-secondary hover:text-text hover:bg-border/60"
                    }`}
                  >
                    <Heart className="w-3.5 h-3.5 fill-current" />
                    <span>Received Likes</span>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/20 font-extrabold">
                      {receivedLikes.length}
                    </span>
                  </button>

                  <button
                    onClick={() => setLikesSubTab("sent")}
                    className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
                      likesSubTab === "sent"
                        ? "bg-text text-white shadow-xs"
                        : "bg-surface-muted text-text-secondary hover:text-text hover:bg-border/60"
                    }`}
                  >
                    <Heart className="w-3.5 h-3.5" />
                    <span>Sent Likes</span>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/20 font-extrabold">
                      {sentLikes.length}
                    </span>
                  </button>

                  <button
                    onClick={() => setLikesSubTab("disliked")}
                    className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
                      likesSubTab === "disliked"
                        ? "bg-text text-white shadow-xs"
                        : "bg-surface-muted text-text-secondary hover:text-text hover:bg-border/60"
                    }`}
                  >
                    <X className="w-3.5 h-3.5 stroke-[2.5]" />
                    <span>Disliked</span>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/20 font-extrabold">
                      {dislikedProfiles.length}
                    </span>
                  </button>
                </div>

                {likesLoading ? (
                  <div className="w-full py-24 flex flex-col items-center justify-center">
                    <div className="w-10 h-10 border-2 border-border border-t-accent rounded-full animate-spin mb-3" />
                    <p className="text-xs font-bold text-text-secondary">
                      Loading likes activity...
                    </p>
                  </div>
                ) : likesSubTab === "received" ? (
                  /* RECEIVED LIKES LIST */
                  receivedLikes.length > 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                      {receivedLikes.map((item) => {
                        const prof = item.profile;
                        const photo = prof.photos?.[0];
                        return (
                          <div
                            key={item.id}
                            onClick={() => setSelectedProfile(prof)}
                            className="group relative rounded-3xl overflow-hidden bg-white border border-border shadow-sm hover:shadow-lg transition-all duration-300 cursor-pointer flex flex-col"
                          >
                            <div className="relative aspect-[3/4] w-full bg-surface-muted overflow-hidden">
                              {photo ? (
                                <img
                                  src={photo}
                                  alt={prof.name}
                                  className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
                                />
                              ) : (
                                <div className="w-full h-full flex flex-col items-center justify-center bg-accent-soft p-6">
                                  <div className="w-16 h-16 rounded-full bg-white shadow-xs flex items-center justify-center font-bold text-2xl text-accent mb-2">
                                    {prof.name?.charAt(0) || "U"}
                                  </div>
                                </div>
                              )}

                              {/* Gradient Scrim */}
                              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent pointer-events-none" />

                              {/* Top Banner: Liked you */}
                              <div className="absolute top-3 left-3 z-20">
                                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/95 text-accent text-[11px] font-extrabold shadow-sm backdrop-blur-md">
                                  <Heart className="w-3.5 h-3.5 fill-accent" />
                                  <span>Liked You</span>
                                </span>
                              </div>

                              {/* Action Buttons on photo */}
                              <div className="absolute bottom-3 right-3 z-20 flex items-center gap-2">
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleDislike(prof);
                                  }}
                                  className="w-11 h-11 rounded-full bg-white/95 hover:bg-red-50 text-text-secondary hover:text-danger flex items-center justify-center shadow-md backdrop-blur-md hover:scale-110 active:scale-95 transition-all"
                                  title="Dislike / Pass"
                                  aria-label="Pass"
                                >
                                  <X className="w-5 h-5 stroke-[2.5]" />
                                </button>

                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleLike(prof);
                                  }}
                                  className="btn btn-primary px-4 py-2.5 text-xs font-bold shadow-md hover:scale-105 active:scale-95 transition-all"
                                  title="Like Back"
                                >
                                  <Heart className="w-4 h-4 fill-white" />
                                  <span>Like Back</span>
                                </button>
                              </div>

                              {/* Info Overlay */}
                              <div className="absolute bottom-0 left-0 right-32 p-4 text-white z-10 pointer-events-none">
                                <h3 className="text-xl font-extrabold font-display tracking-tight text-white drop-shadow-sm truncate">
                                  {prof.name}, {prof.age}
                                </h3>
                                {prof.address && (
                                  <p className="text-xs text-white/85 truncate flex items-center gap-1 mt-0.5">
                                    <MapPin className="w-3 h-3 text-accent flex-shrink-0" />
                                    <span>{prof.address}</span>
                                  </p>
                                )}
                              </div>
                            </div>

                            {/* Card footer details */}
                            <div className="p-4 flex-1 flex flex-col justify-between gap-2">
                              {prof.bio && (
                                <p className="text-xs text-text-secondary line-clamp-2 leading-relaxed">
                                  &ldquo;{prof.bio}&rdquo;
                                </p>
                              )}
                              {prof.interests && prof.interests.length > 0 && (
                                <div className="flex flex-wrap gap-1.5 pt-1">
                                  {prof.interests.slice(0, 3).map((tag) => (
                                    <span
                                      key={tag}
                                      className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-[#F5F3EF] text-text-secondary border border-border/60"
                                    >
                                      {tag}
                                    </span>
                                  ))}
                                </div>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="card p-10 text-center max-w-md mx-auto my-12 border border-border/80 shadow-sm">
                      <div className="w-14 h-14 rounded-full bg-accent-soft text-accent flex items-center justify-center mx-auto mb-4">
                        <Heart className="w-7 h-7" />
                      </div>
                      <h3 className="text-xl font-bold font-display text-text mb-2">
                        No received likes yet
                      </h3>
                      <p className="text-xs text-text-secondary mb-6 leading-relaxed">
                        When people discover your card and send a like, they will show up right here so you can like them back!
                      </p>
                      <button
                        onClick={() => setActiveTab("discover")}
                        className="btn btn-primary px-6 py-2.5 text-xs font-bold"
                      >
                        Explore Discover
                      </button>
                    </div>
                  )
                ) : likesSubTab === "sent" ? (
                  /* SENT LIKES LIST */
                  sentLikes.length > 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                      {sentLikes.map((item) => {
                        const prof = item.profile;
                        const photo = prof.photos?.[0];
                        return (
                          <div
                            key={item.id}
                            onClick={() => setSelectedProfile(prof)}
                            className="group relative rounded-3xl overflow-hidden bg-white border border-border shadow-sm hover:shadow-lg transition-all duration-300 cursor-pointer flex flex-col"
                          >
                            <div className="relative aspect-[3/4] w-full bg-surface-muted overflow-hidden">
                              {photo ? (
                                <img
                                  src={photo}
                                  alt={prof.name}
                                  className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
                                />
                              ) : (
                                <div className="w-full h-full flex flex-col items-center justify-center bg-accent-soft p-6">
                                  <div className="w-16 h-16 rounded-full bg-white shadow-xs flex items-center justify-center font-bold text-2xl text-accent mb-2">
                                    {prof.name?.charAt(0) || "U"}
                                  </div>
                                </div>
                              )}

                              {/* Gradient Scrim */}
                              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent pointer-events-none" />

                              {/* Status Pill */}
                              <div className="absolute top-3 left-3 z-20">
                                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/60 text-white text-[11px] font-bold backdrop-blur-md">
                                  <Clock className="w-3.5 h-3.5 text-amber-400" />
                                  <span>Liked • Pending</span>
                                </span>
                              </div>

                              {/* Chat CTA Button */}
                              <div className="absolute bottom-3 right-3 z-20">
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleMessageFromDetail(prof);
                                  }}
                                  className="btn btn-secondary px-3.5 py-2 text-xs font-bold shadow-md hover:scale-105 active:scale-95 transition-all flex items-center gap-1.5"
                                >
                                  <MessageCircle className="w-3.5 h-3.5 text-accent" />
                                  <span>Message</span>
                                </button>
                              </div>

                              {/* Info Overlay */}
                              <div className="absolute bottom-0 left-0 right-32 p-4 text-white z-10 pointer-events-none">
                                <h3 className="text-xl font-extrabold font-display tracking-tight text-white drop-shadow-sm truncate">
                                  {prof.name}, {prof.age}
                                </h3>
                                {prof.address && (
                                  <p className="text-xs text-white/85 truncate flex items-center gap-1 mt-0.5">
                                    <MapPin className="w-3 h-3 text-accent flex-shrink-0" />
                                    <span>{prof.address}</span>
                                  </p>
                                )}
                              </div>
                            </div>

                            {/* Card footer details */}
                            <div className="p-4 flex-1 flex flex-col justify-between gap-2">
                              {prof.bio ? (
                                <p className="text-xs text-text-secondary line-clamp-2 leading-relaxed">
                                  &ldquo;{prof.bio}&rdquo;
                                </p>
                              ) : (
                                <p className="text-xs text-text-tertiary italic">
                                  Liked profile
                                </p>
                              )}
                              {prof.interests && prof.interests.length > 0 && (
                                <div className="flex flex-wrap gap-1.5 pt-1">
                                  {prof.interests.slice(0, 3).map((tag) => (
                                    <span
                                      key={tag}
                                      className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-[#F5F3EF] text-text-secondary border border-border/60"
                                    >
                                      {tag}
                                    </span>
                                  ))}
                                </div>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="card p-10 text-center max-w-md mx-auto my-12 border border-border/80 shadow-sm">
                      <div className="w-14 h-14 rounded-full bg-accent-soft text-accent flex items-center justify-center mx-auto mb-4">
                        <Heart className="w-7 h-7" />
                      </div>
                      <h3 className="text-xl font-bold font-display text-text mb-2">
                        No sent likes yet
                      </h3>
                      <p className="text-xs text-text-secondary mb-6 leading-relaxed">
                        When you like cards in Discover, they will appear here so you can keep track of everyone you are interested in!
                      </p>
                      <button
                        onClick={() => setActiveTab("discover")}
                        className="btn btn-primary px-6 py-2.5 text-xs font-bold"
                      >
                        Explore Discover
                      </button>
                    </div>
                  )
                ) : (
                  /* DISLIKED PROFILES LIST */
                  dislikedProfiles.length > 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                      {dislikedProfiles.map((item) => {
                        const prof = item.profile;
                        const photo = prof.photos?.[0];
                        return (
                          <div
                            key={item.id}
                            onClick={() => setSelectedProfile(prof)}
                            className="group relative rounded-3xl overflow-hidden bg-white border border-border shadow-sm hover:shadow-lg transition-all duration-300 cursor-pointer flex flex-col"
                          >
                            <div className="relative aspect-[3/4] w-full bg-surface-muted overflow-hidden">
                              {photo ? (
                                <img
                                  src={photo}
                                  alt={prof.name}
                                  className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500 filter grayscale-[20%] group-hover:grayscale-0"
                                />
                              ) : (
                                <div className="w-full h-full flex flex-col items-center justify-center bg-accent-soft p-6">
                                  <div className="w-16 h-16 rounded-full bg-white shadow-xs flex items-center justify-center font-bold text-2xl text-accent mb-2">
                                    {prof.name?.charAt(0) || "U"}
                                  </div>
                                </div>
                              )}

                              {/* Gradient Scrim */}
                              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent pointer-events-none" />

                              {/* Status Pill */}
                              <div className="absolute top-3 left-3 z-20">
                                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-black/60 text-white text-[11px] font-bold backdrop-blur-md">
                                  <X className="w-3 h-3 stroke-[2.5] text-danger" />
                                  <span>Passed</span>
                                </span>
                              </div>

                              {/* Reconsider Action Button */}
                              <div className="absolute bottom-3 right-3 z-20">
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleLike(prof);
                                  }}
                                  className="btn btn-primary px-3.5 py-2 text-xs font-bold shadow-md hover:scale-105 active:scale-95 transition-all flex items-center gap-1.5"
                                  title="Reconsider and send like"
                                >
                                  <Heart className="w-3.5 h-3.5 fill-white" />
                                  <span>Reconsider</span>
                                </button>
                              </div>

                              {/* Info Overlay */}
                              <div className="absolute bottom-0 left-0 right-36 p-4 text-white z-10 pointer-events-none">
                                <h3 className="text-xl font-extrabold font-display tracking-tight text-white drop-shadow-sm truncate">
                                  {prof.name}, {prof.age}
                                </h3>
                                {prof.address && (
                                  <p className="text-xs text-white/85 truncate flex items-center gap-1 mt-0.5">
                                    <MapPin className="w-3 h-3 text-accent flex-shrink-0" />
                                    <span>{prof.address}</span>
                                  </p>
                                )}
                              </div>
                            </div>

                            {/* Card footer details */}
                            <div className="p-4 flex-1 flex flex-col justify-between gap-2">
                              {prof.bio ? (
                                <p className="text-xs text-text-secondary line-clamp-2 leading-relaxed">
                                  &ldquo;{prof.bio}&rdquo;
                                </p>
                              ) : (
                                <p className="text-xs text-text-tertiary italic">
                                  Passed profile
                                </p>
                              )}
                              {prof.interests && prof.interests.length > 0 && (
                                <div className="flex flex-wrap gap-1.5 pt-1">
                                  {prof.interests.slice(0, 3).map((tag) => (
                                    <span
                                      key={tag}
                                      className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-[#F5F3EF] text-text-secondary border border-border/60"
                                    >
                                      {tag}
                                    </span>
                                  ))}
                                </div>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="card p-10 text-center max-w-md mx-auto my-12 border border-border/80 shadow-sm">
                      <div className="w-14 h-14 rounded-full bg-surface-muted text-text-secondary flex items-center justify-center mx-auto mb-4">
                        <X className="w-7 h-7 stroke-[2.5]" />
                      </div>
                      <h3 className="text-xl font-bold font-display text-text mb-2">
                        No disliked profiles
                      </h3>
                      <p className="text-xs text-text-secondary mb-6 leading-relaxed">
                        Anyone you pass on in Discover will be kept here in case you want to reconsider and give them a chance!
                      </p>
                      <button
                        onClick={() => setActiveTab("discover")}
                        className="btn btn-primary px-6 py-2.5 text-xs font-bold"
                      >
                        Explore Discover
                      </button>
                    </div>
                  )
                )}
              </div>
            )}
          </>
        )}
      </main>

      {/* Profile Detail Sheet / Modal */}
      {selectedProfile && (
        <ProfileDetailModal
          profile={selectedProfile}
          onClose={() => setSelectedProfile(null)}
          onLike={(prof) => handleLike(prof, { closeDetail: false })}
          onDislike={(prof) => handleDislike(prof, { closeDetail: true })}
          onMessage={handleMessageFromDetail}
        />
      )}

      {/* Modals & Toasts */}
      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
        onSuccess={() => {
          setIsOnboardingDismissed(false);
          refreshFeed();
          fetchLikes();
        }}
      />

      <OnboardingModal
        isOpen={isOnboardingOpen}
        onComplete={() => {
          setIsOnboardingDismissed(true);
          refreshFeed();
          fetchLikes();
        }}
        onClose={() => {
          setIsOnboardingDismissed(true);
        }}
      />

      <MatchModal
        isOpen={isMatchModalOpen}
        onClose={() => setIsMatchModalOpen(false)}
        currentUserProfile={profile}
        matchedProfile={matchedProfile}
        matchId={activeMatchId || undefined}
        onOpenChat={(mId) => {
          setActiveMatchId(mId);
          setActiveChatProfile(matchedProfile);
        }}
      />

      <NotificationToast
        notification={incomingNotification}
        onClose={() => setIncomingNotification(null)}
        onLikeBack={handleLikeBack}
      />
    </div>
  );
}

export default function Home() {
  return (
    <AuthProvider>
      <DiscoverContent />
    </AuthProvider>
  );
}
