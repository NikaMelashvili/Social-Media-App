import { Link } from 'react-router-dom';

const Home = () => (
  <section className='hero'>
    <h1 className='hero-title'>Share what matters.</h1>
    <p className='muted'>
      A quiet place to post thoughts, photos, and talk about them.
    </p>
    <div className='stack'>
      <Link to='/register' className='btn btn-block'>
        Create account
      </Link>
      <Link to='/login' className='btn btn-secondary btn-block'>
        Log in
      </Link>
    </div>
  </section>
);

export default Home;
