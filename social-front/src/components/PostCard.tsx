import { useState, type FormEvent } from 'react';
import type { Comment, Post } from '../common/types';
import { addComment, errorMessage } from '../lib/api';
import { fullDate, imageSrc, timeAgo } from '../lib/format';
import Avatar from './Avatar';
import { MessageIcon, SendIcon, TrashIcon } from './Icons';

type Props = {
  post: Post;
  currentUser: string;
  onDelete: (id: number) => Promise<void>;
  onCommentAdded: (postId: number, comment: Comment) => void;
};

const PostCard = ({ post, currentUser, onDelete, onCommentAdded }: Props) => {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isOwner = post.username === currentUser;
  const count = post.comments.length;

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const content = draft.trim();
    if (!content || sending) return;
    setSending(true);
    setError(null);
    try {
      const comment = await addComment(post.id, content, currentUser);
      onCommentAdded(post.id, comment);
      setDraft('');
    } catch (err) {
      setError(errorMessage(err, 'Could not add comment'));
    } finally {
      setSending(false);
    }
  };

  const remove = async () => {
    if (!window.confirm('Delete this post?')) return;
    setDeleting(true);
    try {
      await onDelete(post.id);
    } catch (err) {
      setError(errorMessage(err, 'Could not delete post'));
      setDeleting(false);
    }
  };

  return (
    <article className='post' aria-busy={deleting}>
      <header className='post-header'>
        <Avatar name={post.username} />
        <div className='post-meta'>
          <span className='post-author'>{post.username}</span>
          <time dateTime={post.created_at} title={fullDate(post.created_at)}>
            {timeAgo(post.created_at)}
          </time>
        </div>
        {isOwner && (
          <button
            className='icon-btn'
            onClick={remove}
            disabled={deleting}
            aria-label='Delete post'
          >
            <TrashIcon />
          </button>
        )}
      </header>

      {post.description && <h2 className='post-title'>{post.description}</h2>}
      <p className='post-body'>{post.content}</p>

      {post.image_url && (
        <img
          className='post-image'
          src={imageSrc(post.image_url)}
          alt={post.description || 'Post image'}
          loading='lazy'
        />
      )}

      <footer className='post-footer'>
        <button
          className='link-btn'
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
        >
          <MessageIcon width={18} height={18} />
          {count === 0 ? 'Comment' : `${count} comment${count === 1 ? '' : 's'}`}
        </button>
      </footer>

      {open && (
        <section className='comments'>
          {post.comments.map((c) => (
            <div key={c.id} className='comment'>
              <Avatar name={c.author} size={28} />
              <div className='comment-bubble'>
                <div className='comment-head'>
                  <span className='comment-author'>{c.author}</span>
                  <time dateTime={c.date ?? undefined} title={fullDate(c.date)}>
                    {timeAgo(c.date)}
                  </time>
                </div>
                <p>{c.content}</p>
              </div>
            </div>
          ))}

          <form className='comment-form' onSubmit={submit}>
            <input
              className='input'
              placeholder='Write a comment…'
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              maxLength={255}
              aria-label='Write a comment'
            />
            <button
              className='icon-btn primary'
              type='submit'
              disabled={!draft.trim() || sending}
              aria-label='Send comment'
            >
              <SendIcon width={18} height={18} />
            </button>
          </form>
        </section>
      )}

      {error && (
        <p className='error-text post-error' role='alert'>
          {error}
        </p>
      )}
    </article>
  );
};

export default PostCard;
