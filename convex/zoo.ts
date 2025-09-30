import { query, mutation, internalMutation } from "./_generated/server";
import { v } from "convex/values";
import { getAuthUserId } from "@convex-dev/auth/server";

// Get user's game stats
export const getGameStats = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return null;

    const stats = await ctx.db
      .query("gameStats")
      .withIndex("by_owner", (q) => q.eq("ownerId", userId))
      .first();

    return stats;
  },
});

// Initialize game stats for new user
export const initializeGameStats = mutation({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    const existingStats = await ctx.db
      .query("gameStats")
      .withIndex("by_owner", (q) => q.eq("ownerId", userId))
      .first();

    if (existingStats) return existingStats;

    return await ctx.db.insert("gameStats", {
      ownerId: userId,
      money: 1000,
      reputation: 50,
      totalVisitors: 0,
      level: 1,
    });
  },
});

// Get all enclosures for the user
export const getEnclosures = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return [];

    return await ctx.db
      .query("enclosures")
      .withIndex("by_owner", (q) => q.eq("ownerId", userId))
      .collect();
  },
});

// Get all animals for the user
export const getAnimals = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return [];

    return await ctx.db
      .query("animals")
      .withIndex("by_owner", (q) => q.eq("ownerId", userId))
      .collect();
  },
});

// Get visitors
export const getVisitors = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return [];

    return await ctx.db
      .query("visitors")
      .withIndex("by_owner", (q) => q.eq("ownerId", userId))
      .collect();
  },
});

// Create a new enclosure
export const createEnclosure = mutation({
  args: {
    name: v.string(),
    type: v.string(),
    capacity: v.number(),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    const stats = await ctx.db
      .query("gameStats")
      .withIndex("by_owner", (q) => q.eq("ownerId", userId))
      .first();

    if (!stats || stats.money < 500) {
      throw new Error("Not enough money to build enclosure");
    }

    // Deduct money
    await ctx.db.patch(stats._id, {
      money: stats.money - 500,
    });

    return await ctx.db.insert("enclosures", {
      name: args.name,
      type: args.type,
      capacity: args.capacity,
      cleanliness: 100,
      temperature: 22,
      ownerId: userId,
      lastCleaned: Date.now(),
    });
  },
});

// Add an animal to an enclosure
export const addAnimal = mutation({
  args: {
    name: v.string(),
    species: v.string(),
    enclosureId: v.id("enclosures"),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    const enclosure = await ctx.db.get(args.enclosureId);
    if (!enclosure || enclosure.ownerId !== userId) {
      throw new Error("Enclosure not found");
    }

    const animalsInEnclosure = await ctx.db
      .query("animals")
      .withIndex("by_enclosure", (q) => q.eq("enclosureId", args.enclosureId))
      .collect();

    if (animalsInEnclosure.length >= enclosure.capacity) {
      throw new Error("Enclosure is at capacity");
    }

    const stats = await ctx.db
      .query("gameStats")
      .withIndex("by_owner", (q) => q.eq("ownerId", userId))
      .first();

    if (!stats || stats.money < 200) {
      throw new Error("Not enough money to buy animal");
    }

    // Deduct money
    await ctx.db.patch(stats._id, {
      money: stats.money - 200,
    });

    return await ctx.db.insert("animals", {
      name: args.name,
      species: args.species,
      age: Math.floor(Math.random() * 5) + 1,
      health: 80 + Math.floor(Math.random() * 20),
      happiness: 70 + Math.floor(Math.random() * 30),
      hunger: Math.floor(Math.random() * 50),
      energy: 80 + Math.floor(Math.random() * 20),
      enclosureId: args.enclosureId,
      ownerId: userId,
      lastFed: Date.now(),
    });
  },
});

