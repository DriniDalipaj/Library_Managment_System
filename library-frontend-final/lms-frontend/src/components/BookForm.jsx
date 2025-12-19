import React, { useState, useEffect } from 'react';
import './BookForm.css';

//Nepermjet props mund te therasim book data dhe funksionet
const BookForm = ({ book, onSubmit, onCancel }) => {
  //Vendos bosh per te shtuar libin
  const [formData, setFormData] = useState({
    title: '',
    author: '',
    genre: '',
    readingStatus: 'to-read',
  });

  const [errors, setErrors] = useState({});

  //Kur libri editoet, duhet te populate formen
  useEffect(() => {
    if (book) {
      setFormData({
        title: book.title,
        author: book.author,
        genre: book.genre,
        readingStatus: book.readingStatus,
      });
    }
  }, [book]); //Runs vetem kur libri ndryshon


  const handleChange = (e) => {
    //User vendos name, value
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));//Update vetem fushat e ndryshuara
    if (errors[name]) {
      setErrors((prev) => ({
        ...prev,
        [name]: '',
      }));
    }
  };


//Funksion kontrolli para submit, nese te gjithe fushat permbushin kerkesat
  const validate = () => {
    const newErrors = {};
    if (!formData.title.trim()) newErrors.title = 'Title is required';
    if (!formData.author.trim()) newErrors.author = 'Author is required';
    if (!formData.genre.trim()) newErrors.genre = 'Genre is required';
    return newErrors;
  };


  const handleSubmit = (e) => {
    //Nuk behet refresh faqja
    e.preventDefault();
    const newErrors = validate();
    
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }
    //Nese nuk ka error, formData dergohet tek onSubmit()
    onSubmit(formData);
  };

  //Krioj form container
  return (
    <div className="book-form-overlay">
      <div className="book-form-modal">
        <h2>{book ? 'Edit Book' : 'Add New Book'}</h2>
        
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="title">Title *</label>
            <input
              type="text"
              id="title"
              name="title"
              className="form-control"
              value={formData.title}
              onChange={handleChange}
              placeholder="Enter book title"
            />
            {errors.title && <div className="error">{errors.title}</div>}
          </div>

          <div className="form-group">
            <label htmlFor="author">Author *</label>
            <input
              type="text"
              id="author"
              name="author"
              className="form-control"
              value={formData.author}
              onChange={handleChange}
              placeholder="Enter author name"
            />
            {errors.author && <div className="error">{errors.author}</div>}
          </div>

          <div className="form-group">
            <label htmlFor="genre">Genre *</label>
            <input
              type="text"
              id="genre"
              name="genre"
              className="form-control"
              value={formData.genre}
              onChange={handleChange}
              placeholder="e.g., Fiction, Mystery, Science"
            />
            {errors.genre && <div className="error">{errors.genre}</div>}
          </div>

          <div className="form-group">
            <label htmlFor="readingStatus">Reading Status</label>
            <select
              id="readingStatus"
              name="readingStatus"
              className="form-control"
              value={formData.readingStatus}
              onChange={handleChange}
            >
              <option value="to-read">To Read</option>
              <option value="reading">Reading</option>
              <option value="completed">Completed</option>
            </select>
          </div>

          <div className="form-actions">
            <button type="button" onClick={onCancel} className="btn btn-secondary">
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              {book ? 'Update' : 'Create'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default BookForm;

