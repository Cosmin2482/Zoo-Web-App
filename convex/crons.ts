import { cronJobs } from "convex/server";
import { internal } from "./_generated/api";

const crons = cronJobs();

// Update animal stats every 5 minutes
crons.interval("update animal stats", { minutes: 5 }, internal.zoo.updateAnimalStats, {});

export default crons;
