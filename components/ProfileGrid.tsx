"use client";

import React, { useState } from "react";
import {
  MapPin,
  Briefcase,
  Heart,
  X,
  ChevronLeft,
  ChevronRight,
  Sparkles,
} from "lucide-react";
import { UserProfile } from "@/lib/types";

interface ProfileGridProps {
  profiles: UserProfile[];
  onSelectProfile: (profile: UserProfile) => void;
  onQuickLike?: (profile: UserProfile, e: React.MouseEvent) => void;
  onQuickDislike?: (profile: UserProfile, e: React.MouseEvent) => void;
}

export function ProfileGrid({
  profiles,
  onSelectProfile,
  onQuickLike,
  onQuickDislike,
}: ProfileGridProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
      {profiles.map((profile) => (
        <ProfileCard
          key={profile.id}
          profile={profile}
          onSelect={() => onSelectProfile(profile)}
          onQuickLike={onQuickLike}
          onQuickDislike={onQuickDislike}
        />
      ))}
    </div>
  );
}

interface ProfileCardProps {
  profile: UserProfile;
  onSelect: () => void;
  onQuickLike?: (profile: UserProfile, e: React.MouseEvent) => void;
  onQuickDislike?: (profile: UserProfile, e: React.MouseEvent) => void;
}

