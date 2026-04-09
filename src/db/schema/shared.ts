// src/db/schema/shared.ts
import { pgEnum } from "drizzle-orm/pg-core";

export const positionEnum = pgEnum("position", ["PG", "SG", "SF", "PF", "C"]);
export const divisionEnum = pgEnum("division", ["D1", "D2", "D3", "NAIA"]);
export const dominantHandEnum = pgEnum("dominant_hand", ["left", "right", "ambidextrous"]);
