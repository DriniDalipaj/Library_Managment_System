import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Home.css';

const Home = () => {
  //Nese user eshte authenticated tregon faqe te ndryshme
  const { isAuthenticated } = useAuth();

  return (
    <div className="home">
      <div className="hero-view">
        {/* home page e ndare ne dy sektore kryesore
        1. Introduction Sector
        2. Features Sector */}
        <div className="container">
          <h1 className="hero-title"> Libtech Managment</h1>
          <p className="hero-subtitle">
            Organize your personal library, track your reading progress, and discover your next favorite book.
          </p>
          
          {!isAuthenticated ? (
            // Nese user nuk eshte logged in trego butonat getStarted dhe login
            <div className="hero-actions">
              <Link to="/register" className="btn btn-secondary btn-lg">
                Get Started
              </Link>
              <Link to="/login" className="btn btn-secondary btn-lg">
                Log In
              </Link>
            </div>
          ) : (
            <div className="hero-actions">
              {/* Nese eshte logged in, shkon tek dashboard */}
              <Link to="/dashboard" className="btn btn-primary btn-lg">
                Go to Dashboard
              </Link>
            </div>
          )}
        </div>
      </div>

      <div className="features-section">
        <div className="container">
          <h2 className="section-title">Features</h2>
          
          <div className="features-grid">
            <div className="feature-card">
              <div className="feature-icon">🕮</div>
              <h3>Manage Books</h3>
              <p>Add and organize all your books in one place.</p>
            </div>

            <div className="feature-card">
              <div className="feature-icon">🛢</div>
              <h3>Reading Status</h3>
              <p>Set and your reading progress: to-read, reading, or completed.</p>
            </div>

            <div className="feature-card">
              <div className="feature-icon">✎</div>
              <h3>Edit and Delete Books</h3>
              <p>Easily edit books by title, author, genre, or reading status.</p>
            </div>

            <div className="feature-card">
              <div className="feature-icon">ꗃ</div>
              <h3>JWT Security</h3>
              <p>Litech is secured with JSON Web Tokens</p>
            </div>

            <div className="feature-card">
              <div className="feature-icon">🛠</div>
              <h3>Admin Dashboard</h3>
              <p>Admins can manage all books and users from their dashboard.</p>
            </div>

            <div className="feature-card">
              <div className="feature-icon">⚛</div>
              <h3>React and Springboot</h3>
              <p>I used this technology stack to create this web app.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Home;

