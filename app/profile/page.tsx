"use client";

import React, { useState } from "react";
import { Navbar } from "@/components/Navbar";
import { AuthModal } from "@/components/AuthModal";
import { OnboardingModal } from "@/components/OnboardingModal";
import { AuthProvider, useAuth } from "@/context/AuthContext";
import {
  MapPin,
  Briefcase,
  GraduationCap,
  Edit3,
  LogOut,
  Sparkles,
  CheckCircle,
  ShieldCheck,
  Heart,
  Plus,
} from "lucide-react";

function ProfileContent() {
  const { user, profile, logout, signInWithGoogle } = useAuth();
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);

  if (!user || !profile) {
    return (
      <div className="min-h-screen flex flex-col bg-bg">
        <Navbar onOpenAuth={() => setIsAuthOpen(true)} />
        <main className="flex-1 max-w-md w-full mx-auto px-6 py-16 flex flex-col items-center justify-center text-center">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-[#FF385C] to-[#E11D48] flex items-center justify-center mb-5 shadow-glow">
            <Heart className="w-8 h-8 text-white fill-white" />
          </div>
          <h2 className="text-2xl font-bold font-display text-text mb-2">
            Sign in to view your profile
          </h2>
          <p className="text-xs sm:text-sm text-text-secondary mb-6 leading-relaxed">
            Create your dating profile, customize your photos, and start connecting with people nearby.
          </p>
          <button
            onClick={() => {
              void signInWithGoogle();
            }}
            className="btn btn-primary px-7 py-3 text-sm font-bold shadow-sm"
          >
            Sign In with Google
          </button>
        </main>
        <AuthModal isOpen={isAuthOpen} onClose={() => setIsAuthOpen(false)} />
      </div>
    );
  }

  // Calculate profile completion score
  const fields = [
    Boolean(profile.name),
    Boolean(profile.photos && profile.photos.length > 0),
    Boolean(profile.bio),
    Boolean(profile.address),
    Boolean(profile.profession),
    Boolean(profile.interests && profile.interests.length > 0),
  ];
  const completionPercentage = Math.round(
    (fields.filter(Boolean).length / fields.length) * 100
  );

  return (
    <div className="min-h-screen flex flex-col bg-bg">
      <Navbar onOpenAuth={() => setIsAuthOpen(true)} />

      <main className="flex-1 max-w-xl w-full mx-auto px-4 sm:px-6 py-6 pb-28 sm:pb-12 select-none space-y-6">
        {/* Profile Strength Card */}
        <div className="card p-4 sm:p-5 border border-border shadow-xs bg-white">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-text-secondary">
                Profile Strength
              </span>
              <span className="text-xs font-extrabold text-accent">
                {completionPercentage}%
              </span>
            </div>
            <button
              onClick={() => setIsEditOpen(true)}
              className="text-xs font-bold text-accent hover:underline flex items-center gap-1"
            >
              <Edit3 className="w-3.5 h-3.5" />
              <span>Edit Details</span>
            </button>
          </div>

          {/* Progress Bar */}
          <div className="w-full h-2 rounded-full bg-surface-muted overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-[#FF385C] to-[#E11D48] rounded-full transition-all duration-500"
              style={{ width: `${completionPercentage}%` }}
            />
          </div>

          <p className="text-[11px] text-text-secondary mt-2">
            {completionPercentage < 100
              ? "Add photos and passions to increase match recommendations by 3x."
              : "Your dating profile is in prime shape for discovery!"}
          </p>
        </div>

        {/* Live Profile Card Preview */}
        <div className="card overflow-hidden border border-border/80 shadow-md bg-white">
          {/* Main Photo Banner */}
          <div className="relative aspect-[4/5] bg-surface-muted overflow-hidden">
            {profile.photos?.[0] ? (
              <img
                src={profile.photos[0]}
                alt={profile.name}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center bg-accent-soft p-6 text-center">
                <div className="w-16 h-16 rounded-full bg-white flex items-center justify-center font-bold text-2xl text-accent mb-2 shadow-xs">
                  {profile.name?.charAt(0) || "U"}
                </div>
                <span className="text-xs font-bold text-text-secondary">
                  No main photo uploaded yet
                </span>
              </div>
            )}

            {/* Gradient Scrim */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent pointer-events-none" />

            {/* Edit Floating Button */}
            <button
              onClick={() => setIsEditOpen(true)}
              className="absolute top-4 right-4 px-3.5 py-1.5 rounded-full bg-white/95 hover:bg-white text-text flex items-center gap-1.5 text-xs font-bold shadow-sm backdrop-blur-md transition-all hover:scale-105 active:scale-95"
            >
              <Edit3 className="w-3.5 h-3.5 text-accent stroke-[2.5]" />
              <span>Edit Card</span>
            </button>

            {/* Profile Info Overlay */}
            <div className="absolute bottom-0 left-0 right-0 p-5 text-white">
              <div className="flex items-center gap-2 mb-1.5">
                <h1 className="text-3xl font-extrabold font-display text-white tracking-tight drop-shadow-sm">
                  {profile.name}, {profile.age}
                </h1>
              </div>

              <div className="flex flex-wrap gap-1.5 mb-2.5">
                {profile.address && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white/20 backdrop-blur-md text-white text-[11px] font-medium">
                    <MapPin className="w-3 h-3 text-accent" />
                    {profile.address}
                  </span>
                )}
                {profile.profession && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white/20 backdrop-blur-md text-white text-[11px] font-medium">
                    <Briefcase className="w-3 h-3" />
                    {profile.profession}
                  </span>
                )}
                {profile.education && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white/20 backdrop-blur-md text-white text-[11px] font-medium">
                    <GraduationCap className="w-3 h-3" />
                    {profile.education}
                  </span>
                )}
              </div>

              {profile.bio && (
                <p className="text-xs text-white/90 leading-relaxed bg-black/40 backdrop-blur-md p-3 rounded-xl border border-white/10">
                  &ldquo;{profile.bio}&rdquo;
                </p>
              )}
            </div>
          </div>

          {/* Photo Gallery Reel */}
          <div className="p-4 border-t border-border/80 bg-[#FAF9F6]">
            <div className="flex items-center justify-between mb-2.5">
              <span className="text-[11px] font-bold uppercase tracking-wider text-text-secondary">
                Photo Gallery ({profile.photos?.length || 0} / 3)
              </span>
              {(!profile.photos || profile.photos.length < 3) && (
                <button
                  onClick={() => setIsEditOpen(true)}
                  className="text-[11px] font-bold text-accent hover:underline flex items-center gap-1"
                >
                  <Plus className="w-3 h-3" />
                  <span>Add Photo</span>
                </button>
              )}
            </div>

            <div className="flex gap-2.5 overflow-x-auto pb-1">
              {profile.photos?.map((url, i) => (
                <div
                  key={i}
                  className="relative w-20 h-24 rounded-2xl overflow-hidden bg-surface-muted border border-border shadow-xs flex-shrink-0"
                >
                  <img src={url} alt="" className="w-full h-full object-cover" />
                  {i === 0 && (
                    <span className="absolute bottom-1 left-1 px-1.5 py-0.5 rounded bg-black/60 backdrop-blur-sm text-[9px] font-bold text-white">
                      Main
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Passions & Interests */}
          {profile.interests && profile.interests.length > 0 && (
            <div className="p-4 border-t border-border/80">
              <span className="text-[11px] font-bold uppercase tracking-wider text-text-secondary block mb-2.5 flex items-center gap-1.5">
                <Sparkles className="w-3 h-3 text-accent" />
                Passions &amp; Hobbies
              </span>
              <div className="flex flex-wrap gap-1.5">
                {profile.interests.map((tag) => (
                  <span
                    key={tag}
                    className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold bg-[#F5F3EF] text-text border border-border/70"
                  >
                    <Sparkles className="w-3 h-3 text-accent" />
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Account Details & Sign Out */}
        <div className="space-y-3">
          <div className="card p-4 flex items-center justify-between border border-border bg-white shadow-xs">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-text-tertiary block">
                Logged in Account
              </span>
              <span className="text-xs font-bold text-text">
                {user.email || user.phoneNumber || user.uid}
              </span>
            </div>

            <button
              onClick={logout}
              className="btn btn-secondary px-4 py-2 text-xs font-bold text-danger hover:bg-danger-soft hover:border-danger/30 transition-all flex items-center gap-1.5"
            >
              <LogOut className="w-3.5 h-3.5 stroke-[2.5]" />
              <span>Log out</span>
            </button>
          </div>

          <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200/80 flex items-center gap-3">
            <ShieldCheck className="w-5 h-5 text-emerald-600 flex-shrink-0" />
            <p className="text-xs text-emerald-800 font-medium leading-relaxed">
              <strong>Real-time alerts active:</strong> You&apos;ll be notified immediately when someone nearby likes your card so you can match and chat.
            </p>
          </div>
        </div>
      </main>

      <OnboardingModal
        isOpen={isEditOpen}
        onComplete={() => setIsEditOpen(false)}
        onClose={() => setIsEditOpen(false)}
      />
    </div>
  );
}

export default function ProfilePage() {
  return (
    <AuthProvider>
      <ProfileContent />
    </AuthProvider>
  );
}
