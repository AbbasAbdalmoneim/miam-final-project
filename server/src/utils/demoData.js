// Public demo accounts and sample events, shown on the login page and in the README.
import bcrypt from "bcrypt";
import crypto from "crypto";
import mongoose from "mongoose";
import User from "../models/user.js";
import Event from "../models/event.js";

export const DEMO_USERS = [
  { name: "EventX Admin", email: "admin@eventx.com", password: "Admin@2026", role: "ADMIN" },
  { name: "Demo User", email: "user@eventx.com", password: "User@2026", role: "USER" },
];

// Same seat layout logic the API uses when an admin creates an event
const createSeatsMap = (capacity, soldRatio) => {
  const cols = Math.ceil(Math.sqrt(capacity * 1.2));
  const map = [];
  let remaining = capacity;
  while (remaining > 0) {
    const n = Math.min(cols, remaining);
    map.push(Array.from({ length: n }, () => (Math.random() < soldRatio ? 1 : 0)));
    remaining -= n;
  }
  return map;
};

const inDays = (days, hour) => {
  const d = new Date();
  d.setDate(d.getDate() + days);
  d.setHours(hour, 0, 0, 0);
  return d;
};

export const DEMO_EVENTS = [
  {
    name: "Alexandria Tech Summit 2027",
    description: "A full day of talks and workshops on web development, AI and cloud, with speakers from local startups and a networking session for graduates.",
    category: "Technology",
    datetime: inDays(21, 10),
    organizer: "EventX",
    emoji: "💻",
    popularity: "High Popularity",
    status: "upcoming",
    tags: ["tech", "ai", "networking"],
    ticketTypes: { name: "Standard", type: "GENERAL", price: 250 },
    venue: { name: "Bibliotheca Alexandrina Conference Center", capacity: 120, address: { street: "Al Shatby", city: "Stanley", state: "Alexandria", zipCode: "21526" } },
    soldRatio: 0.55,
  },
  {
    name: "Cairo Jazz Night",
    description: "Live jazz from Egyptian and international bands in an open-air evening by the Nile.",
    category: "Music & Arts",
    datetime: inDays(10, 20),
    organizer: "EventX",
    emoji: "🎷",
    popularity: "Medium Popularity",
    status: "upcoming",
    tags: ["music", "live", "jazz"],
    ticketTypes: { name: "Entry", type: "GENERAL", price: 400 },
    venue: { name: "Zamalek Garden Stage", capacity: 80, address: { street: "26th of July St", city: "Zamalek", state: "Cairo", zipCode: "11211" } },
    soldRatio: 0.35,
  },
  {
    name: "E-Sports Cup: Valorant Finals",
    description: "The top 8 university teams compete in the Valorant finals, with live casting, prizes and a gaming zone.",
    category: "E-Sports",
    datetime: inDays(5, 16),
    organizer: "EventX",
    emoji: "🎮",
    popularity: "High Popularity",
    status: "active",
    tags: ["gaming", "valorant", "tournament"],
    ticketTypes: { name: "Spectator", type: "GENERAL", price: 150 },
    venue: { name: "Gleem Gaming Arena", capacity: 100, address: { street: "Abou Quer Rd", city: "Gleem", state: "Alexandria", zipCode: "21529" } },
    soldRatio: 0.7,
  },
  {
    name: "UI/UX Design Workshop",
    description: "A hands-on Figma workshop: user research, wireframes, components and a clickable prototype in one afternoon.",
    category: "Education",
    datetime: inDays(14, 13),
    organizer: "EventX",
    emoji: "🎨",
    popularity: "Medium Popularity",
    status: "upcoming",
    tags: ["design", "figma", "workshop"],
    ticketTypes: { name: "Seat", type: "GENERAL", price: 200 },
    venue: { name: "Maadi Creative Hub", capacity: 40, address: { street: "Road 9", city: "Maadi", state: "Cairo", zipCode: "11728" } },
    soldRatio: 0.4,
  },
  {
    name: "Sunrise Yoga by the Sea",
    description: "A relaxed morning yoga session on the beach for all levels, followed by a healthy breakfast.",
    category: "Health & Wellness",
    datetime: inDays(7, 7),
    organizer: "EventX",
    emoji: "🧘",
    popularity: "Low Popularity",
    status: "upcoming",
    tags: ["yoga", "wellness", "morning"],
    ticketTypes: { name: "Mat spot", type: "GENERAL", price: 120 },
    venue: { name: "Sidi Gaber Beach", capacity: 30, address: { street: "Corniche Rd", city: "Sidi Gaber", state: "Alexandria", zipCode: "21523" } },
    soldRatio: 0.2,
  },
];

// Creates the demo accounts and events only if they are missing.
// Called once after the database connects, so a fresh database is never empty.
export const ensureDemoData = async ({ reset = false } = {}) => {
  for (const u of DEMO_USERS) {
    const exists = await User.exists({ email: u.email });
    if (exists && !reset) continue;
    const password = await bcrypt.hash(u.password, 10);
    try {
      await User.findOneAndUpdate(
        { email: u.email },
        { name: u.name, email: u.email, password, role: u.role, isVerified: true, acceptTerms: true },
        { upsert: true, runValidators: true }
      );
    } catch (err) {
      if (err.code !== 11000) throw err; // another server already added it
    }
    console.log(`Demo user ready: ${u.email}`);
  }

  for (const { soldRatio, ...e } of DEMO_EVENTS) {
    // A fixed id per demo event, so two servers starting together can't add it twice
    const _id = new mongoose.Types.ObjectId(
      crypto.createHash("md5").update(e.name).digest("hex").slice(0, 24)
    );
    // Remove older copies of this demo event that don't use the fixed id
    await Event.deleteMany({ name: e.name, _id: { $ne: _id } });
    if (reset) await Event.deleteOne({ _id });
    if (await Event.exists({ _id })) continue;

    const seatsMap = createSeatsMap(e.venue.capacity, soldRatio);
    const sold = seatsMap.flat().filter((s) => s === 1).length;
    try {
      await Event.create({
        _id,
        ...e,
        seatsMap,
        seatsAmount: e.venue.capacity,
        availableSeats: e.venue.capacity - sold,
        revenue: sold * e.ticketTypes.price,
      });
      console.log(`Demo event ready: ${e.name}`);
    } catch (err) {
      if (err.code !== 11000) throw err; // another server already added it
    }
  }
};
