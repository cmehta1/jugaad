export type JugaadStatus = "pending" | "approved" | "rejected";

export type Jugaad = {
  id: string;
  title: string;
  description: string;
  image_url: string | null;
  /** Every photo, first one included. Empty on rows predating multi-photo. */
  image_urls: string[];
  video_url: string | null;
  category: string;
  /** A tenth category the submitter proposed; moderators decide what to do. */
  suggested_category: string | null;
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
  /** Google profile photo, when the visitor signed in with Google. */
  avatar_url: string | null;
  approved_count: number;
  upvotes_received: number;
  created_at: string;
};

export type LeaderboardRow = {
  id: string;
  display_name: string;
  avatar_emoji: string;
  avatar_url: string | null;
  approved_count: number;
  upvotes_received: number;
  score: number;
};

export type SortKey = "trending" | "new" | "top";
