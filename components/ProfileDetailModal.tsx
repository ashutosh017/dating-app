"use client";

import React, { useState } from "react";
import {
  X,
  Heart,
  MessageCircle,
  MapPin,
  Briefcase,
  GraduationCap,
  Sparkles,
  ChevronLeft,
  ChevronRight,
  User,
  Compass,
} from "lucide-react";
import { UserProfile } from "@/lib/types";

interface ProfileDetailModalProps {
  profile: UserProfile;
  onClose: () => void;
  onLike: (profile: UserProfile) => void;
  onDislike?: (profile: UserProfile) => void;
  onMessage: (profile: UserProfile) => void;
}

export function ProfileDetailModal({
  profile,
  onClose,
  onLike,
  onDislike,
  onMessage,
}: ProfileDetailModalProps) {
  const [photoIndex, setPhotoIndex] = useState(0);
  const [liked, setLiked] = useState(false);
  const photos = profile.photos && profile.photos.length > 0 ? profile.photos : [];
  const currentPhoto = photos[photoIndex] || photos[0];
  const hasMultiplePhotos = photos.length > 1;

  const nextPhoto = (e: React.MouseEvent) => {
    e.stopPropagation();
    setPhotoIndex((i) => (i + 1 < photos.length ? i + 1 : 0));
  };

  const prevPhoto = (e: React.MouseEvent) => {
    e.stopPropagation();
    setPhotoIndex((i) => (i > 0 ? i - 1 : photos.length - 1));
  };

  const handleLike = () => {
    setLiked(true);
    onLike(profile);
  };

  const handleDislike = () => {
    if (onDislike) {
      onDislike(profile);
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-xl max-h-[92vh] bg-surface rounded-3xl shadow-xl overflow-hidden flex flex-col border border-border">
        {/* Sticky Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-30 w-9 h-9 rounded-full bg-black/40 hover:bg-black/70 backdrop-blur-md flex items-center justify-center text-white transition-all hover:scale-105 active:scale-95 shadow-md"
          aria-label="Close"
        >
          <X className="w-4 h-4 stroke-[2.5]" />
        </button>

        {/* Scrollable Profile Body */}
        <div className="flex-1 overflow-y-auto overscroll-contain">
          {/* Main Photo Hero */}
          <div className="relative aspect-[4/5] sm:aspect-[1/1] w-full bg-surface-muted overflow-hidden">
            {currentPhoto ? (
              <img
                src={currentPhoto}
                alt={profile.name}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-tr from-accent-soft to-surface-muted">
                <span className="text-6xl font-bold font-display text-accent">
                  {profile.name?.charAt(0) || "U"}
                </span>
              </div>
            )}

            {/* Photo Indicators */}
            {hasMultiplePhotos && (
              <div className="absolute top-3 left-4 right-14 z-20 flex gap-1.5">
                {photos.map((_, i) => (
                  <div
                    key={i}
                    onClick={() => setPhotoIndex(i)}
                    className={`h-1.5 flex-1 rounded-full cursor-pointer transition-all duration-300 ${
                      i === photoIndex
                        ? "bg-white shadow-xs"
                        : "bg-white/40 hover:bg-white/70"
                    }`}
                  />
                ))}
              </div>
            )}

            {/* Photo Arrows */}
            {hasMultiplePhotos && (
              <>
                <button
                  onClick={prevPhoto}
                  className="absolute left-3 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-black/30 hover:bg-black/60 backdrop-blur-md flex items-center justify-center text-white transition-all"
                  aria-label="Previous"
                >
                  <ChevronLeft className="w-5 h-5 stroke-[2.5]" />
                </button>
                <button
                  onClick={nextPhoto}
                  className="absolute right-3 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-black/30 hover:bg-black/60 backdrop-blur-md flex items-center justify-center text-white transition-all"
                  aria-label="Next"
                >
                  <ChevronRight className="w-5 h-5 stroke-[2.5]" />
                </button>
              </>
            )}

            {/* Photo Gradient Scrim */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent pointer-events-none" />

            {/* Hero Profile Name & Badges */}
            <div className="absolute bottom-0 left-0 right-0 p-6 text-white z-10">
              <div className="flex items-center gap-2 mb-1.5">
                <h1 className="text-3xl sm:text-4xl font-extrabold font-display tracking-tight text-white drop-shadow-sm">
                  {profile.name}, {profile.age}
                </h1>
              </div>

              {/* Quick Metadata Row */}
              <div className="flex flex-wrap items-center gap-2 text-white/90 text-xs font-medium">
                {profile.address && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/20 backdrop-blur-md">
                    <MapPin className="w-3.5 h-3.5 text-accent" />
                    {profile.address}
                  </span>
                )}
                {profile.profession && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/20 backdrop-blur-md">
                    <Briefcase className="w-3.5 h-3.5" />
                    {profile.profession}
                    {profile.company && ` at ${profile.company}`}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Additional Photos Filmstrip */}
          {photos.length > 1 && (
            <div className="px-6 py-3 bg-[#F8F7F4] border-b border-border/80 flex items-center gap-2.5 overflow-x-auto">
              {photos.map((url, i) => (
                <button
                  key={i}
                  onClick={() => setPhotoIndex(i)}
                  className={`w-14 h-16 rounded-xl overflow-hidden flex-shrink-0 transition-all ${
                    i === photoIndex
                      ? "ring-2 ring-accent scale-105 shadow-sm"
                      : "opacity-60 hover:opacity-100"
                  }`}
                >
                  <img src={url} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}

          {/* Details Content Container */}
          <div className="p-6 space-y-6 bg-white">
            {/* Bio Card */}
            {profile.bio && (
              <div className="p-4 rounded-2xl bg-gradient-to-tr from-[#FAF9F6] to-[#FFF8F9] border border-border/80">
                <span className="text-[11px] font-bold uppercase tracking-wider text-accent flex items-center gap-1.5 mb-1.5">
                  <Sparkles className="w-3.5 h-3.5" />
                  About Me
                </span>
                <p className="text-sm font-medium text-text leading-relaxed italic">
                  &ldquo;{profile.bio}&rdquo;
                </p>
              </div>
            )}

            {/* Quick Facts Grid */}
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-text-secondary mb-3">
                The Basics
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {profile.gender && (
                  <div className="p-3 rounded-2xl bg-surface-hover/80 border border-border/60">
                    <span className="text-[10px] font-semibold text-text-tertiary uppercase block">
                      Gender
                    </span>
                    <span className="text-xs font-bold text-text capitalize">
                      {profile.gender}
                    </span>
                  </div>
                )}
                {profile.sexualOrientation && (
                  <div className="p-3 rounded-2xl bg-surface-hover/80 border border-border/60">
                    <span className="text-[10px] font-semibold text-text-tertiary uppercase block">
                      Orientation
                    </span>
                    <span className="text-xs font-bold text-text capitalize">
                      {profile.sexualOrientation}
                    </span>
                  </div>
                )}
                {profile.address && (
                  <div className="p-3 rounded-2xl bg-surface-hover/80 border border-border/60">
                    <span className="text-[10px] font-semibold text-text-tertiary uppercase block">
                      Location
                    </span>
                    <span className="text-xs font-bold text-text truncate block">
                      {profile.address}
                    </span>
                  </div>
                )}
                {profile.education && (
                  <div className="p-3 rounded-2xl bg-surface-hover/80 border border-border/60 col-span-2 sm:col-span-1">
                    <span className="text-[10px] font-semibold text-text-tertiary uppercase block">
                      Education
                    </span>
                    <span className="text-xs font-bold text-text truncate block">
                      {profile.education}
                    </span>
                  </div>
                )}
                {profile.profession && (
                  <div className="p-3 rounded-2xl bg-surface-hover/80 border border-border/60 col-span-2">
                    <span className="text-[10px] font-semibold text-text-tertiary uppercase block">
                      Work
                    </span>
                    <span className="text-xs font-bold text-text truncate block">
                      {profile.profession} {profile.company && `at ${profile.company}`}
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Passions & Chemistry */}
            {profile.interests && profile.interests.length > 0 && (
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-text-secondary mb-3 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-accent" />
                  Passions &amp; Interests
                </h3>
                <div className="flex flex-wrap gap-2">
                  {profile.interests.map((tag) => (
                    <span
                      key={tag}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-[#FAF9F6] text-text border border-border hover:border-accent/40 transition-colors"
                    >
                      <Sparkles className="w-3 h-3 text-accent" />
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Floating Bottom Sticky Action Dock */}
        <div className="flex-shrink-0 border-t border-border/80 p-4 bg-white/95 backdrop-blur-md flex items-center justify-between gap-3 shadow-lg">
          {/* Pass / Dislike */}
          <button
            onClick={handleDislike}
            className="w-12 h-12 rounded-full border border-border/80 bg-surface hover:bg-danger-soft text-text-secondary hover:text-danger flex items-center justify-center transition-all hover:scale-105 active:scale-95 shadow-xs"
            title="Dislike / Pass"
            aria-label="Dislike profile"
          >
            <X className="w-5 h-5 stroke-[2.5]" />
          </button>

          {/* Instant Like Button */}
          <button
            onClick={handleLike}
            className={`flex-1 btn py-3.5 text-sm font-bold shadow-md transition-all ${
              liked
                ? "bg-accent text-white shadow-glow"
                : "btn-primary hover:scale-[1.02]"
            }`}
          >
            <Heart className={`w-4 h-4 ${liked ? "fill-white" : "fill-current"}`} />
            <span>{liked ? "Liked!" : "Send Like"}</span>
          </button>

          {/* Instant Message CTA */}
          <button
            onClick={() => onMessage(profile)}
            className="flex-1 btn btn-secondary py-3.5 text-sm font-bold shadow-xs hover:border-accent hover:text-accent hover:scale-[1.02] transition-all"
          >
            <MessageCircle className="w-4 h-4" />
            <span>Chat Now</span>
          </button>
        </div>
      </div>
    </div>
  );
}
