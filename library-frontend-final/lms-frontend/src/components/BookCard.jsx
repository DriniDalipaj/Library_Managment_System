import React from 'react';
import './BookCard.css';

const BookCard = ({ book, onEdit, onDelete, showUser = false }) => {

  //Krijoj book cards nepermjet cards css style
  return (
    <div className="book-card">
      <div className="book-header">
        <h3 className="book-title">{book.title}</h3>
        <span className={"book-status-reading"}>
          {book.readingStatus}
        </span>
      </div>
      
      <div className="book-details">
        <p className="book-author">
          <strong>Author:</strong> {book.author}
        </p>
        <p className="book-genre">
          <strong>Genre:</strong> {book.genre}
        </p>
        {showUser && (
          <p className="book-user">
            <strong>Owner:</strong> {book.userName}
          </p>
        )}
      </div>

      {/* Mundesia per te fshire ose edit librat */}

      <div className="book-actions">
        <button onClick={() => onEdit(book)} className="btn btn-primary btn-sm">
          Edit
        </button>
        <button onClick={() => onDelete(book.id)} className="btn btn-secondary btn-sm">
          Delete
        </button>
      </div>
    </div>
  );
};

export default BookCard;

