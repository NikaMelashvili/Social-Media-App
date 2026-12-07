import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { createPost, errorMessage } from '../lib/api';
import { imageToBase64 } from '../lib/image';
import { BackIcon, CloseIcon, ImageIcon } from '../components/Icons';

const MAX_FILE_MB = 10;

const Publish = () => {
  const navigate = useNavigate();
  const fileInput = useRef<HTMLInputElement>(null);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Keep the preview URL in sync with the selected file and release it afterwards.
  useEffect(() => {
    if (!file) {
      setPreview(null);
      return;
    }
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    e.target.value = ''; // allow re-selecting the same file
    if (!selected) return;
    if (!selected.type.startsWith('image/')) {
      setError('Please choose an image file.');
      return;
    }
    if (selected.size > MAX_FILE_MB * 1024 * 1024) {
      setError(`Image must be smaller than ${MAX_FILE_MB} MB.`);
      return;
    }
    setError(null);
    setFile(selected);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!content.trim()) {
      setError('Write something before publishing.');
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      await createPost({
        description: title.trim(),
        content: content.trim(),
        image_url: file ? await imageToBase64(file) : undefined,
      });
      navigate('/feed');
    } catch (err) {
      setError(errorMessage(err, 'Could not publish post'));
      setSubmitting(false);
    }
  };

  return (
    <section className='composer'>
      <div className='composer-head'>
        <Link to='/feed' className='icon-btn' aria-label='Back to feed'>
          <BackIcon />
        </Link>
        <h1 className='page-title'>New post</h1>
      </div>

      <form className='stack' onSubmit={handleSubmit}>
        <input
          className='input input-title'
          placeholder='Title (optional)'
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          maxLength={120}
          aria-label='Title'
        />
        <textarea
          className='input textarea'
          placeholder="What's on your mind?"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          rows={6}
          maxLength={5000}
          aria-label='Content'
          required
          autoFocus
        />

        {preview && (
          <div className='preview'>
            <img src={preview} alt='Selected image preview' />
            <button
              type='button'
              className='icon-btn preview-remove'
              onClick={() => setFile(null)}
              aria-label='Remove image'
            >
              <CloseIcon width={18} height={18} />
            </button>
          </div>
        )}

        {error && (
          <p className='error-text' role='alert'>
            {error}
          </p>
        )}

        <div className='composer-actions'>
          <input
            ref={fileInput}
            type='file'
            accept='image/*'
            onChange={handleFile}
            hidden
          />
          <button
            type='button'
            className='btn btn-secondary'
            onClick={() => fileInput.current?.click()}
          >
            <ImageIcon width={18} height={18} />
            <span>{file ? 'Change photo' : 'Add photo'}</span>
          </button>
          <button
            type='submit'
            className='btn'
            disabled={submitting || !content.trim()}
          >
            {submitting ? 'Publishing…' : 'Publish'}
          </button>
        </div>
      </form>
    </section>
  );
};

export default Publish;
