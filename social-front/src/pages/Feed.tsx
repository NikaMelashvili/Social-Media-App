import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import type { Comment, Post } from '../common/types';
import { deletePost, errorMessage, fetchPosts } from '../lib/api';
import { getSession } from '../lib/auth';
import PostCard from '../components/PostCard';

const Feed = () => {
  const username = getSession()?.username ?? '';
  const [posts, setPosts] = useState<Post[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setError(null);
    try {
      setPosts(await fetchPosts());
    } catch (err) {
      setError(errorMessage(err, 'Could not load posts'));
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleDelete = async (id: number) => {
    await deletePost(id);
    setPosts((prev) => prev?.filter((p) => p.id !== id) ?? null);
  };

  const handleCommentAdded = (postId: number, comment: Comment) => {
    setPosts(
      (prev) =>
        prev?.map((p) =>
          p.id === postId ? { ...p, comments: [...p.comments, comment] } : p,
        ) ?? null,
    );
  };

  if (error) {
    return (
      <div className='empty'>
        <p className='error-text'>{error}</p>
        <button className='btn btn-secondary' onClick={load}>
          Try again
        </button>
      </div>
    );
  }

  if (!posts) {
    return (
      <div className='feed' aria-busy='true' aria-label='Loading posts'>
        {[0, 1, 2].map((i) => (
          <div key={i} className='post skeleton' />
        ))}
      </div>
    );
  }

  if (posts.length === 0) {
    return (
      <div className='empty'>
        <h2>No posts yet</h2>
        <p className='muted'>Be the first to share something.</p>
        <Link to='/publish' className='btn'>
          Write a post
        </Link>
      </div>
    );
  }

  return (
    <div className='feed'>
      {posts.map((post) => (
        <PostCard
          key={post.id}
          post={post}
          currentUser={username}
          onDelete={handleDelete}
          onCommentAdded={handleCommentAdded}
        />
      ))}
    </div>
  );
};

export default Feed;
