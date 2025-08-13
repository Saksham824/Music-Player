import axios from "axios";

export const searchSongs = (query) => {
  return axios.get(`https://saavn.dev/api/search/songs?query=${query}`);
};

export const getSongDetails = (id) => {
  return axios.get(`https://saavn.dev/api/songs?id=${id}`);
};
