import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  companies: defineTable({
    name: v.string(),
    slug: v.string(),
    logoUrl: v.optional(v.string()),
    primaryColor: v.optional(v.string()),
    isActive: v.boolean(),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_slug", ["slug"])
    .index("by_active", ["isActive"]),

  users: defineTable({
    clerkId: v.string(), // Clerk user ID for authentication
    email: v.string(),
    name: v.string(),
    role: v.union(
      v.literal("platform_admin"),
      v.literal("company_admin"),
      v.literal("participant")
    ),
    companyId: v.optional(v.id("companies")),
    isActive: v.boolean(),
    lastLoginAt: v.optional(v.number()),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_clerk_id", ["clerkId"]) // Primary lookup for Clerk integration
    .index("by_email", ["email"])
    .index("by_company", ["companyId"])
    .index("by_role", ["role"])
    .index("by_company_role", ["companyId", "role"]),

  contests: defineTable({
    companyId: v.id("companies"),
    name: v.string(),
    description: v.string(),
    contestType: v.string(),
    startDate: v.number(),
    endDate: v.number(),
    maxPlayers: v.number(),
    scoringRules: v.object({
      pointsPerHomerun: v.number(),
      customRules: v.optional(v.any()),
    }),
    status: v.union(
      v.literal("draft"),
      v.literal("active"),
      v.literal("completed"),
      v.literal("cancelled")
    ),
    invitationCode: v.string(),
    isPrivate: v.boolean(),
    createdBy: v.id("users"),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_company", ["companyId"])
    .index("by_status", ["status"])
    .index("by_company_status", ["companyId", "status"])
    .index("by_invitation_code", ["invitationCode"])
    .index("by_date_range", ["startDate", "endDate"]),

  players: defineTable({
    externalId: v.string(),
    name: v.string(),
    team: v.string(),
    position: v.optional(v.string()),
    sport: v.string(),
    isActive: v.boolean(),
    lastStatsUpdate: v.number(),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_external_id", ["externalId"])
    .index("by_sport", ["sport"])
    .index("by_team", ["team"])
    .index("by_sport_active", ["sport", "isActive"]),

  playerStats: defineTable({
    playerId: v.id("players"),
    date: v.number(),
    sport: v.string(),
    stats: v.object({
      homeRuns: v.optional(v.number()),
      hits: v.optional(v.number()),
      points: v.optional(v.number()),
      touchdowns: v.optional(v.number()),
    }),
    createdAt: v.number(),
  })
    .index("by_player", ["playerId"])
    .index("by_date", ["date"])
    .index("by_player_date", ["playerId", "date"])
    .index("by_sport_date", ["sport", "date"]),

  contestEntries: defineTable({
    contestId: v.id("contests"),
    userId: v.id("users"),
    companyId: v.id("companies"),
    selectedPlayers: v.array(v.id("players")),
    totalScore: v.number(),
    lastScoreUpdate: v.number(),
    joinedAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_contest", ["contestId"])
    .index("by_user", ["userId"])
    .index("by_contest_user", ["contestId", "userId"])
    .index("by_contest_score", ["contestId", "totalScore"])
    .index("by_company", ["companyId"]),
});