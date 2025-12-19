import api from '../utils/axios';

const aiService = {
  //Merret rekomandim ne varesi te pyetjes se perdoruasit
  getRecommendations: async (question) => {
    //Dergon pyetjen ne endpoint e vendosur
    const response = await api.post('/ai/get_recommendations', { question });
    return response.data;
  },

  //Gjeneron nje analize ne varesi te userId, i cili zgjidhet nga nje dropdown box ne faqen e admin panel
  generateInsights: async (userId) => {
    const response = await api.post('/ai/generate_insights', { userId });
    return response.data;
  },

  //Si funksion i user, mund te marrresh nje rekomandim libri ne varesi te librave qe ke lexuar
  getBookRecommendation: async () => {
    const response = await api.post('/ai/recommend_book');
    return response.data;
  }
};

export default aiService;

