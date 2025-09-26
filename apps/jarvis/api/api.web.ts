import axios from "axios";

const API_VERSION = "v1";

const api = axios.create({
  // baseURL: `https://api.jarvis.instafarms.in/${API_VERSION}`,
  // baseURL: `http://localhost:3000/${API_VERSION}`,
  baseURL: `https://api-jarvis-v2.instafarms.in/${API_VERSION}`,// new dev URL

  method: "POST",
  withCredentials: true,
});

api.interceptors.request.use((config) => {
  return config;
});

api.interceptors.response.use((res) => {
  console.log(`[${res.config.method}] `, res.config.url, " ", res.status);
  return res;
});

function handleError(error: any): string {
  if (error.response) {
    // The request was made and the server responded with a status code
    if (error.response.data.error) return error.response.data.error as string;
    else return error.response.data.toString();
  } else if (error.request) {
    // The request was made but no response was received
    // `error.request` is an instance of XMLHttpRequest in the browser and an instance of
    // http.ClientRequest in node.js
    return "Network issue.";
  }
  return error.toString();
}

export { api, handleError };
