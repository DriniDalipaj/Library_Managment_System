import axios from '../utils/axios';

const authService = {


//Funksioni per rregjistimin e nje user te ri
  register: async (userData) => {
    //Dergohen te dhenat ne endpoint
    const response = await axios.post('/auth/register', userData);
    if (response.data.token) {
      //Nese kthehet token, ruhet ne local storahe
      localStorage.setItem('token', response.data.token);
      localStorage.setItem('user', JSON.stringify(response.data));
    }
    //Pergjigjia nga server
    return response.data;
  },


  //Funksioni per login
  login: async (credentials) => {
    //Ruhen repsonse e post ne endpoint 
    const response = await axios.post('/auth/login', credentials);
    if (response.data.token) {
      //Nese token eshte kthyer e ruan
      localStorage.setItem('token', response.data.token);
      //Te dhenat e user ruhen nepermjet strningify
      localStorage.setItem('user', JSON.stringify(response.data));
    }
    return response.data;
  },

  //Fuksioni per logout
  logout: () => {
    //Heq token nga localStorage
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  },

  //Merr perdoruesin e momentit nga locStorage
  getCurrentUser: () => {
    const user = localStorage.getItem('user');//Lexohen te dhenat
    return user ? JSON.parse(user) : null;//Nese ka user e e kthen
  },

  //Kntrolli nese user eshte autentikuar
  isAuthenticated: () => {
    //Perdoret !! per ta ktheyer vleren ne boolean
    return !!localStorage.getItem('token');
  },


//Funksioni per kontrollin nese je admin
  isAdmin: () => {
    const user = authService.getCurrentUser();
    return user?.role === 'ADMIN';
  },
};

export default authService;

