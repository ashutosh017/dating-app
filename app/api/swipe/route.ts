import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { triggerPusherEvent } from "@/lib/pusher/server";

export async function POST(req: NextRequest) {
  try {
    const { swiperId, targetId, type } = await req.json();

    if (!swiperId || !targetId || !type) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    let isMutualMatch = false;
    let matchId = `match_${Date.now()}`;

    try {
      // 1. Record Swipe in Prisma
      await prisma.swipe.upsert({
        where: {
          swiperId_targetId: {
            swiperId,
            targetId,
          },
        },
        update: { type },
        create: {
          swiperId,
          targetId,
          type,
        },
      });

      // 2. Check if this is a like
      if (type === "LIKE") {
        // Check if target user already liked swiper
        const reciprocalSwipe = await prisma.swipe.findUnique({
          where: {
            swiperId_targetId: {
              swiperId: targetId,
              targetId: swiperId,
            },
          },
        });

        if (reciprocalSwipe && reciprocalSwipe.type === "LIKE") {
          isMutualMatch = true;

          // Order user IDs predictably to maintain unique constraint
          const [u1, u2] = [swiperId, targetId].sort();
          const match = await prisma.match.upsert({
            where: {
              user1Id_user2Id: {
                user1Id: u1,
                user2Id: u2,
              },
            },
            update: {},
            create: {
              user1Id: u1,
              user2Id: u2,
            },
          });
          matchId = match.id;

          // Dispatch real-time match events to both users via Pusher
          await triggerPusherEvent(`user-${swiperId}`, "notification", {
            type: "MUTUAL_MATCH",
            matchId,
            actorId: targetId,
            message: "It's a Match! You both liked each other.",
          });

          await triggerPusherEvent(`user-${targetId}`, "notification", {
            type: "MUTUAL_MATCH",
            matchId,
            actorId: swiperId,
            message: "It's a Match! You both liked each other.",
          });
        } else {
          // One-way like: Notify the target user in real-time on their app
          await triggerPusherEvent(`user-${targetId}`, "notification", {
            type: "LIKE_RECEIVED",
            actorId: swiperId,
            message: "Someone liked your profile!",
          });
        }
      }
    } catch (dbErr) {
      console.warn("Prisma DB execution skipped (database not connected), running with simulated match logic:", dbErr);
      // For immediate preview without Postgres connection:
      if (type === "LIKE") {
        // Trigger live Pusher event
        await triggerPusherEvent(`user-${targetId}`, "notification", {
          type: "LIKE_RECEIVED",
          actorId: swiperId,
          message: "Someone liked your profile!",
        });
      }
    }

    return NextResponse.json({
      success: true,
      isMatch: isMutualMatch,
      matchId: isMutualMatch ? matchId : null,
    });
  } catch (error) {
    console.error("POST /api/swipe error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get("userId");

    if (!userId) {
      return NextResponse.json({ error: "Missing userId" }, { status: 400 });
    }

    try {
      const [sentSwipes, receivedSwipes, dislikedSwipes] = await Promise.all([
        prisma.swipe.findMany({
          where: { swiperId: userId, type: "LIKE" },
          orderBy: { createdAt: "desc" },
          include: {
            target: {
              include: { profile: true },
            },
          },
        }),
        prisma.swipe.findMany({
          where: { targetId: userId, type: "LIKE" },
          orderBy: { createdAt: "desc" },
          include: {
            swiper: {
              include: { profile: true },
            },
          },
        }),
        prisma.swipe.findMany({
          where: { swiperId: userId, type: "PASS" },
          orderBy: { createdAt: "desc" },
          include: {
            target: {
              include: { profile: true },
            },
          },
        }),
      ]);

      const sentLikes = sentSwipes
        .filter((s: any) => s.target?.profile)
        .map((s: any) => ({
          id: s.id,
          createdAt: s.createdAt.toISOString(),
          profile: s.target.profile,
        }));

      const receivedLikes = receivedSwipes
        .filter((s: any) => s.swiper?.profile)
        .map((s: any) => ({
          id: s.id,
          createdAt: s.createdAt.toISOString(),
          profile: s.swiper.profile,
        }));

      const disliked = dislikedSwipes
        .filter((s: any) => s.target?.profile)
        .map((s: any) => ({
          id: s.id,
          createdAt: s.createdAt.toISOString(),
          profile: s.target.profile,
        }));

      return NextResponse.json({ sentLikes, receivedLikes, disliked });
    } catch (dbErr) {
      console.warn("Prisma GET /api/swipe error:", dbErr);
      return NextResponse.json({ sentLikes: [], receivedLikes: [], disliked: [] });
    }
  } catch (error: any) {
    if (error?.digest === "NEXT_PRERENDER_INTERRUPTED") {
      throw error;
    }
    console.error("GET /api/swipe error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
