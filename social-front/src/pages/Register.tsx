import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { errorMessage, register } from '../lib/api';
import Field from '../components/Field';

const Register = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState({ username: '', email: '', password: '' });
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const update = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      await register({ ...form, username: form.username.trim() });
      navigate('/login', { state: { registered: true, email: form.email } });
    } catch (err) {
      setError(errorMessage(err, 'Registration failed'));
      setLoading(false);
    }
  };

  return (
    <section className='auth'>
      <h1 className='page-title'>Create account</h1>
      <form className='stack' onSubmit={handleSubmit}>
        <Field
          id='username'
          label='Username'
          autoComplete='username'
          value={form.username}
          onChange={update('username')}
          minLength={3}
          maxLength={30}
          required
        />
        <Field
          id='email'
          label='Email'
          type='email'
          autoComplete='email'
          value={form.email}
          onChange={update('email')}
          required
        />
        <Field
          id='password'
          label='Password'
          type='password'
          autoComplete='new-password'
          value={form.password}
          onChange={update('password')}
          minLength={6}
          required
        />
        {error && (
          <p className='error-text' role='alert'>
            {error}
          </p>
        )}
        <button className='btn btn-block' type='submit' disabled={loading}>
          {loading ? 'Creating account…' : 'Create account'}
        </button>
      </form>
      <p className='muted center'>
        Already have an account? <Link to='/login'>Log in</Link>
      </p>
    </section>
  );
};

export default Register;
