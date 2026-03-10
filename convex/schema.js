import { v } from "convex/values";
import { defineSchema, defineTable } from "convex/server";


export default defineSchema({
users: defineTable({
  name: v.string(),
  email: v.string(),
  tokenIdentifier: v.string(),
  imageUrl: v.optional(v.string()),
  plan:v.union(v.literal("free"), v.literal("pro")),

  projectsUsed: v.number(),
  exportsThisMonth: v.number(),
  createdAt: v.number(),
  lastActiveAt: v.number(),
}).index("by_token", ["tokenIdentifier"])
  .index("by_email", ["email"])
  .searchIndex("search_name",{searchField:"name"}) //User can be searched by name
  .searchIndex("search_email",{searchField:"email"}), //User can be searched by email

  projects: defineTable({
    //Basic project details
    title: v.string(),
    userId: v.id("users"),

    //Canvas dimensions and states
    canvasState: v.any(),//Fabric.js canvas JSON(objects, layers,etc.)
    width: v.number(),//Canvas width in pixels
    height: v.number(),//Canvas height in pixels

    //Image pipeline - tracks image transformations
    originalImageUrl: v.optional(v.string()),//Initial uploaded image URL
    currentImageUrl: v.optional(v.string()),//Current image URL after edits
    thumbnailUrl: v.optional(v.string()),//Small preview for dashboards

    //ImageKit transformation state
    activeTransformations: v.optional(v.string()), //Current ImageKit URL params

    //AI feature State - tracks what AI processes have been applied
    backgroundRemoved: v.optional(v.boolean()), //Has background removal been applied

    //Organisation
    folderId: v.optional(v.id("folders")), //Optional folder organization

    //Timestamps
    createdAt: v.number(),
    updatedAt: v.number(), //Last edit time

  })
    .index("by_user", ["userId"])
    .index("by_user_updated",["userId","updatedAt"])
    .index("by_folder", ["folderId"]), //Projects in the folder

    folders: defineTable({
      name: v.string(),//Folder Name
      userId: v.id("users"),//Owner
      createdAt: v.number(),
    }).index("by_user", ["userId"]), //Users folders

});

/*
PLAN LIMITS EXAMPLE
Free Plan:3 Projects, 20 exports/month, basic features only
Pro Plan: projects/exports, all AI features
*/ 