import { useEffect, useState } from "react";
import { useNavigate,Link } from "react-router-dom";
import axios from "axios";

export default function Register(){

  const navigate = useNavigate();

  useEffect(()=>{

    const token = localStorage.getItem("token");

    if(token){
      navigate("/dashboard");
    }

  },[]);

  const [username,setUsername] = useState("");
  const [email,setEmail] = useState("");
  const [password,setPassword] = useState("");
  const [error,setError] = useState("");

  const handleRegister = async(e)=>{

    e.preventDefault();

    if(!username || !email || !password){
      setError("All fields are required");
      return;
    }

    if(password.length < 6){
      setError("Password must be at least 6 characters");
      return;
    }

    try{

      const res = await axios.post(
        "http://localhost:5000/api/auth/register",
        {username,email,password}
      );

      localStorage.setItem("token",res.data.token);
      localStorage.setItem("username",res.data.user.username);

      navigate("/dashboard");

    }
    catch{

      setError("Registration failed");

    }

  };

  return(

    <div className="min-h-screen bg-gray-950 flex items-center justify-center text-white">

      <div className="bg-gray-900 p-10 rounded-xl shadow-lg w-96">

        <h1 className="text-2xl font-bold mb-6 text-center">
          Register
        </h1>

        {error && (
          <div className="bg-red-500/20 text-red-400 p-2 rounded mb-4 text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleRegister} className="space-y-4">

          <input
            placeholder="Username"
            className="w-full p-3 bg-gray-800 rounded"
            value={username}
            onChange={(e)=>setUsername(e.target.value)}
          />

          <input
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

          <button className="w-full bg-green-600 hover:bg-green-700 p-3 rounded">
            Register
          </button>

        </form>

        <p className="text-sm text-center mt-4 text-gray-400">
          Already have an account?{" "}
          <Link to="/" className="text-blue-400">
            Login
          </Link>
        </p>

      </div>

    </div>

  );

}
