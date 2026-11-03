import axios from 'axios';

//Te gjitha thirjt e axios behen me kete baseURL
const axiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

//Para se te dergohet reqjest
axiosInstance.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      //Vendos token ne header 
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config; //Ktheht config per te vazhduar thirrjen
  },
  (error) => {
    return Promise.reject(error);
  }
);

//Pas marrjes se pergjigjies
axiosInstance.interceptors.response.use(
  //Nese pergjigjia ka ardhur e kthen
  (response) => response,
  (error) => {

    if (error.response?.status === 401) {
    //Nese kemi status 401 fshi te dhenat e tij nga local storage
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default axiosInstance;

