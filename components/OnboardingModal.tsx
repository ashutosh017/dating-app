"use client";

import React, { useState } from "react";
import { X, Check, Plus, Sparkles, MapPin, Camera, User, Heart } from "lucide-react";
import { useAuth } from "@/context/AuthContext";

const INTEREST_CATEGORIES = [
  {
    category: "Sports & Fitness",
    items: [
      "Gym & Lifting",
      "Running",
      "Hiking",
      "Bouldering",
      "Yoga & Pilates",
      "Swimming",
      "Cycling",
      "Tennis & Pickleball",
      "Boxing",
      "Skiing & Snowboarding",
    ],
  },
  {
    category: "Food & Drinks",
    items: [
      "Coffee & Cafes",
      "Matcha Lattes",
      "Cooking & Baking",
      "Foodie & Street Food",
      "Wine & Cocktails",
      "Sushi & Ramen",
      "Boba",
      "Plant-based",
      "Craft Beer",
      "Dessert Hunting",
    ],
  },
  {
    category: "Arts & Creativity",
    items: [
      "Film Photography",
      "Painting & Drawing",
      "Graphic Design",
      "Cinema & Movies",
      "Creative Writing",
      "Fashion & Styling",
      "Museums & Galleries",
      "Architecture",
      "Ceramics & Pottery",
      "Interior Design",
    ],
  },
  {
    category: "Music & Entertainment",
    items: [
      "Live Concerts",
      "Vinyl Records",
      "Indie Rock",
      "Hip Hop & Rap",
      "Techno & House",
      "R&B & Soul",
      "Stand-up Comedy",
      "Board Games",
      "Video Games",
      "Anime & Manga",
    ],
  },
  {
    category: "Lifestyle & Learning",
    items: [
      "Reading & Books",
      "Travel & Backpacking",
      "Tech & Startups",
      "Dogs & Pets",
      "Cats",
      "Urban Gardening",
      "Thrifting & Vintage",
      "Podcasts",
      "Volunteering",
      "Astrology & Tarot",
    ],
  },
];

const GENDERS = [
  { label: "Woman", value: "woman" },
  { label: "Man", value: "man" },
  { label: "Non-Binary", value: "non-binary" },
];

const ORIENTATIONS = [
  { label: "Straight", value: "straight" },
  { label: "Bisexual", value: "bisexual" },
  { label: "Lesbian", value: "lesbian" },
  { label: "Gay", value: "gay" },
  { label: "Queer", value: "queer" },
];

const INTERESTED_IN_OPTIONS = [
  { label: "Women", value: "woman" },
  { label: "Men", value: "man" },
  { label: "Everyone", value: "everyone" },
];

interface OnboardingModalProps {
  isOpen: boolean;
  onComplete: () => void;
  onClose?: () => void;
}

