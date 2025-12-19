import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Navbar.css';
import logo from '../assets/Libtech-logo-transparent.png'

const Navbar = () => {
  //UseAuth() eshte nje custom react hook, ne te cilin ruajm funksionet qe kane lidhje me autentikmin e user
  //Keto tre funksione ndihmese:
  //  1. ruajne te dhenat e user
  // 2. fshijne token ne local storeage per logout 
  // 3.Kontrolloj nese user eshte admin

  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();

  //Kur therritet funksioni user ridirected 
  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <div className="container navbar-container">
        <Link to="/" className="navbar-brand">
        <img src={logo} alt="" className='logo' />
        </Link>

        {user && (
          <div className="navbar-menu">
            <Link to="/dashboard" className="navbar-link">
              Dashboard
            </Link>
            
            {/* Nese user eshte admin, nje kolone ekstra shtohet per AiPanel */}
            
            {isAdmin() && 
            (
              <Link to="/admin" className="navbar-link">
                Admin Panel
              </Link>
            )
            }
            {isAdmin() && 
            (
              <Link to="/aiAgent" className="navbar-link">
                AI Agent
              </Link>
            )
            }
            
            <div className="navbar-user">
              <span className="user-name">{user.name}</span>
              <span className="user-badge">
                {user.role}
              </span>
              <button onClick={handleLogout} className="btn btn-secondary btn-sm">
                Logout
              </button>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;

