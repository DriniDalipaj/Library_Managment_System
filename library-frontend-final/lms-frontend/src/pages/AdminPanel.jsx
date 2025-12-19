import React, { useState, useEffect } from 'react';
import adminService from '../services/adminService';
import bookService from '../services/bookService';
import BookCard from '../components/BookCard';
import BookForm from '../components/BookForm';
import './AdminPanel.css';

const AdminPanel = () => {
  //Nje forme e "memory brenda faqes" ku ruhen te dhenat nga backend
  const [users, setUsers] = useState([]);
  const [books, setBooks] = useState([]);
  //Kontrolloj se cili tab do te tregohet, books ose user
  const [activeTab, setActiveTab] = useState('books');
  const [loading, setLoading] = useState(true);
  //Kontrollon edit book modal, open dh close
  const [showForm, setShowForm] = useState(false);
  const [editingBook, setEditingBook] = useState(null);



  //Kur kjo faqe hapet, load everything njeheresh
  useEffect(() => {
    loadAllData();
  }, []);

  const loadAllData = async () => {
    setLoading(true);
    try {

      //Promise all perdoret qe te dhenat e user dhe books te ebehen load njeheresh
      //Jo njeri pas tjetrit
      const [booksData, usersData] = await Promise.all([
        bookService.getAllBooks({ scope: 'all' }),
        adminService.getAllUsers()
      ]);
      setBooks(booksData);
      setUsers(usersData);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteUser = async (userId) => {
    if (window.confirm('Are you sure you want to delete this user? All their books will be deleted.')) {
      try {
        //Nese eshte konfirmuar delete nga error tab, atehere therras delete user nga admin service
        await adminService.deleteUser(userId);
        //Perseri behen load data ne menyre qe te tregohen librat e mbetur
        loadAllData();
      } catch (error) {
        console.error('Error deleting user:', error);
        alert('Failed to delete user');
      }
    }
  };

  const handlePromoteToAdmin = async (userId) => {
    if (window.confirm('Are you sure you want to promote this user to admin?')) {
      try {
        // E njejta llogjike me delete user
        await adminService.promoteToAdmin(userId);
        loadAllData(); 
        alert('User promoted to admin successfully!');
      } catch (error) {
        console.error('Error promoting user:', error);
        alert('Failed to promote user');
      }
    }
  };

  const handleEdit = (book) => {
    setEditingBook(book);
    setShowForm(true);
  };

  const handleDelete = async (bookId) => {
    if (window.confirm('Are you sure you want to delete this book?')) {
      try {
        await bookService.deleteBook(bookId);
        loadAllData(); 
      } catch (error) {
        console.error('Error deleting book:', error);
        alert('Failed to delete book');
      }
    }
  };

  const handleUpdateBook = async (bookData) => {
    try {
      await bookService.updateBook(editingBook.id, bookData);
      setShowForm(false);
      setEditingBook(null);
      loadAllData(); 
    } catch (error) {
      console.error('Error updating book:', error);
      alert('Failed to update book');
    }
  };

  const handleCloseForm = () => {
    setShowForm(false);
    setEditingBook(null);
  };

  if (loading) {
    return <div className="loading">Loading...</div>;
  }

  return (
    <div className="admin-panel">
      <div className="container">
        <h1>Admin Dashboard</h1>

        <div className="tabs">
          {/* Clicking tabs vetem ndryshon state te setActiveTab(); */}
          <button
            className={`tab ${activeTab === 'books' ? 'active' : ''}`}
            onClick={() => setActiveTab('books')}
          >
            All Books
          </button>
          <button
            className={`tab ${activeTab === 'users' ? 'active' : ''}`}
            onClick={() => setActiveTab('users')}
          >
            All Users
          </button>
        </div>

         {/* Books Tab */}
        {activeTab === 'books' && (
          <div className="tab-content">
            {books.length === 0 ? (
              <div className="empty-state">
                <p>No books in the system yet.</p>
              </div>
            ) : (
              <div className="books-grid">
                {books.map((book) => (
                  <BookCard
                    key={book.id}
                    book={book}
                    onEdit={handleEdit}
                    onDelete={handleDelete}
                    showUser={true}
                  />
                ))}
              </div>
            )}
          </div>
        )}

         {/* Users Tab */}
        {activeTab === 'users' && (
          <div className="tab-content">
            {users.length === 0 ? (
              <div className="empty-state">
                <p>No users in the system yet.</p>
              </div>
            ) : (
              <div className="users-grid">
                {users.map((user) => (
                  <div key={user.id} className="user-card">
                    <div className="user-header">
                      <h3>{user.name}</h3>
                      <span className="user-badge">
                        {user.role}
                      </span>
                    </div>
                    <div className="user-details">
                      <p>
                        <strong>Email:</strong> {user.email}
                      </p>
                      <p>
                        <strong>Joined:</strong>{' '}
                        {new Date(user.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                    {user.role !== 'ADMIN' ? (
                      <div className="user-actions">
                        <button
                          onClick={() => handlePromoteToAdmin(user.id)}
                          className="btn btn-primary btn-sm"
                        >
                          Make Admin
                        </button>
                        <button
                          onClick={() => handleDeleteUser(user.id)}
                          className="btn btn-secondary btn-sm"
                        >
                          Delete User
                        </button>
                      </div>
                    ) : (
                      <div className="admin-indicator">
                        <span>Admin Account</span>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {showForm && (
          <BookForm
            book={editingBook}
            onSubmit={handleUpdateBook}
            onCancel={handleCloseForm}
          />
        )}
      </div>
    </div>
  );
};

export default AdminPanel;