export function OnboardingModal({ isOpen, onComplete, onClose }: OnboardingModalProps) {
  const { profile, updateProfile, user } = useAuth();
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Form State
  const [name, setName] = useState(profile?.name || user?.displayName || "");
  const [age, setAge] = useState(profile?.age ? String(profile.age) : "");
  const [gender, setGender] = useState(profile?.gender || "");
  const [sexualOrientation, setSexualOrientation] = useState(profile?.sexualOrientation || "");
  const [interestedIn, setInterestedIn] = useState<string[]>(profile?.interestedIn || []);

  const [address, setAddress] = useState(profile?.address || "");
  const [education, setEducation] = useState(profile?.education || "");
  const [profession, setProfession] = useState(profile?.profession || "");
  const [company, setCompany] = useState(profile?.company || "");
  const [bio, setBio] = useState(profile?.bio || "");

  const [photos, setPhotos] = useState<string[]>(profile?.photos ? profile.photos.slice(0, 3) : []);
  const [selectedInterests, setSelectedInterests] = useState<string[]>(profile?.interests || []);
  const [activeCategoryTab, setActiveCategoryTab] = useState(0);

  if (!isOpen) return null;

  const handleInterestedInToggle = (val: string) => {
    if (val === "everyone") {
      setInterestedIn(["everyone"]);
      return;
    }

    const withoutEveryone = interestedIn.filter((i) => i !== "everyone");
    if (withoutEveryone.includes(val)) {
      setInterestedIn(withoutEveryone.filter((i) => i !== val));
    } else {
      setInterestedIn([...withoutEveryone, val]);
    }
  };

  const handleInterestToggle = (interest: string) => {
    if (selectedInterests.includes(interest)) {
      setSelectedInterests(selectedInterests.filter((i) => i !== interest));
    } else {
      if (selectedInterests.length < 7) {
        setSelectedInterests([...selectedInterests, interest]);
      } else {
        setError("You can choose up to 7 passions.");
      }
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (photos.length >= 3) {
      setError("Maximum 3 photos allowed.");
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      if (res.ok) {
        const data = await res.json();
        if (data.url) {
          setPhotos((prev) => [...prev, data.url].slice(0, 3));
        }
      } else {
        setError("Failed to upload photo. Please try another image.");
      }
    } catch (err) {
      console.error("Upload failed:", err);
      setError("Network error uploading photo.");
    } finally {
      setLoading(false);
    }
  };

  const removePhoto = (index: number) => {
    setPhotos(photos.filter((_, i) => i !== index));
  };

  const canContinueStep1 =
    name.trim().length > 0 &&
    age.trim().length > 0 &&
    gender !== "" &&
    sexualOrientation !== "" &&
    interestedIn.length > 0;
  const canContinueStep2 = address.trim().length > 0;
  const canContinueStep3 = photos.length > 0 && photos.length <= 3;

  const handleSubmit = async () => {
    if (photos.length === 0) {
      setError("Please upload at least 1 photo.");
      setStep(3);
      return;
    }

    setLoading(true);
    setError(null);
    try {
      await updateProfile({
        name: name.trim(),
        age: parseInt(age, 10) || 21,
        gender,
        sexualOrientation,
        interestedIn,
        address: address.trim(),
        education: education.trim(),
        profession: profession.trim(),
        company: company.trim(),
        bio: bio.trim(),
        photos: photos.slice(0, 3),
        interests: selectedInterests,
        verified: false,
      });
      onComplete();
    } catch (err) {
      console.error("Profile save error:", err);
      setError("Failed to save profile. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/65 backdrop-blur-md overflow-y-auto animate-in fade-in duration-200">
      <div className="relative w-full max-w-xl card p-6 sm:p-8 my-6 bg-white border border-border shadow-2xl">
        {/* Step Indicator Header */}
        <div className="flex items-center justify-between border-b border-border/80 pb-4 mb-6">
          <div>
            <span className="text-[11px] font-bold text-accent uppercase tracking-wider">
              Step {step} of 4
            </span>
            <h2 className="text-xl sm:text-2xl font-bold font-display text-text tracking-tight mt-0.5">
              {step === 1 && "Create Your Dating Card"}
              {step === 2 && "Location & Background"}
              {step === 3 && "Photos (Upload 1 to 3)"}
              {step === 4 && "Passions & Chemistry"}
            </h2>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5">
              {[1, 2, 3, 4].map((s) => (
                <div
                  key={s}
                  className={`h-2 rounded-full transition-all duration-300 ${
                    s === step
                      ? "w-7 bg-accent"
                      : s < step
                      ? "w-2.5 bg-emerald-500"
                      : "w-2.5 bg-surface-muted"
                  }`}
                />
              ))}
            </div>

            <button
              type="button"
              onClick={onClose || onComplete}
              className="w-8 h-8 rounded-full bg-surface-muted hover:bg-surface-hover text-text-secondary hover:text-text flex items-center justify-center transition-all ml-1 hover:scale-105 active:scale-95"
              aria-label="Close"
              title="Close"
            >
              <X className="w-4 h-4 stroke-[2.5]" />
            </button>
          </div>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-xl bg-danger-soft border border-danger/20 text-danger text-xs font-semibold">
            {error}
          </div>
        )}

        {/* STEP 1: Basic Bio */}
        {step === 1 && (
          <div className="space-y-4">
            <div className="grid grid-cols-3 gap-3">
              <div className="col-span-2">
                <label className="block text-xs font-bold text-text-secondary uppercase mb-1.5">
                  First Name *
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your first name"
                  className="input"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-text-secondary uppercase mb-1.5">
                  Age *
                </label>
                <input
                  type="number"
                  min="18"
                  max="99"
                  value={age}
                  onChange={(e) => setAge(e.target.value)}
                  placeholder="24"
                  className="input"
                  required
                />
              </div>
            </div>

            {/* Gender */}
            <div>
              <label className="block text-xs font-bold text-text-secondary uppercase mb-1.5">
                I identify as *
              </label>
              <div className="flex flex-wrap gap-2">
                {GENDERS.map((g) => (
                  <button
                    key={g.value}
                    type="button"
                    onClick={() => setGender(g.value)}
                    className={`px-4 py-2 rounded-full text-xs font-bold transition-all ${
                      gender === g.value
                        ? "bg-text text-white shadow-xs"
                        : "bg-surface-muted text-text-secondary hover:text-text hover:bg-border/60"
                    }`}
                  >
                    {g.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Sexual Orientation */}
            <div>
              <label className="block text-xs font-bold text-text-secondary uppercase mb-1.5">
                Orientation *
              </label>
              <div className="flex flex-wrap gap-2">
                {ORIENTATIONS.map((o) => (
                  <button
                    key={o.value}
                    type="button"
                    onClick={() => setSexualOrientation(o.value)}
                    className={`px-4 py-2 rounded-full text-xs font-bold transition-all ${
                      sexualOrientation === o.value
                        ? "bg-accent text-white shadow-xs"
                        : "bg-surface-muted text-text-secondary hover:text-text hover:bg-border/60"
                    }`}
                  >
                    {o.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Interested In: Preference */}
            <div>
              <label className="block text-xs font-bold text-text-secondary uppercase mb-1.5">
                Show Me (Who do you want to meet?) *
              </label>
              <div className="flex flex-wrap gap-2">
                {INTERESTED_IN_OPTIONS.map((opt) => {
                  const isSelected = interestedIn.includes(opt.value);
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => handleInterestedInToggle(opt.value)}
                      className={`px-4 py-2 rounded-full text-xs font-bold transition-all flex items-center gap-1.5 ${
                        isSelected
                          ? "bg-emerald-600 text-white shadow-xs"
                          : "bg-surface-muted text-text-secondary hover:text-text hover:bg-border/60"
                      }`}
                    >
                      {isSelected && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                      <span>{opt.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* STEP 2: Location, Career & Education */}
        {step === 2 && (
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-text-secondary uppercase mb-1.5">
                City or Neighborhood *
              </label>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="e.g. Bandra, Mumbai or Brooklyn, NY"
                className="input"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-text-secondary uppercase mb-1.5">
                  Profession / Role
                </label>
                <input
                  type="text"
                  value={profession}
                  onChange={(e) => setProfession(e.target.value)}
                  placeholder="e.g. Brand Designer"
                  className="input"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-text-secondary uppercase mb-1.5">
                  Company
                </label>
                <input
                  type="text"
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  placeholder="e.g. Studio Bloom"
                  className="input"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-text-secondary uppercase mb-1.5">
                College / Education
              </label>
              <input
                type="text"
                value={education}
                onChange={(e) => setEducation(e.target.value)}
                placeholder="e.g. University of Delhi"
                className="input"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-text-secondary uppercase mb-1.5">
                Bio (Tell your story)
              </label>
              <textarea
                rows={3}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="A couple sentences about your passions, vibe, and what makes you smile..."
                className="input resize-none"
              />
            </div>
          </div>
        )}

        {/* STEP 3: Photos (1 to 3) */}
        {step === 3 && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <label className="block text-xs font-bold text-text-secondary uppercase">
                Photos (1 to 3 photos) *
              </label>
              <span
                className={`text-xs font-bold ${
                  photos.length === 3 ? "text-accent font-black" : "text-text-secondary"
                }`}
              >
                {photos.length} / 3 photos
              </span>
            </div>

            <div className="grid grid-cols-3 gap-3">
              {photos.map((url, idx) => (
                <div
                  key={idx}
                  className="relative aspect-[3/4] rounded-2xl overflow-hidden bg-surface-muted border border-border shadow-xs group"
                >
                  <img src={url} alt={`Photo ${idx + 1}`} className="w-full h-full object-cover" />
                  <button
                    onClick={() => removePhoto(idx)}
                    className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-black/60 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity hover:bg-black/90 shadow-xs"
                    aria-label="Remove photo"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                  {idx === 0 && (
                    <div className="absolute bottom-1.5 left-1.5 px-2 py-0.5 rounded-full bg-white/90 backdrop-blur-sm text-[10px] font-bold text-accent shadow-xs">
                      Main Photo
                    </div>
                  )}
                </div>
              ))}

              {/* Upload Card */}
              {photos.length < 3 && (
                <label className="aspect-[3/4] rounded-2xl border-2 border-dashed border-border hover:border-accent bg-surface-muted/60 hover:bg-accent-soft/30 flex flex-col items-center justify-center cursor-pointer transition-all">
                  <div className="w-10 h-10 rounded-full bg-white shadow-xs flex items-center justify-center text-accent mb-2">
                    {loading ? (
                      <span className="w-4 h-4 border-2 border-accent border-t-transparent rounded-full animate-spin" />
                    ) : (
                      <Plus className="w-5 h-5 stroke-[2.5]" />
                    )}
                  </div>
                  <span className="text-xs font-bold text-text">
                    {loading ? "Uploading..." : "Add Photo"}
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileUpload}
                    className="hidden"
                    disabled={loading || photos.length >= 3}
                  />
                </label>
              )}
            </div>
            <p className="text-[11px] text-text-secondary">
              Upload clear, authentic portraits. First photo will be your main card cover.
            </p>
          </div>
        )}

        {/* STEP 4: Broadened Passions */}
        {step === 4 && (
          <div className="space-y-4">
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-bold text-text-secondary uppercase">
                  Select Passions &amp; Interests
                </label>
                <span className="text-xs font-bold text-accent">
                  {selectedInterests.length} / 7 selected
                </span>
              </div>
              <p className="text-xs text-text-secondary mb-3">
                Choose up to 7 passions that describe your lifestyle.
              </p>

              {/* Category Pills */}
              <div className="flex gap-1.5 overflow-x-auto pb-2 mb-3 scrollbar-none">
                {INTEREST_CATEGORIES.map((cat, idx) => (
                  <button
                    key={cat.category}
                    type="button"
                    onClick={() => setActiveCategoryTab(idx)}
                    className={`px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all ${
                      activeCategoryTab === idx
                        ? "bg-text text-white shadow-xs"
                        : "bg-surface-muted text-text-secondary hover:text-text hover:bg-border/60"
                    }`}
                  >
                    {cat.category}
                  </button>
                ))}
              </div>

              {/* Badges for active category */}
              <div className="flex flex-wrap gap-2 max-h-52 overflow-y-auto p-1">
                {INTEREST_CATEGORIES[activeCategoryTab].items.map((interest) => {
                  const isSelected = selectedInterests.includes(interest);
                  return (
                    <button
                      key={interest}
                      type="button"
                      onClick={() => handleInterestToggle(interest)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-all ${
                        isSelected
                          ? "bg-accent text-white shadow-xs scale-105"
                          : "bg-surface-muted text-text-secondary hover:text-text hover:bg-border/60"
                      }`}
                    >
                      {isSelected ? (
                        <Check className="w-3.5 h-3.5 stroke-[3] text-white" />
                      ) : (
                        <Sparkles className="w-3 h-3 text-text-tertiary" />
                      )}
                      <span>{interest}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Navigation CTAs */}
        <div className="flex items-center justify-between border-t border-border/80 pt-4 mt-6">
          {step > 1 ? (
            <button
              type="button"
              onClick={() => {
                setError(null);
                setStep((s) => (s - 1) as 1 | 2 | 3 | 4);
              }}
              className="btn btn-secondary px-5 py-2.5 text-xs font-bold"
            >
              Back
            </button>
          ) : (
            <div />
          )}

          {step < 4 ? (
            <button
              type="button"
              onClick={() => {
                if (step === 1 && !canContinueStep1) {
                  setError("Please enter your name, age, gender, orientation, and preference.");
                  return;
                }
                if (step === 2 && !canContinueStep2) {
                  setError("Please enter your city/neighborhood.");
                  return;
                }
                if (step === 3 && !canContinueStep3) {
                  setError("Please upload at least 1 photo.");
                  return;
                }
                setError(null);
                setStep((s) => (s + 1) as 1 | 2 | 3 | 4);
              }}
              className="btn btn-primary px-6 py-2.5 text-xs font-bold"
            >
              Continue
            </button>
          ) : (
            <button
              type="button"
              onClick={handleSubmit}
              disabled={loading}
              className="btn btn-primary px-7 py-2.5 text-xs font-bold flex items-center gap-2"
            >
              <span>{loading ? "Saving Card..." : "Save Profile"}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
