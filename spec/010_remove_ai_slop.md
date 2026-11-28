Created At: 2026-11-28T19:30:45+05:30

# Spec 010: Remove AI Slop & Align with StageShow Craft Standards

## Overview
Purge AI-generated tropes, boilerplate clutter, and stock decorations ("AI slop") across the application, adhering to StageShow craft principles: restraint, deliberate hierarchy, human-first copy, authentic typography, and genuine dating product conventions.

---

## 1. Eliminate Stock AI Sparkles & Neon Glows
- **Remove `Sparkles` icon clutter:**
  - Interest and passion pills should be clean typographic pills without a sparkle icon prepended to each word.
  - Empty states should use deliberate domain icons (`Heart`, `Compass`, `MessageCircle`) rather than generic AI sparkles.
  - Header badges and tabs should use clean status pills or category icons rather than sparkles.
  - Remove sparkles from `MatchModal`, `ChatView`, `NotificationToast`, `AuthModal`, `ProfileDetailModal`, and `ProfileGrid`.
- **Remove neon glow effects (`shadow-glow`, `shadow-glow-spark`):**
  - Replace artificial 25px fuzzy color blurs with clean, physical elevation (`shadow-xs`, `shadow-sm`, `shadow-md`).
  - Remove `animate-bounce` on splash/loading screens in favor of calm, standard indicators.

## 2. Eliminate Marketing Boilerplate & AI Landing Page Template Clutter
- **Remove fake 3-column feature grid:**
  - Strip out the template grid ("Grid Browse", "Instant Chat", "Authentic") on the sign-in modal/card.
- **Replace breathless AI marketing copy with human, confident product copy:**
  - Remove all-caps badge `"AUTHENTIC DATING & MEANINGFUL CONNECTIONS"`.
  - Replace `"Where real chemistry happens naturally."` with `"Meet genuine singles nearby."`.
  - Replace `"Instant access to singles near you. No passwords, one click."` with `"Connect and chat with people nearby."`.

## 3. Clean Up Over-Decorated Profile & Detail Views
- **Profile Strength & Fake Recommendations Claim:**
  - Remove the claim `"Add photos and passions to increase match recommendations by 3x."` and the green shield alerts box `"Real-time alerts active: You'll be notified immediately..."`.
  - Keep profile completion as a clean, quiet meter.
- **Category & Step Names:**
  - Replace `"Passions & Chemistry"` with `"Interests"`.
  - Replace `"Photo Gallery Reel"` with `"Photos"`.
  - Replace `"New Sparks"` with `"Recent Connections"`.

## 4. Typography & Restraint
- Use sentence case rather than shouting uppercase labels.
- Let whitespace and typography group content naturally instead of boxing every single detail in nested cards and icons.
