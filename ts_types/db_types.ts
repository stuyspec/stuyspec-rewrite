import type { ObjectId } from "mongodb";

export type mongoObjectId = ObjectId | string;
export interface ReceivedArticle {
  _id: mongoObjectId;
  text: string;
  title: string;
  slug: string | null;
  contributors: ReceivedStaff[];
  volume: number;
  issue: number;
  section_id: number;
  summary: string;
  cover_image: string;
  cover_image_summary: string;
  cover_image_contributor: ReceivedStaff[];
  cover_image_source: string;
  sub_section: string | undefined;
  rank: number | undefined;
  created_at: string | Date;
  article_type: string;
  video_link: string | null;
}

export interface ReceivedStaff {
  _id: mongoObjectId;
  name: string;
  email: string;
  position: string;
  role: string;
  description: string;
  pfp_url: string;
  years: number[];
  slug: string;
  first_time_login: boolean | undefined;
}

export interface ReceivedArticleExtra {
  _id: mongoObjectId;
  article: mongoObjectId;
  contributors: ReceivedStaff[];
  type: string;
  index: number;
  image_src: string;
}

export interface ReceivedEditor {
  _id: mongoObjectId;
  staff_id: mongoObjectId;
  staff_details: ReceivedStaff[];
  image_src: string;
  department:
    | "opinions"
    | "arts and entertainment"
    | "news"
    | "features"
    | "web"
    | "business"
    | "copy"
    | "layout"
    | "sports"
    | "humor"
    | "science"
    | "photos"
    | "art"
    | "games"
    | "videos"
    | "faculty";
  position: "EIT" | "E" | "EIC";
}

//Interface for Recruitments to get it from the database
export interface ReceivedRecruitmentsArrayDisplay {
  _id: mongoObjectId;
  link: string;
  department: [
    | "opinions"
    | "arts and Entertainment"
    | "news"
    | "features"
    | "web"
    | "business"
    | "copy"
    | "layout"
    | "sports"
    | "humor"
    | "science"
    | "photos"
    | "art"
    | "games"
    | "videos",
  ][number];
  date: string;
  description: string;
}

export type Department =
  | "news"
  | "features"
  | "opinions"
  | "science"
  | "humor"
  | "sports"
  | "ae"
  | "games"
  | "videos"
  | "media"
  | "spec-plus";

export const DepartmentsArray = [
  "news",
  "features",
  "opinions",
  "science",
  "humor",
  "sports",
  "ae",
  "media",
  "spec-plus",
  "games",
  "videos",
] as const;

export const DepartmentsArrayDisplay = [
  "News",
  "Features",
  "Opinions",
  "Science",
  "Humor",
  "Sports",
  "Arts and Entertainment",
  "Media",
  "Spec+",
  "Games",
  "Videos",
];
