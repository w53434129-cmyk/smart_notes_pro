import { useState } from "react"; 
import { useNavigate } from "react-router-dom"; 
import api from "../api"; // updated api.js pointing to auth container 

export default function Login() { 
  const [email, setEmail] = useState(""); 
  const [password, setPassword] = useState(""); 
  const navigate = useNavigate(); 

  const login = async () => { 
    try { 
      const res = await api.post("/auth/login", { email, password }); 
      localStorage.setItem("token", res.data.token); // redirect to dashboard 
      navigate("/dashboard"); 
    } catch (err) { 
      console.error(err.response || err); 
      alert("Login failed. Check credentials."); 
    } 
  }; 

  return ( 
    <div className="min-h-screen flex items-center justify-center bg-slate-100"> 
      <div className="bg-white p-8 rounded-xl shadow w-96 space-y-3"> 
        <h2 className="text-xl font-bold">Smart Notes</h2> 
        <input 
          className="border p-2 w-full" 
          placeholder="Email" 
          onChange={(e) => setEmail(e.target.value)} 
        /> 
        <input 
          className="border p-2 w-full" 
          type="password" 
          placeholder="Password" 
          onChange={(e) => setPassword(e.target.value)} 
        /> 
        <button 
          onClick={login} 
          className="bg-blue-600 text-white w-full p-2 rounded" 
        > 
          Login 
        </button> 
      </div> 
    </div> 
  ); 
}