// Feed an animal
export const feedAnimal = mutation({
  args: {
    animalId: v.id("animals"),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    const animal = await ctx.db.get(args.animalId);
    if (!animal || animal.ownerId !== userId) {
      throw new Error("Animal not found");
    }

    const stats = await ctx.db
      .query("gameStats")
      .withIndex("by_owner", (q) => q.eq("ownerId", userId))
      .first();

    if (!stats || stats.money < 10) {
      throw new Error("Not enough money for food");
    }

    // Deduct money and update animal
    await ctx.db.patch(stats._id, {
      money: stats.money - 10,
    });

    await ctx.db.patch(args.animalId, {
      hunger: Math.max(0, animal.hunger - 30),
      happiness: Math.min(100, animal.happiness + 10),
      health: Math.min(100, animal.health + 5),
      lastFed: Date.now(),
    });
  },
});

// Clean enclosure
export const cleanEnclosure = mutation({
  args: {
    enclosureId: v.id("enclosures"),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    const enclosure = await ctx.db.get(args.enclosureId);
    if (!enclosure || enclosure.ownerId !== userId) {
      throw new Error("Enclosure not found");
    }

    const stats = await ctx.db
      .query("gameStats")
      .withIndex("by_owner", (q) => q.eq("ownerId", userId))
      .first();

    if (!stats || stats.money < 20) {
      throw new Error("Not enough money for cleaning");
    }

    // Deduct money and clean enclosure
    await ctx.db.patch(stats._id, {
      money: stats.money - 20,
    });

    await ctx.db.patch(args.enclosureId, {
      cleanliness: 100,
      lastCleaned: Date.now(),
    });

    // Improve happiness of animals in this enclosure
    const animals = await ctx.db
      .query("animals")
      .withIndex("by_enclosure", (q) => q.eq("enclosureId", args.enclosureId))
      .collect();

    for (const animal of animals) {
      await ctx.db.patch(animal._id, {
        happiness: Math.min(100, animal.happiness + 15),
        health: Math.min(100, animal.health + 10),
      });
    }
  },
});

// Spawn visitors
export const spawnVisitor = mutation({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    const enclosures = await ctx.db
      .query("enclosures")
      .withIndex("by_owner", (q) => q.eq("ownerId", userId))
      .collect();

    if (enclosures.length === 0) return null;

    const visitorNames = ["Alice", "Bob", "Charlie", "Diana", "Eve", "Frank", "Grace", "Henry"];
    const randomName = visitorNames[Math.floor(Math.random() * visitorNames.length)];
    const randomEnclosure = enclosures[Math.floor(Math.random() * enclosures.length)];

    const ticketPrice = 25;
    const stats = await ctx.db
      .query("gameStats")
      .withIndex("by_owner", (q) => q.eq("ownerId", userId))
      .first();

    if (stats) {
      await ctx.db.patch(stats._id, {
        money: stats.money + ticketPrice,
        totalVisitors: stats.totalVisitors + 1,
      });
    }

    return await ctx.db.insert("visitors", {
      name: randomName,
      satisfaction: 50 + Math.floor(Math.random() * 50),
      currentEnclosure: randomEnclosure._id,
      ticketsSpent: ticketPrice,
      ownerId: userId,
    });
  },
});

// Update animal stats over time (called by scheduler)
export const updateAnimalStats = internalMutation({
  args: {},
  handler: async (ctx) => {
    const animals = await ctx.db.query("animals").collect();
    
    for (const animal of animals) {
      const now = Date.now();
      const hoursSinceLastFed = animal.lastFed ? (now - animal.lastFed) / (1000 * 60 * 60) : 24;
      
      // Animals get hungrier over time
      let newHunger = Math.min(100, animal.hunger + Math.floor(hoursSinceLastFed * 2));
      
      // High hunger affects health and happiness
      let newHealth = animal.health;
      let newHappiness = animal.happiness;
      
      if (newHunger > 80) {
        newHealth = Math.max(0, newHealth - 2);
        newHappiness = Math.max(0, newHappiness - 3);
      }
      
      // Random small changes
      newHappiness = Math.max(0, Math.min(100, newHappiness + (Math.random() - 0.5) * 4));
      
      await ctx.db.patch(animal._id, {
        hunger: newHunger,
        health: newHealth,
        happiness: newHappiness,
      });
    }
  },
});
