Created At: 2026-11-28T19:41:55+05:30

# Spec 011: Disliked Profiles Subpage

## Overview
Add a dedicated subpage/tab under the Likes/Activity section on the Discover page to review profiles you have disliked/passed on, with the ability to view their details or reconsider by liking them.

---

## 1. Backend API (`/api/swipe`)
- Update `GET /api/swipe?userId=<id>`:
  - Query all swipes where `swiperId = userId` and `type = 'PASS'`.
  - Include the target user's profile.
  - Return `{ sentLikes, receivedLikes, disliked }`.

## 2. Frontend Subpage & UI (`app/page.tsx`)
- In the Likes Activity section on Discover, add a third sub-tab:
  - **Received Likes**
  - **Sent Likes**
  - **Disliked** (with count badge)
- The Disliked view displays:
  - Profile cards of everyone the user passed on.
  - Photo, Name, Age, Location, Bio, Interests.
  - "Passed" status indicator.
  - "Reconsider / Like" action button to easily turn a pass into a like and trigger mutual match detection.
  - Clicking a card opens the full profile detail modal.
  - Clean empty state when no profiles have been disliked.
