import axios from "axios";

export const API = `${process.env.REACT_APP_BACKEND_URL}/api`;
const TOKEN_KEY = "rp_edit_token";

export const getToken = () => {
  const raw = localStorage.getItem(TOKEN_KEY);
  if (!raw) return null;
  if (Number(raw.split(".")[0]) * 1000 < Date.now()) {
    localStorage.removeItem(TOKEN_KEY);
    return null;
  }
  return raw;
};

export const setToken = (t) => (t ? localStorage.setItem(TOKEN_KEY, t) : localStorage.removeItem(TOKEN_KEY));

export const http = axios.create({ baseURL: API });
http.interceptors.request.use((c) => {
  const t = getToken();
  if (t) c.headers["X-Edit-Token"] = t;
  return c;
});

export const photoUrl = (p) => `${API}/files/${p}`;

export const errMsg = (e) => {
  const d = e?.response?.data?.detail;
  if (typeof d === "string") return d;
  if (Array.isArray(d)) return d.map((x) => x.msg).join(", ");
  return "Something went wrong. Please try again.";
};
