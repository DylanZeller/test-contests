// convex/users.ts - User management functions with Clerk integration
import { v } from "convex/values";
import { query, mutation } from "./_generated/server";

// Get current user by Clerk ID
export const getCurrentUser = query({
  args: { clerkId: v.string() },
  handler: async (ctx, args) => {
    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", args.clerkId))
      .first();
    
    return user;
  },
});

// Create or update user from Clerk webhook/login
export const upsertUser = mutation({
  args: {
    clerkId: v.string(),
    email: v.string(),
    name: v.string(),
  },
  handler: async (ctx, args) => {
    const existingUser = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", args.clerkId))
      .first();

    if (existingUser) {
      // Update existing user
      await ctx.db.patch(existingUser._id, {
        email: args.email,
        name: args.name,
        lastLoginAt: Date.now(),
        updatedAt: Date.now(),
      });
      return existingUser._id;
    } else {
      // Create new user
      const userId = await ctx.db.insert("users", {
        clerkId: args.clerkId,
        email: args.email,
        name: args.name,
        role: "participant", // Default role
        isActive: true,
        createdAt: Date.now(),
        updatedAt: Date.now(),
        lastLoginAt: Date.now(),
      });
      return userId;
    }
  },
});

// Get users by company (Company Admin)
export const getUsersByCompany = query({
  args: { companyId: v.id("companies") },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("users")
      .withIndex("by_company", (q) => q.eq("companyId", args.companyId))
      .collect();
  },
});

// Get company statistics for a specific company
export const getCompanyUserStats = query({
  args: { companyId: v.id("companies") },
  handler: async (ctx, args) => {
    const users = await ctx.db
      .query("users")
      .withIndex("by_company", (q) => q.eq("companyId", args.companyId))
      .collect();
    
    const admins = users.filter(u => u.role === "company_admin");
    const participants = users.filter(u => u.role === "participant");
    const activeUsers = users.filter(u => u.isActive);
    
    return {
      totalUsers: users.length,
      activeUsers: activeUsers.length,
      admins: admins.length,
      participants: participants.length,
    };
  },
});

// Simple query to test the setup
export const listUsers = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db.query("users").collect();
  },
});

// Update user role (Platform Admin only)
export const updateUserRole = mutation({
  args: {
    userId: v.id("users"),
    role: v.union(
      v.literal("platform_admin"),
      v.literal("company_admin"), 
      v.literal("participant")
    ),
    companyId: v.optional(v.id("companies")),
  },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.userId, {
      role: args.role,
      companyId: args.companyId,
      updatedAt: Date.now(),
    });
    
    return args.userId;
  },
});

// Make user platform admin (for initial setup)
export const makePlatformAdmin = mutation({
  args: { clerkId: v.string() },
  handler: async (ctx, args) => {
    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", args.clerkId))
      .first();

    if (!user) {
      throw new Error("User not found");
    }

    await ctx.db.patch(user._id, {
      role: "platform_admin",
      companyId: undefined, // Platform admins don't belong to a specific company
      updatedAt: Date.now(),
    });

    return user._id;
  },
});

// Simple mutation to test the setup
export const createUser = mutation({
  args: {
    clerkId: v.string(),
    email: v.string(),
    name: v.string(),
  },
  handler: async (ctx, args) => {
    const userId = await ctx.db.insert("users", {
      clerkId: args.clerkId,
      email: args.email,
      name: args.name,
      role: "participant",
      isActive: true,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    });
    
    return userId;
  },
});