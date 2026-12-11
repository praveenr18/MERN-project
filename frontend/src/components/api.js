import axios from "axios"
const API = axios.create({
    baseURL : "https://mern-project-flqe.vercel.app"
  //  baseURL: "http://localhost:5001"
})
export default API