// convex/companies.ts - Company management functions
import { v } from "convex/values";
import { query, mutation } from "./_generated/server";

// Get all companies (Platform Admin only)
export const getAllCompanies = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db.query("companies").collect();
  },
});

// Get company by ID
export const getCompanyById = query({
  args: { companyId: v.id("companies") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.companyId);
  },
});

// Get company by slug
export const getCompanyBySlug = query({
  args: { slug: v.string() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("companies")
      .withIndex("by_slug", (q) => q.eq("slug", args.slug))
      .first();
  },
});

// Create a new company (Platform Admin only)
export const createCompany = mutation({
  args: {
    name: v.string(),
    slug: v.string(),
    logoUrl: v.optional(v.string()),
    primaryColor: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    // Check if slug already exists
    const existingCompany = await ctx.db
      .query("companies")
      .withIndex("by_slug", (q) => q.eq("slug", args.slug))
      .first();

    if (existingCompany) {
      throw new Error("Company slug already exists");
    }

    const companyId = await ctx.db.insert("companies", {
      name: args.name,
      slug: args.slug,
      logoUrl: args.logoUrl,
      primaryColor: args.primaryColor || "#3b82f6", // Default blue
      isActive: true,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    });

    return companyId;
  },
});

// Update company (Platform Admin or Company Admin)
export const updateCompany = mutation({
  args: {
    companyId: v.id("companies"),
    name: v.optional(v.string()),
    logoUrl: v.optional(v.string()),
    primaryColor: v.optional(v.string()),
    isActive: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    const { companyId, ...updates } = args;
    
    await ctx.db.patch(companyId, {
      ...updates,
      updatedAt: Date.now(),
    });

    return companyId;
  },
});

// Delete/deactivate company (Platform Admin only)
export const deactivateCompany = mutation({
  args: { companyId: v.id("companies") },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.companyId, {
      isActive: false,
      updatedAt: Date.now(),
    });

    return args.companyId;
  },
});

// Get company statistics
export const getCompanyStats = query({
  args: {},
  handler: async (ctx) => {
    const companies = await ctx.db.query("companies").collect();
    const activeCompanies = companies.filter(c => c.isActive);
    
    return {
      totalCompanies: companies.length,
      activeCompanies: activeCompanies.length,
      inactiveCompanies: companies.length - activeCompanies.length,
    };
  },
});