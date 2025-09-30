import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";
import { authTables } from "@convex-dev/auth/server";

const applicationTables = {
  animals: defineTable({
    name: v.string(),
    species: v.string(),
    age: v.number(),
    health: v.number(), // 0-100
    happiness: v.number(), // 0-100
    hunger: v.number(), // 0-100
    energy: v.number(), // 0-100
    enclosureId: v.id("enclosures"),
    ownerId: v.id("users"),
    lastFed: v.optional(v.number()),
    lastCleaned: v.optional(v.number()),
    breeding: v.optional(v.boolean()),
    pregnancyDue: v.optional(v.number()),
  })
    .index("by_owner", ["ownerId"])
    .index("by_enclosure", ["enclosureId"]),

  enclosures: defineTable({
    name: v.string(),
    type: v.string(), // "savanna", "forest", "aquatic", "arctic"
    capacity: v.number(),
    cleanliness: v.number(), // 0-100
    temperature: v.number(),
    ownerId: v.id("users"),
    lastCleaned: v.optional(v.number()),
  })
    .index("by_owner", ["ownerId"]),

  visitors: defineTable({
    name: v.string(),
    satisfaction: v.number(), // 0-100
    currentEnclosure: v.optional(v.id("enclosures")),
    ticketsSpent: v.number(),
    ownerId: v.id("users"),
  })
    .index("by_owner", ["ownerId"]),

  gameStats: defineTable({
    ownerId: v.id("users"),
    money: v.number(),
    reputation: v.number(), // 0-100
    totalVisitors: v.number(),
    level: v.number(),
  })
    .index("by_owner", ["ownerId"]),
};

export default defineSchema({
  ...authTables,
  ...applicationTables,
});
