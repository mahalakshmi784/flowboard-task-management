import axios from 'axios';

export default axios.create({ baseURL: 'http://localhost:5000/api' });

export const errMsg = (e) =>
  e.response?.data?.message || 'Cannot reach server. Is the API running?';