import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";

export default function Dashboard(){

  const navigate = useNavigate();

  const username = localStorage.getItem("username");

  const [roomId,setRoomId] = useState("");
  const [loading,setLoading] = useState(false);
  const [error,setError] = useState("");



  const logout = () => {

    localStorage.clear();

    navigate("/");

  };



  const createRoom = async () => {

    try{

      setLoading(true);
      setError("");

      const res = await api.post("/rooms/create");

      navigate(`/editor/${res.data.roomId}`);

    }
    catch{

      setError("Failed to create room");

    }
    finally{

      setLoading(false);

    }

  };



  const joinRoom = async () => {

    if(!roomId){
      setError("Please enter a room ID");
      return;
    }

    try{

      setLoading(true);
      setError("");

      await api.post(`/rooms/join/${roomId}`);

      navigate(`/editor/${roomId}`);

    }
    catch{

      setError("Room not found");

    }
    finally{

      setLoading(false);

    }

  };



  return(

    <div className="min-h-screen bg-gray-950 text-white">

      {/* TOP BAR */}

      <div className="flex justify-between items-center p-6 border-b border-gray-800">

        <h1 className="text-2xl font-bold">
          Collaborative Code Editor
        </h1>

        <div className="flex items-center gap-4">

          <span className="text-gray-400">
            {username}
          </span>

          <button
            onClick={logout}
            className="bg-red-600 hover:bg-red-700 px-4 py-2 rounded"
          >
            Logout
          </button>

        </div>

      </div>



      {/* MAIN CONTENT */}

      <div className="flex justify-center items-center mt-20">

        <div className="grid md:grid-cols-2 gap-10">

          {/* CREATE ROOM */}

          <div className="bg-gray-900 p-8 rounded-xl shadow-lg w-80">

            <h2 className="text-xl font-semibold mb-6">
              Create Room
            </h2>

            <p className="text-gray-400 text-sm mb-6">
              Start a new collaborative coding session.
            </p>

            <button
              onClick={createRoom}
              disabled={loading}
              className="w-full bg-blue-600 hover:bg-blue-700 p-3 rounded"
            >
              {loading ? "Creating..." : "Create Room"}
            </button>

          </div>



          {/* JOIN ROOM */}

          <div className="bg-gray-900 p-8 rounded-xl shadow-lg w-80">

            <h2 className="text-xl font-semibold mb-6">
              Join Room
            </h2>

            <p className="text-gray-400 text-sm mb-6">
              Enter a room ID to join an existing session.
            </p>

            <input
              placeholder="Room ID"
              className="w-full p-3 bg-gray-800 rounded mb-4"
              value={roomId}
              onChange={(e)=>setRoomId(e.target.value)}
            />

            <button
              onClick={joinRoom}
              disabled={loading}
              className="w-full bg-green-600 hover:bg-green-700 p-3 rounded"
            >
              {loading ? "Joining..." : "Join Room"}
            </button>

          </div>

        </div>

      </div>



      {/* ERROR MESSAGE */}

      {error && (

        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-red-600 px-6 py-3 rounded shadow-lg">

          {error}

        </div>

      )}

    </div>

  );

}
