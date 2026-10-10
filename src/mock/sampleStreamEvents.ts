export interface ChatMessage {
  id: string;
  author: string;
  text: string;
  timestamp: number; // in seconds from start
}

export interface DonationEvent {
  id: string;
  donor: string;
  amount: number;
  message: string;
  timestamp: number; // in seconds
}

export interface GoalEvent {
  id: string;
  title: string;
  target: number;
  current: number;
  timestamp: number; // in seconds
  completed: boolean;
}

export interface StreamEvents {
  streamId: string;
  title: string;
  creator: string;
  vodUrl: string;
  duration: number; // total seconds (600s = 10 mins)
  chats: ChatMessage[];
  donations: DonationEvent[];
  goals: GoalEvent[];
}

export const sampleStreamEvents: StreamEvents = {
  streamId: "stream_vod_casetoo_live_01",
  title: "Valorant Ranked Grind to Radiant + Direct UPI Alerts",
  creator: "casetoo",
  vodUrl: "/video/bg.mp4",
  duration: 600,
  goals: [
    {
      id: "goal_stream_01",
      title: "New 4K Dual PC Streaming Setup",
      target: 150000,
      current: 150000,
      timestamp: 260,
      completed: true,
    },
  ],
  donations: [
    {
      id: "d_01",
      donor: "Priya V.",
      amount: 250,
      message: "Big fan casetoo, stream on fire! 🔥",
      timestamp: 30,
    },
    // Burst 1: 02:30 - 03:00 (150s - 180s) -> 3 donations totaling ₹7,500 within 15 seconds
    {
      id: "d_burst_01",
      donor: "Vikram Sharma",
      amount: 2500,
      message: "Insane 1v2 bhai, chai piyo meri taraf se ☕",
      timestamp: 152,
    },
    {
      id: "d_burst_02",
      donor: "Rohit Gaming",
      amount: 2000,
      message: "Keep grinding king! 0% platform fee rocks",
      timestamp: 158,
    },
    {
      id: "d_burst_03",
      donor: "Anonymous Supporter",
      amount: 3000,
      message: "Big love from Mumbai! Streamly direct UPI is instant ❤️",
      timestamp: 164,
    },
    // Goal Trigger Tip: 04:18 (258s)
    {
      id: "d_goal_01",
      donor: "Aryan Mehta",
      amount: 5000,
      message: "Final push for the 4K setup! 100% achieved! 🎉",
      timestamp: 258,
    },
    // Compound Spike Tip: 06:04 (364s)
    {
      id: "d_compound_01",
      donor: "Rohan Verma",
      amount: 5000,
      message: "1v4 Ace on A site was UNREAL!! Best clutch of the year 🔥🏆",
      timestamp: 364,
    },
    {
      id: "d_late_01",
      donor: "Kabir Singh",
      amount: 500,
      message: "GG wp casetoo!",
      timestamp: 510,
    },
  ],
  chats: [
    // Baseline chat (0 - 40s)
    { id: "c_1", author: "Aman", text: "Hey casetoo welcome back", timestamp: 5 },
    { id: "c_2", author: "Sneha_01", text: "Audio video sync check", timestamp: 12 },
    { id: "c_3", author: "Rajesh", text: "Which rank today?", timestamp: 20 },
    { id: "c_4", author: "Kunal", text: "Lock in Jett bro", timestamp: 28 },
    { id: "c_5", author: "GamerBoy", text: "Match starting now", timestamp: 35 },

    // SPIKE 1: 00:45 - 01:15 (45s - 75s) -> Chat Velocity Spike: 42 msgs/sec during Team Fight clutch
    { id: "c_s1_01", author: "ApexGod", text: "WAIT HE IS PUSHING 1V3??", timestamp: 47 },
    { id: "c_s1_02", author: "NinjaFan99", text: "NO WAYYYY", timestamp: 49 },
    { id: "c_s1_03", author: "Rahul_YT", text: "CLUTCH HIM CASETOO", timestamp: 51 },
    { id: "c_s1_04", author: "KaranGamer", text: "ONE DOWN!", timestamp: 51.5 },
    { id: "c_s1_05", author: "SniperQueen", text: "SECOND DOWN FLICK SHOT!!", timestamp: 52 },
    { id: "c_s1_06", author: "TrollPolice", text: "WTF HOW DID HE HIT THAT", timestamp: 52.3 },
    { id: "c_s1_07", author: "SavageSam", text: "INSANE SPRAY TRANSFER", timestamp: 52.7 },
    { id: "c_s1_08", author: "Bhavik_07", text: "HOLYYYY SHIT HE WON THE ROUND", timestamp: 53.1 },
    { id: "c_s1_09", author: "RohanV", text: "CLIP THAT RIGHT NOW!!!", timestamp: 53.4 },
    { id: "c_s1_10", author: "DeepakK", text: "42 msgs/sec CHAT IS FLYING 🔥", timestamp: 53.8 },
    { id: "c_s1_11", author: "Akash_09", text: "GOAT LEVEL CLUTCH", timestamp: 54.1 },
    { id: "c_s1_12", author: "Pooja_R", text: "POGGGGGGGGGGG", timestamp: 54.4 },
    { id: "c_s1_13", author: "VikasGG", text: "Aimbot on bro lol", timestamp: 54.7 },
    { id: "c_s1_14", author: "Harsh_99", text: "HOW IS HE SO FAST", timestamp: 55.0 },
    { id: "c_s1_15", author: "Devansh", text: "CASETOO IS UNSTOPPABLE", timestamp: 55.3 },
    { id: "c_s1_16", author: "Simran_G", text: "G FUCKING G", timestamp: 55.6 },
    { id: "c_s1_17", author: "Nikhil_P", text: "WHAT A CLUTCH MAN", timestamp: 55.9 },
    { id: "c_s1_18", author: "Zack_Valorant", text: "CLIP IT FOR SHORTS", timestamp: 56.2 },
    { id: "c_s1_19", author: "Kritika", text: "MY JAW DROPPED", timestamp: 56.5 },
    { id: "c_s1_20", author: "Omkar_T", text: "HE IS HIM", timestamp: 56.8 },
    { id: "c_s1_21", author: "Mohit_04", text: "ABSOLUTE CINEMA", timestamp: 57.1 },
    { id: "c_s1_22", author: "Siddharth", text: "RADIANTEUR BEHAVIOR", timestamp: 57.4 },
    { id: "c_s1_23", author: "Chirag_K", text: "INSANITY", timestamp: 57.7 },
    { id: "c_s1_24", author: "Manish_V", text: "BEST STREAMER IN INDIA", timestamp: 58.0 },
    { id: "c_s1_25", author: "Gaurav_X", text: "TEAM FIGHT CLUTCH OF THE CENTURY", timestamp: 58.4 },
    { id: "c_s1_26", author: "Ananya", text: "BROOOOOO ❤️❤️❤️", timestamp: 58.8 },
    { id: "c_s1_27", author: "Ravi_K", text: "CLIPPED AND POSTED", timestamp: 59.2 },
    { id: "c_s1_28", author: "Kiran_S", text: "LOOK AT THAT REACTION", timestamp: 60.0 },
    { id: "c_s1_29", author: "Varun_J", text: "GG WP BOYS", timestamp: 62.0 },
    { id: "c_s1_30", author: "Ayush_B", text: "Take a breath chat lol", timestamp: 65.0 },
    { id: "c_s1_31", author: "Parth", text: "Still shaking from that flick", timestamp: 70.0 },

    // Baseline (80s - 145s)
    { id: "c_b_01", author: "Amit", text: "Eco round coming up", timestamp: 85 },
    { id: "c_b_02", author: "Tanmay", text: "Buy sheriff and armor", timestamp: 95 },
    { id: "c_b_03", author: "Pranav", text: "Good crosshair placement", timestamp: 110 },
    { id: "c_b_04", author: "Sunny", text: "B site hit probable", timestamp: 125 },
    { id: "c_b_05", author: "Rishabh", text: "Plant the spike", timestamp: 140 },

    // SPIKE 2: 02:30 - 03:00 (150s - 180s) -> Donation Burst: 3 donations totaling ₹7,500
    { id: "c_s2_01", author: "Vicky", text: "WOAH ₹2500 TIP POPPED UP!", timestamp: 153 },
    { id: "c_s2_02", author: "Mayank", text: "ANOTHER 2K DONATION WTH", timestamp: 159 },
    { id: "c_s2_03", author: "Tanvi", text: "TTS IS READING SO CLEAN", timestamp: 161 },
    { id: "c_s2_04", author: "Gourav", text: "NOW ₹3,000 ANONYMOUS?!", timestamp: 165 },
    { id: "c_s2_05", author: "Rhea_K", text: "₹7,500 IN 15 SECONDS CHAT 💰💰", timestamp: 166 },
    { id: "c_s2_06", author: "Suraj", text: "W DONATORS W CHAT", timestamp: 168 },
    { id: "c_s2_07", author: "Yash_P", text: "Direct UPI 0% cut goes crazy", timestamp: 170 },
    { id: "c_s2_08", author: "Bikram", text: "Money raining on stream", timestamp: 173 },
    { id: "c_s2_09", author: "Sahil", text: "Thank you Vikram, Rohit and anon!", timestamp: 176 },

    // Baseline (185s - 250s)
    { id: "c_b_06", author: "Dhiraj", text: "Next half rotating sides", timestamp: 195 },
    { id: "c_b_07", author: "Pankaj", text: "Defender side now", timestamp: 215 },
    { id: "c_b_08", author: "Arjun", text: "Look at the funding goal progress bar!", timestamp: 235 },
    { id: "c_b_09", author: "Neeraj", text: "Only 5k remaining to hit 100%", timestamp: 248 },

    // SPIKE 3: 04:15 - 04:45 (255s - 285s) -> Goal Completion 100% Achieved
    { id: "c_s3_01", author: "Lakshay", text: "ARYAN JUST DONATED ₹5,000!", timestamp: 259 },
    { id: "c_s3_02", author: "Pooja_V", text: "GOAL COMPLETED 100% 🥳🎉🎉", timestamp: 260.5 },
    { id: "c_s3_03", author: "Kunal_G", text: "WE HIT THE 4K DUAL PC TARGET!!", timestamp: 261 },
    { id: "c_s3_04", author: "Mehul", text: "CONFETTI POPPING IN OBS OVERLAY", timestamp: 262 },
    { id: "c_s3_05", author: "Shivani", text: "CONGRATS CASETOO YOU DESERVE THIS", timestamp: 263 },
    { id: "c_s3_06", author: "Tushar", text: "LET'S GOOOOO STREAMLY SQUAD", timestamp: 264.5 },
    { id: "c_s3_07", author: "Varun_D", text: "100% FUNDED IN RECORD TIME", timestamp: 266 },
    { id: "c_s3_08", author: "Gagan", text: "Dual PC streams gonna be cinema", timestamp: 268 },
    { id: "c_s3_09", author: "Aniket", text: "W COMMUNITY CELEBRATION", timestamp: 271 },
    { id: "c_s3_10", author: "Raj_M", text: "Party kab hai bhai? 🎉", timestamp: 275 },
    { id: "c_s3_11", author: "Sonu", text: "History made tonight", timestamp: 280 },

    // Baseline (290s - 355s)
    { id: "c_b_10", author: "Divyansh", text: "Round 18 score 11-7", timestamp: 300 },
    { id: "c_b_11", author: "Monu", text: "Op op", timestamp: 320 },
    { id: "c_b_12", author: "Piyush", text: "Match point approaching", timestamp: 340 },
    { id: "c_b_13", author: "Vikas_R", text: "Careful on A site entry", timestamp: 355 },

    // SPIKE 4: 06:00 - 06:30 (360s - 390s) -> Compound Spike: Superchat ₹5k + 1v4 Ace Explosion
    { id: "c_s4_01", author: "Kartik", text: "TEAM IS DEAD ONLY CASETOO ALIVE 1v4", timestamp: 361 },
    { id: "c_s4_02", author: "Harshit", text: "HEADSHOT ON REYNA!", timestamp: 362 },
    { id: "c_s4_03", author: "Rohan_V", text: "₹5000 SUPERCHAT INCOMING!", timestamp: 364 },
    { id: "c_s4_04", author: "Aaditya", text: "SECOND KILL THROUGH SMOKE!!", timestamp: 364.5 },
    { id: "c_s4_05", author: "Zaid_M", text: "THIRD KILL 1 HP REMAINING", timestamp: 365.2 },
    { id: "c_s4_06", author: "Shashank", text: "1V4 ACEEEEEEE NO WAYYYYYYY 🏆", timestamp: 366.1 },
    { id: "c_s4_07", author: "Deepesh", text: "WHAT DID WE JUST WITNESS?!?!", timestamp: 366.8 },
    { id: "c_s4_08", author: "Karan_B", text: "LITERAL GOD OF THIS GAME", timestamp: 367.4 },
    { id: "c_s4_09", author: "Ankur", text: "COMPOUND HYPE SPIKE TO THE ROOF", timestamp: 368 },
    { id: "c_s4_10", author: "Tarun_S", text: "CLIP IT DOWNLOAD IT REELS READY", timestamp: 369 },
    { id: "c_s4_11", author: "Bhanu", text: "THE CROWD WENT SILENT", timestamp: 370.5 },
    { id: "c_s4_12", author: "Naveen", text: "ROHAN VERMA ₹5,000 SUPERCHAT OP", timestamp: 372 },
    { id: "c_s4_13", author: "Chandan", text: "GREATEST ROUND IN VALORANT HISTORY", timestamp: 375 },
    { id: "c_s4_14", author: "Umesh", text: "I AM SCREAMING AT 2 AM", timestamp: 378 },
    { id: "c_s4_15", author: "Vinay", text: "Bro has ice in his veins 🥶", timestamp: 382 },

    // Post-spike cooldown (395s - 600s)
    { id: "c_b_14", author: "Rohit_N", text: "Match won 13-7 GG!", timestamp: 410 },
    { id: "c_b_15", author: "Suresh", text: "Rank up animation playing", timestamp: 430 },
    { id: "c_b_16", author: "Deepak", text: "Radiant achieved today boys", timestamp: 460 },
    { id: "c_b_17", author: "Nikhil", text: "Best stream of the month", timestamp: 490 },
    { id: "c_b_18", author: "Manish", text: "Thanks for the stream casetoo", timestamp: 540 },
    { id: "c_b_19", author: "Aryan", text: "See everyone tomorrow!", timestamp: 580 },
    { id: "c_b_20", author: "Aman", text: "Good night chat! ❤️", timestamp: 595 },
  ],
};
