import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import bookService from '../services/bookService';
import aiService from '../services/aiService';
import BookCard from '../components/BookCard';
import BookForm from '../components/BookForm';
import './Dashboard.css';

const Dashboard = () => {
  const { user } = useAuth();
  //Array me libra nga backend
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  //SHfaqja e bookform modal ose jo
  const [showForm, setShowForm] = useState(false);
  const [editingBook, setEditingBook] = useState(null);
  const [recommendationLoading, setRecommendationLoading] = useState(false);
  //Ruhet reponse e AI
  const [recommendation, setRecommendation] = useState(null);


  useEffect(() => {
    loadBooks();
  }, []);

  //Fetches librat nga database, kur perfundon setLoading(false)
  const loadBooks = async () => {
    try {
      const data = await bookService.getAllBooks();
      setBooks(data);
    } catch (error) {
      console.error('Error loading books:', error);
    } finally {
      setLoading(false);
    }
  };

  //Therret API per te krijuar nje liber te ri
  const handleCreateBook = async (bookData) => {
    try {
      await bookService.createBook(bookData);
      //Myllet modal
      setShowForm(false);
      //Reload librat per te perfshire dhe te fundit te shtuar
      loadBooks();
    } catch (error) {
      console.error('Error creating book:', error);
      alert('Failed to create book');
    }
  };

  const handleUpdateBook = async (bookData) => {
    try {
      //Upadate librit duke perodrur id
      //Mbyllet modal dhe behet clear editing state
      await bookService.updateBook(editingBook.id, bookData);
      setShowForm(false);
      setEditingBook(null);
      loadBooks();
    } catch (error) {
      console.error('Error updating book:', error);
      alert('Failed to update book');
    }
  };

  const handleEdit = (book) => {
    setEditingBook(book);
    setShowForm(true);
  };

  const handleDelete = async (bookId) => {
    //Konfirmohet fillimisht me user per fshirjen e librit
    if (window.confirm('Are you sure you want to delete this book?')) {
      try {
        await bookService.deleteBook(bookId);
        loadBooks();
      } catch (error) {
        console.error('Error deleting book:', error);
        alert('Failed to delete book');
      }
    }
  };

  const handleCloseForm = () => {
    setShowForm(false);
    setEditingBook(null);
  };

  const handleGetRecommendation = async () => {
    setRecommendationLoading(true);
    setRecommendation(null);
    
    try {
      //Call AI service per book recomendation
      const response = await aiService.getBookRecommendation();
      //Recommendation vedoset me result
      setRecommendation(response);
    } catch (error) {
      console.error('Error getting recommendation:', error);
      setRecommendation({
        success: false,
        message: error.response?.data?.message || 'Failed to get recommendation. Please try again.'
      });
    } finally {
      setRecommendationLoading(false);
    }
  };

  //Kalkulohet total books, dhe numri ne varesi te statusit te leximit
  const getStats = () => {
    return {
      total: books.length,
      reading: books.filter((b) => b.readingStatus === 'reading').length,
      completed: books.filter((b) => b.readingStatus === 'completed').length,
      toRead: books.filter((b) => b.readingStatus === 'to-read').length,
    };
  };

  const stats = getStats();

  return (
    <div className="dashboard">
      <div className="container">
        <div className="dashboard-header">
          <h1>Hello {user?.name}, this is your library: </h1>
          <div className="header-actions">
            {/* Button per Ai Recommendation */}
            <button onClick={handleGetRecommendation} className="btn btn-secondary " disabled={recommendationLoading || books.length === 0}>
              {recommendationLoading ? 'Thinking...' : 'Recommend Book'}
            </button>
            <button onClick={() => setShowForm(true)} className="btn btn-primary">
              + Add Book
            </button>
          </div>
        </div>

        {/* Kutia e rekoandimit */}
        {recommendation && (
          <div className={`recommendation-box ${!recommendation.success ? 'error' : ''}`}>
            <div className="recommendation-header">
              <strong>{!recommendation.success ? 'Error' : 'Recommended for You'}</strong>
              <button onClick={() => setRecommendation(null)} className="close-btn">×</button>
            </div>
            {!recommendation.success ? (
              <p>{recommendation.message}</p>
            ) : (
              <div className="recommendation-content">
                <h3>{recommendation.bookTitle}</h3>
                {recommendation.reason && <p className="recommendation-reason">{recommendation.reason}</p>}
              </div>
            )}
          </div>
        )}

        {/* Statistikat per leximin dhe total books*/}
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-value">{stats.total}</div>
            <div className="stat-label">Total Books</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">{stats.reading}</div>
            <div className="stat-label">Reading</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">{stats.completed}</div>
            <div className="stat-label">Completed</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">{stats.toRead}</div>
            <div className="stat-label">To Read</div>
          </div>
        </div>

        {/* Renditja e gjithe librave */}
        {books.length === 0 ? (
          <div className="empty-state">
            <p>No books found. Start by adding your first book.</p>
          </div>
        ) : (
          //Behet render cdo liber using bookCard
          <div className="books-grid">
            {books.map((book) => (
              <BookCard
                key={book.id}
                book={book}
                onEdit={handleEdit}
                onDelete={handleDelete}
              />
            ))}
          </div>
        )}

        {/* Peror te njejetin modal per edit dhe update te librit */}
        {showForm && (
          <BookForm
            book={editingBook}
            onSubmit={editingBook ? handleUpdateBook : handleCreateBook}
            onCancel={handleCloseForm}
          />
        )}
      </div>
    </div>
  );
};

export default Dashboard;

