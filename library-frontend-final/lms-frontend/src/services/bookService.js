import axios from '../utils/axios';

const bookService = {
  // Merr te gjite librat dhe perodor filtirim nese duam te kthejmclibrat ne varesi te statuusit etc
  getAllBooks: async (filters = {}) => {
    const params = new URLSearchParams();
    if (filters.genre) params.append('genre', filters.genre);
    if (filters.status) params.append('status', filters.status);
    if (filters.scope) params.append('scope', filters.scope);
    
    const response = await axios.get(`/books?${params.toString()}`);
    return response.data;
  },

  // Merr librin ne varesi te id
  getBookById: async (id) => {
    const response = await axios.get(`/books/${id}`);
    return response.data;
  },

  // Krijimi i nje libri te ri
  createBook: async (bookData) => {
    const response = await axios.post('/books', bookData);
    return response.data;
  },

  // Update i librit
  updateBook: async (id, bookData) => {
    const response = await axios.put(`/books/${id}`, bookData);
    return response.data;
  },

  // Fshi librin
  deleteBook: async (id) => {
    const response = await axios.delete(`/books/${id}`);
    return response.data;
  },
};

export default bookService;

