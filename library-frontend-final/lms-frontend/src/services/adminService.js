import axios from '../utils/axios';

const adminService = {
  // Kthe te gjithe librat
  getAllUsers: async () => {
    const response = await axios.get('/admin/users');
    return response.data;
  },

  // Kthej librat sipas id
  getUserById: async (id) => {
    const response = await axios.get(`/admin/users/${id}`);
    return response.data;
  },

  // Fshi user
  deleteUser: async (id) => {
    const response = await axios.delete(`/admin/users/${id}`);
    return response.data;
  },

  // Promovo user ne admin
  promoteToAdmin: async (id) => {
    const response = await axios.put(`/admin/users/${id}/promote`);
    return response.data;
  },
};

export default adminService;

