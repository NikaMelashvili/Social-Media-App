import { Link } from 'react-router-dom';

const NotFound = () => (
  <section className='empty'>
    <h1 className='hero-title'>404</h1>
    <p className='muted'>This page doesn't exist.</p>
    <Link to='/' className='btn btn-secondary'>
      Go home
    </Link>
  </section>
);

export default NotFound;