function ProfileCard({ profile, onSelect, onQuickLike, onQuickDislike }: ProfileCardProps) {
  const [photoIndex, setPhotoIndex] = useState(0);
  const [isLiked, setIsLiked] = useState(false);
  const photos = profile.photos && profile.photos.length > 0 ? profile.photos : [];
  const currentPhoto = photos[photoIndex] || photos[0];
  const hasMultiplePhotos = photos.length > 1;

  const handleNextPhoto = (e: React.MouseEvent) => {
    e.stopPropagation();
    setPhotoIndex((prev) => (prev + 1 < photos.length ? prev + 1 : 0));
  };

  const handlePrevPhoto = (e: React.MouseEvent) => {
    e.stopPropagation();
    setPhotoIndex((prev) => (prev > 0 ? prev - 1 : photos.length - 1));
  };

  const handleLikeClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsLiked(true);
    if (onQuickLike) {
      onQuickLike(profile, e);
    }
  };

  const handleDislikeClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (onQuickDislike) {
      onQuickDislike(profile, e);
    }
  };

  return (
    <div
      onClick={onSelect}
      className="group relative rounded-3xl overflow-hidden bg-surface border border-border/80 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-300 cursor-pointer select-none flex flex-col"
    >
      {/* 3:4 High-Resolution Photo Aspect Viewport */}
      <div className="relative aspect-[3/4] w-full bg-surface-muted overflow-hidden">
        {currentPhoto ? (
          <img
            src={currentPhoto}
            alt={profile.name}
            className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500 ease-out"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-b from-accent-soft to-surface-muted p-6">
            <div className="w-16 h-16 rounded-full bg-white shadow-sm flex items-center justify-center font-bold text-2xl text-accent mb-2">
              {profile.name?.charAt(0) || "U"}
            </div>
            <span className="text-xs font-semibold text-text-secondary">No photos uploaded</span>
          </div>
        )}

        {/* Multi-Photo Pagination Bars */}
        {hasMultiplePhotos && (
          <div className="absolute top-3 inset-x-3 z-20 flex gap-1.5 pointer-events-none">
            {photos.map((_, idx) => (
              <div
                key={idx}
                className={`h-1 flex-1 rounded-full transition-all duration-300 ${
                  idx === photoIndex
                    ? "bg-white shadow-xs"
                    : "bg-white/40 backdrop-blur-sm"
                }`}
              />
            ))}
          </div>
        )}

        {/* Left / Right Photo Arrows on Hover */}
        {hasMultiplePhotos && (
          <>
            <button
              onClick={handlePrevPhoto}
              className="absolute left-2.5 top-1/2 -translate-y-1/2 z-20 w-8 h-8 rounded-full bg-black/30 hover:bg-black/60 text-white flex items-center justify-center backdrop-blur-md opacity-0 group-hover:opacity-100 transition-opacity"
              aria-label="Previous photo"
            >
              <ChevronLeft className="w-4 h-4 stroke-[2.5]" />
            </button>
            <button
              onClick={handleNextPhoto}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 z-20 w-8 h-8 rounded-full bg-black/30 hover:bg-black/60 text-white flex items-center justify-center backdrop-blur-md opacity-0 group-hover:opacity-100 transition-opacity"
              aria-label="Next photo"
            >
              <ChevronRight className="w-4 h-4 stroke-[2.5]" />
            </button>
          </>
        )}

        {/* Gradient Scrim */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent pointer-events-none" />

        {/* Floating Quick Action Buttons on Photo */}
        <div className="absolute bottom-3 right-3 z-20 flex items-center gap-2">
          {/* Quick Dislike Button */}
          <button
            onClick={handleDislikeClick}
            className="w-11 h-11 rounded-full bg-white/95 hover:bg-red-50 text-text-secondary hover:text-danger flex items-center justify-center shadow-md backdrop-blur-md hover:scale-110 active:scale-95 transition-all"
            title="Dislike Profile"
            aria-label="Dislike Profile"
          >
            <X className="w-5 h-5 stroke-[2.5]" />
          </button>

          {/* Quick Like Button */}
          <button
            onClick={handleLikeClick}
            className={`w-11 h-11 rounded-full flex items-center justify-center shadow-md backdrop-blur-md hover:scale-110 active:scale-95 transition-all ${
              isLiked
                ? "bg-accent text-white shadow-glow"
                : "bg-white/95 hover:bg-accent hover:text-white text-accent"
            }`}
            title="Like Profile"
            aria-label="Like Profile"
          >
            <Heart
              className={`w-5 h-5 transition-transform ${
                isLiked ? "fill-white stroke-[2.5] scale-110" : "fill-current stroke-[2.5]"
              }`}
            />
          </button>
        </div>

        {/* Card Overlay Content */}
        <div className="absolute bottom-0 left-0 right-28 p-4 text-white z-10 pointer-events-none">
          <div className="flex items-center gap-2">
            <h3 className="text-xl font-extrabold font-display tracking-tight text-white drop-shadow-sm truncate">
              {profile.name}, {profile.age}
            </h3>
          </div>

          {profile.address && (
            <div className="flex items-center gap-1.5 text-white/85 text-xs font-medium mt-1 truncate">
              <MapPin className="w-3.5 h-3.5 text-accent flex-shrink-0" />
              <span className="truncate">{profile.address}</span>
            </div>
          )}

          {profile.profession && (
            <div className="flex items-center gap-1.5 text-white/80 text-xs font-normal mt-0.5 truncate">
              <Briefcase className="w-3.5 h-3.5 flex-shrink-0" />
              <span className="truncate">{profile.profession}</span>
            </div>
          )}
        </div>
      </div>

      {/* Card Bottom Drawer Info */}
      <div className="p-4 bg-white flex flex-col justify-between flex-1 gap-2.5">
        {profile.bio ? (
          <p className="text-xs text-text-secondary font-normal line-clamp-2 leading-relaxed">
            &ldquo;{profile.bio}&rdquo;
          </p>
        ) : (
          <p className="text-xs text-text-tertiary italic">
            Looking for authentic chemistry &amp; adventures.
          </p>
        )}

        {/* Passions Tags */}
        {profile.interests && profile.interests.length > 0 && (
          <div className="flex flex-wrap gap-1.5 pt-1">
            {profile.interests.slice(0, 3).map((tag) => (
              <span
                key={tag}
                className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-[#F5F3EF] text-text-secondary border border-border/60"
              >
                <Sparkles className="w-2.5 h-2.5 text-accent" />
                {tag}
              </span>
            ))}
            {profile.interests.length > 3 && (
              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold text-accent bg-accent-soft">
                +{profile.interests.length - 3}
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
