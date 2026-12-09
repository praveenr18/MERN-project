import API from "../components/api";
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { jwtDecode } from "jwt-decode";

function Login() {

    const navigate = useNavigate();

    const [logindata, setFormdata] = useState({
        email: "",
        password: ""
    })

    function handleChange(e) {
        setFormdata({
            ...logindata,
            [e.target.name]: e.target.value
        })
    }

    const handlesubmit = async (event) => {
        event.preventDefault();

        try {
            const response = await API.post("/api/users/login", logindata);

            if (response.data.success === true) {
                localStorage.setItem("token",response.data.token)
                const decode=jwtDecode(response.data.token)
                console.log(decode)

                if(decode.role=="admin"){
                alert("Login Success");
                navigate("/admin/dashboard",{state:response.data.user})
                }else{
                alert("login success")
                navigate("/dashboard", {
                    state: response.data.user
                });
            }
            }
        }
        catch (error) {
            alert(error.response?.data?.message || "Login Failed");
            console.log(error);
        }
    }
    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-900">
            <div className="bg-white p-7 shadow-lg w-99">
                <h1 className="text-3xl font-bold text-center mb-6 text-green-600">
                    Login Form.
                </h1>
                <form onSubmit={handlesubmit}>
                    <label className="block mb-2"> Email :</label>
                    <input className="w-full border p-2 rounded mb-2 focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="Enter the email" type="email" name="email" onChange={handleChange} required />
                    <br />
                    <label className="block mb-2"> Password : </label>
                    <input  className="w-full border p-2 rounded mb-2 focus:outline-none focus:ring-2 focus:ring-blue-500"  placeholder="Enter the password" type="password" name="password" onChange={handleChange}  required />
                    <br /><br />
                    <button type="submit"  className="w-full bg-green-400 text-white p-2 rounded-lg hover:bg-red-700 transition" >  Login  </button>
                </form>
            </div>
        </div>
    )
}
export default Login
