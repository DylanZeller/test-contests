// convex/contests.ts - Contest management functions
import { v } from "convex/values";
import { query, mutation } from "./_generated/server";

// Get all contests (Platform Admin only)
export const getAllContests = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db.query("contests").collect();
  },
});

// Get contests by company (Company Admin)
export const getContestsByCompany = query({
  args: { companyId: v.id("companies") },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("contests")
      .withIndex("by_company", (q) => q.eq("companyId", args.companyId))
      .collect();
  },
});

// Get contest statistics for a specific company (Company Admin)
export const getCompanyContestStats = query({
  args: { companyId: v.id("companies") },
  handler: async (ctx, args) => {
    const contests = await ctx.db
      .query("contests")
      .withIndex("by_company", (q) => q.eq("companyId", args.companyId))
      .collect();
    
    const activeContests = contests.filter(c => c.status === "active");
    const draftContests = contests.filter(c => c.status === "draft");
    const completedContests = contests.filter(c => c.status === "completed");
    
    return {
      totalContests: contests.length,
      activeContests: activeContests.length,
      draftContests: draftContests.length,
      completedContests: completedContests.length,
    };
  },
});

// Get contest statistics
export const getContestStats = query({
  args: {},
  handler: async (ctx) => {
    const contests = await ctx.db.query("contests").collect();
    
    const activeContests = contests.filter(c => c.status === "active");
    const draftContests = contests.filter(c => c.status === "draft");
    const completedContests = contests.filter(c => c.status === "completed");
    
    return {
      totalContests: contests.length,
      activeContests: activeContests.length,
      draftContests: draftContests.length,
      completedContests: completedContests.length,
    };
  },
});

// Create a new contest (Company Admin)
export const createContest = mutation({
  args: {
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
    createdBy: v.id("users"),
  },
  handler: async (ctx, args) => {
    // Generate unique invitation code
    const invitationCode = Math.random().toString(36).substring(2, 10).toUpperCase();
    
    const contestId = await ctx.db.insert("contests", {
      companyId: args.companyId,
      name: args.name,
      description: args.description,
      contestType: args.contestType,
      startDate: args.startDate,
      endDate: args.endDate,
      maxPlayers: args.maxPlayers,
      scoringRules: args.scoringRules,
      status: "draft",
      invitationCode,
      isPrivate: true, // All contests are private by default in MVP
      createdBy: args.createdBy,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    });

    return contestId;
  },
});

// Get contest by ID
export const getContestById = query({
  args: { contestId: v.id("contests") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.contestId);
  },
});

// Update contest (Company Admin)
export const updateContest = mutation({
  args: {
    contestId: v.id("contests"),
    name: v.optional(v.string()),
    description: v.optional(v.string()),
    startDate: v.optional(v.number()),
    endDate: v.optional(v.number()),
    maxPlayers: v.optional(v.number()),
    scoringRules: v.optional(v.object({
      pointsPerHomerun: v.number(),
      customRules: v.optional(v.any()),
    })),
  },
  handler: async (ctx, args) => {
    const { contestId, ...updates } = args;
    
    await ctx.db.patch(contestId, {
      ...updates,
      updatedAt: Date.now(),
    });

    return contestId;
  },
});

// Start contest (change status from draft to active)
export const startContest = mutation({
  args: { contestId: v.id("contests") },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.contestId, {
      status: "active",
      updatedAt: Date.now(),
    });

    return args.contestId;
  },
});

// Cancel contest
export const cancelContest = mutation({
  args: { contestId: v.id("contests") },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.contestId, {
      status: "cancelled",
      updatedAt: Date.now(),
    });

    return args.contestId;
  },
});

// Get user statistics
export const getUserStats = query({
  args: {},
  handler: async (ctx) => {
    const users = await ctx.db.query("users").collect();
    
    const platformAdmins = users.filter(u => u.role === "platform_admin");
    const companyAdmins = users.filter(u => u.role === "company_admin");
    const participants = users.filter(u => u.role === "participant");
    const activeUsers = users.filter(u => u.isActive);
    
    return {
      totalUsers: users.length,
      activeUsers: activeUsers.length,
      platformAdmins: platformAdmins.length,
      companyAdmins: companyAdmins.length,
      participants: participants.length,
    };
  },
});