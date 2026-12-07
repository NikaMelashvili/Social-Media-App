import { useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { errorMessage, login } from '../lib/api';
import { saveSession } from '../lib/auth';
import Field from '../components/Field';

type LocationState = { from?: string; registered?: boolean; email?: string } | null;

const Login = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [params] = useSearchParams();
  const state = location.state as LocationState;

  const [email, setEmail] = useState(state?.email ?? '');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const notice = state?.registered
    ? 'Account created. Log in to continue.'
    : params.get('expired')
      ? 'Your session expired. Please log in again.'
      : null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      saveSession(await login(email, password));
      navigate(state?.from ?? '/feed', { replace: true });
    } catch (err) {
      setError(errorMessage(err, 'Login failed'));
      setLoading(false);
    }
  };

  return (
    <section className='auth'>
      <h1 className='page-title'>Welcome back</h1>
      {notice && <p className='notice'>{notice}</p>}
      <form className='stack' onSubmit={handleSubmit} noValidate={false}>
        <Field
          id='email'
          label='Email'
          type='email'
          autoComplete='email'
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <Field
          id='password'
          label='Password'
          type='password'
          autoComplete='current-password'
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
        {error && (
          <p className='error-text' role='alert'>
            {error}
          </p>
        )}
        <button className='btn btn-block' type='submit' disabled={loading}>
          {loading ? 'Logging in…' : 'Log in'}
        </button>
      </form>
      <p className='muted center'>
        New here? <Link to='/register'>Create an account</Link>
      </p>
    </section>
  );
};

export default Login;
