export type JugaadStatus = "pending" | "approved" | "rejected";

export type Jugaad = {
  id: string;
  title: string;
  description: string;
  image_url: string | null;
  video_url: string | null;
  category: string;
  problem_tags: string[];
  upvotes: number;
  tried_count: number;
  status: JugaadStatus;
  user_id: string | null;
  submitter_name: string;
  created_at: string;
};

export type Profile = {
  id: string;
  display_name: string;
  avatar_emoji: string;
  approved_count: number;
  upvotes_received: number;
  created_at: string;
};

export type LeaderboardRow = {
  id: string;
  display_name: string;
  avatar_emoji: string;
  approved_count: number;
  upvotes_received: number;
  score: number;
};

export type SortKey = "trending" | "new" | "top";
