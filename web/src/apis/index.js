import axios from 'axios';

const server = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  headers: {
    'Content-Type': 'application/json',
  }
});

/** 後端成功回應為 { code, msg, data }，取出 data */
export const unwrap = (response) => response.data.data;

export const getServer = () => server;
export default server;
