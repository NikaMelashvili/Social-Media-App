export type User = {
  _id?: string;
  username: string;
  email: string;
  password?: string;
};

export type Comment = {
  id: number;
  author: string;
  content: string;
  date: string | null;
  postId: number;
};

export type Post = {
  id: number;
  username: string;
  /** Post body. */
  content: string;
  /** Post title (named "description" by the media service). */
  description: string;
  /** Raw base64 image data, or empty. */
  image_url: string;
  created_at: string;
  comments: Comment[];
};

export type NewPost = {
  description: string;
  content: string;
  image_url?: string;
};
