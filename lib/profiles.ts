import type { SeedProfile } from "./types";

type Seed = Omit<SeedProfile, "id" | "photo"> & { photoId: number; g: "men" | "women" };

// 30 mock profiles. 10 of them have already liked the logged-in user
// (likedYou: true) so matches can happen during a demo. That flag is
// server-only — see toPublicProfile() below.
const seeds: Seed[] = [
  { name: "Aanya", age: 22, g: "women", photoId: 12, bio: "Chai over coffee, always. Will judge your playlist.", city: "Jaipur", college: "MNIT Jaipur", interests: ["Music", "Chai", "Sketching"], likedYou: true },
  { name: "Rohan", age: 24, g: "men", photoId: 22, bio: "Weekend trekker, weekday debugger.", city: "Bengaluru", college: "RV College", interests: ["Trekking", "Coding", "Photography"], likedYou: false },
  { name: "Ishita", age: 21, g: "women", photoId: 33, bio: "Theatre kid who never grew out of it.", city: "Delhi", college: "Miranda House", interests: ["Theatre", "Poetry", "Thrifting"], likedYou: false },
  { name: "Kabir", age: 23, g: "men", photoId: 41, bio: "I make a mean Maggi at 2am. That's the pitch.", city: "Pune", college: "COEP", interests: ["Cooking", "Football", "Anime"], likedYou: true },
  { name: "Meher", age: 22, g: "women", photoId: 44, bio: "Plant mom of 14. Looking for a 15th.", city: "Mumbai", college: "St. Xavier's", interests: ["Plants", "Yoga", "Baking"], likedYou: false },
  { name: "Arjun", age: 25, g: "men", photoId: 52, bio: "Gym in the morning, Netflix by night.", city: "Hyderabad", college: "IIIT Hyderabad", interests: ["Fitness", "Movies", "Startups"], likedYou: false },
  { name: "Saanvi", age: 20, g: "women", photoId: 57, bio: "Dance is my love language. Kathak + hip hop.", city: "Lucknow", college: "Lucknow University", interests: ["Dance", "Travel", "Food"], likedYou: true },
  { name: "Vihaan", age: 22, g: "men", photoId: 60, bio: "Cricket stats encyclopedia. Ask me anything.", city: "Chennai", college: "IIT Madras", interests: ["Cricket", "Quizzing", "Biryani"], likedYou: false },
  { name: "Diya", age: 23, g: "women", photoId: 65, bio: "Bookshop hopper. Currently reading 4 books at once.", city: "Kolkata", college: "Jadavpur University", interests: ["Books", "Writing", "Coffee"], likedYou: false },
  { name: "Aditya", age: 24, g: "men", photoId: 67, bio: "Guitarist in a band nobody's heard of (yet).", city: "Jaipur", college: "LNMIIT", interests: ["Guitar", "Gigs", "Road trips"], likedYou: true },
  { name: "Kiara", age: 21, g: "women", photoId: 68, bio: "Sunsets, sketchbooks and spontaneous plans.", city: "Goa", college: "Goa University", interests: ["Art", "Beaches", "Scuba"], likedYou: false },
  { name: "Reyansh", age: 23, g: "men", photoId: 70, bio: "Building side projects I'll definitely finish.", city: "Bengaluru", college: "PES University", interests: ["Coding", "Chess", "Coffee"], likedYou: false },
  { name: "Anika", age: 22, g: "women", photoId: 72, bio: "Marathon runner with a serious dessert habit.", city: "Ahmedabad", college: "CEPT", interests: ["Running", "Desserts", "Architecture"], likedYou: true },
  { name: "Ayaan", age: 21, g: "men", photoId: 75, bio: "Film nerd. Will make you watch subtitled movies.", city: "Delhi", college: "SRCC", interests: ["Cinema", "Debating", "Momos"], likedYou: false },
  { name: "Myra", age: 23, g: "women", photoId: 79, bio: "Product designer. I notice bad fonts everywhere.", city: "Gurugram", college: "NID", interests: ["Design", "Pottery", "Podcasts"], likedYou: false },
  { name: "Ishaan", age: 25, g: "men", photoId: 80, bio: "Dog dad. My golden retriever is the main character.", city: "Chandigarh", college: "Punjab University", interests: ["Dogs", "Hiking", "Gaming"], likedYou: true },
  { name: "Pari", age: 20, g: "women", photoId: 81, bio: "Stand-up comedy open mics are my cardio.", city: "Mumbai", college: "NMIMS", interests: ["Comedy", "Karaoke", "Street food"], likedYou: false },
  { name: "Dhruv", age: 24, g: "men", photoId: 83, bio: "Astronomy hobbyist. Let's go stargazing.", city: "Jaipur", college: "JECRC", interests: ["Astronomy", "Cycling", "Sci-fi"], likedYou: false },
  { name: "Tara", age: 22, g: "women", photoId: 85, bio: "Learning Korean for absolutely no reason.", city: "Pune", college: "Symbiosis", interests: ["K-drama", "Languages", "Cafés"], likedYou: true },
  { name: "Krish", age: 23, g: "men", photoId: 86, bio: "Biker. Ladakh twice, Spiti next.", city: "Delhi", college: "DTU", interests: ["Biking", "Travel", "Photography"], likedYou: false },
  { name: "Navya", age: 21, g: "women", photoId: 87, bio: "Volunteer at an animal shelter on weekends.", city: "Bengaluru", college: "Christ University", interests: ["Animals", "Volunteering", "Painting"], likedYou: false },
  { name: "Atharv", age: 22, g: "men", photoId: 88, bio: "Competitive programmer. Ratings > feelings.", city: "Indore", college: "IIT Indore", interests: ["DSA", "Badminton", "Memes"], likedYou: true },
  { name: "Riya", age: 24, g: "women", photoId: 89, bio: "Foodie with a spreadsheet of every momo place.", city: "Kolkata", college: "St. Xavier's Kolkata", interests: ["Food", "Blogging", "Travel"], likedYou: false },
  { name: "Shaurya", age: 23, g: "men", photoId: 90, bio: "Swimmer, occasional poet, full-time overthinker.", city: "Mumbai", college: "VJTI", interests: ["Swimming", "Poetry", "Music"], likedYou: false },
  { name: "Zara", age: 22, g: "women", photoId: 91, bio: "Fashion student who lives in oversized hoodies.", city: "Delhi", college: "NIFT Delhi", interests: ["Fashion", "Thrifting", "Indie music"], likedYou: true },
  { name: "Vivaan", age: 21, g: "men", photoId: 92, bio: "Basketball every evening. Come watch me miss.", city: "Hyderabad", college: "BITS Hyderabad", interests: ["Basketball", "Hip hop", "Gaming"], likedYou: false },
  { name: "Avni", age: 23, g: "women", photoId: 93, bio: "Bharatanatyam dancer and a terrible cook.", city: "Chennai", college: "Stella Maris", interests: ["Dance", "Classical music", "Travel"], likedYou: false },
  { name: "Yash", age: 25, g: "men", photoId: 94, bio: "Startup founder. Yes, I'll tell you about it.", city: "Bengaluru", college: "IIM Bangalore", interests: ["Startups", "Running", "Books"], likedYou: true },
  { name: "Sara", age: 21, g: "women", photoId: 95, bio: "Photographer chasing golden hour everywhere.", city: "Udaipur", college: "MLSU", interests: ["Photography", "Lakes", "Cafés"], likedYou: false },
  { name: "Rudra", age: 22, g: "men", photoId: 96, bio: "Tabla player who also loves EDM. Balance.", city: "Varanasi", college: "BHU", interests: ["Tabla", "EDM", "Ghats"], likedYou: false },
];

export const PROFILES: SeedProfile[] = seeds.map(({ photoId, g, ...rest }, i) => ({
  ...rest,
  id: `p${String(i + 1).padStart(2, "0")}`,
  photo: `https://randomuser.me/api/portraits/${g}/${photoId}.jpg`,
}));

export const PROFILES_BY_ID: ReadonlyMap<string, SeedProfile> = new Map(
  PROFILES.map((p) => [p.id, p]),
);
