import axios from "axios"
const API = axios.create({
    baseURL : "https://mern-project-flqe.vercel.app"
})
export default API