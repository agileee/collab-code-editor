import { useEffect, useState } from "react";
import { useNavigate,Link } from "react-router-dom";
import axios from "axios";

export default function Login(){

  const navigate = useNavigate();

    useEffect(()=>{

    const token = localStorage.getItem("token");

    if(token){
      navigate("/dashboard");
    }

  },[]);

  const [email,setEmail] = useState("");
  const [password,setPassword] = useState("");
  const [error,setError] = useState("");

  const handleLogin = async(e)=>{

    e.preventDefault();

    if(!email || !password){
      setError("All fields are required");
      return;
    }

    try{

      const res = await axios.post(
        "http://localhost:5000/api/auth/login",
        {email,password}
      );

      localStorage.setItem("token",res.data.token);
      localStorage.setItem("username",res.data.user.username);

      navigate("/dashboard");

    }
    catch{

      setError("Invalid email or password");

    }

  };

  return(

    <div className="min-h-screen bg-gray-950 flex items-center justify-center text-white">

      <div className="bg-gray-900 p-10 rounded-xl shadow-lg w-96">

        <h1 className="text-2xl font-bold mb-6 text-center">
          Login
        </h1>

        {error && (
          <div className="bg-red-500/20 text-red-400 p-2 rounded mb-4 text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-4">

          <input
            type="email"
            placeholder="Email"
            className="w-full p-3 bg-gray-800 rounded"
            value={email}
            onChange={(e)=>setEmail(e.target.value)}
          />

          <input
            type="password"
            placeholder="Password"
            className="w-full p-3 bg-gray-800 rounded"
            value={password}
            onChange={(e)=>setPassword(e.target.value)}
          />

          <button className="w-full bg-blue-600 hover:bg-blue-700 p-3 rounded">
            Login
          </button>

        </form>

        <p className="text-sm text-center mt-4 text-gray-400">
          Don't have an account?{" "}
          <Link to="/register" className="text-blue-400">
            Register
          </Link>
        </p>

      </div>

    </div>

  );

}
