import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

// Private Route accepts two props, faqen qe do t ruash dhe 
// nese duhet autentikim admini
const PrivateRoute = ({ children, adminOnly = false }) => {

  const { isAuthenticated, isAdmin } = useAuth();

  if (!isAuthenticated) {
    //Ne menyre qe mos te behet faqja ridirect nga admin->login->admin 
    //nepermjet shiqetave ne browser perdoret replace
    return <Navigate to="/login" replace />;
  }

  if (adminOnly && !isAdmin()) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
};

export default PrivateRoute;

