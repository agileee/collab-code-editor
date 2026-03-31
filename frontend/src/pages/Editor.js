import { useEffect, useState, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import Editor from "@monaco-editor/react";
import socket from "../socket/socket";
import axios from "axios";

const defaultCode = {
  javascript: `console.log("Hello World");`,
  python: `print("Hello World")`,
  cpp: `#include <iostream>
using namespace std;

int main(){
  cout<<"Hello World";
  return 0;
}`,
  java: `public class Main {
  public static void main(String[] args){
    System.out.println("Hello World");
  }
}`
};

const cursorColors = [
  "#ff4d4f",
  "#52c41a",
  "#1890ff",
  "#faad14",
  "#13c2c2",
  "#722ed1"
];

const getUserColor = (username) => {
  const index = username
    .split("")
    .reduce((acc, char) => acc + char.charCodeAt(0), 0);

  return cursorColors[index % cursorColors.length];
};

export default function EditorPage() {

  const { roomId } = useParams();
  const navigate = useNavigate();

  const username = localStorage.getItem("username") || "Guest";

  const editorRef = useRef(null);
  const decorationsRef = useRef({});

  const [language,setLanguage] = useState("javascript");

  const [codes,setCodes] = useState({
    javascript: defaultCode.javascript,
    python: defaultCode.python,
    cpp: defaultCode.cpp,
    java: defaultCode.java
  });

  const [output,setOutput] = useState("");

  const [participants,setParticipants] = useState([]);
  const [messages,setMessages] = useState([]);
  const [chatInput,setChatInput] = useState("");



  useEffect(()=>{

    socket.emit("join-room",{roomId,username});



    socket.on("code-update",(data)=>{

      setCodes(prev => ({
        ...prev,
        [data.language]: data.code
      }));

    });



    socket.on("participants",(users)=>{
      setParticipants(users);
    });



    socket.on("chat-message",(msg)=>{
      setMessages(prev=>[...prev,msg]);
    });



    socket.on("cursor-update",({username,position})=>{

      if(!editorRef.current) return;

      const editor = editorRef.current;

      const color = getUserColor(username);

      const decoration = {
        range:{
          startLineNumber:position.lineNumber,
          startColumn:position.column,
          endLineNumber:position.lineNumber,
          endColumn:position.column+1
        },
        options:{
          className:`remote-cursor-${username}`,
          hoverMessage:{value:username}
        }
      };

      const styleId = `cursor-style-${username}`;

      if(!document.getElementById(styleId)){

        const style = document.createElement("style");

        style.id = styleId;

        style.innerHTML = `
          .remote-cursor-${username} {
            border-left: 2px solid ${color};
          }
        `;

        document.head.appendChild(style);

      }

      const old = decorationsRef.current[username] || [];

      const newDecorations = editor.deltaDecorations(
        old,
        [decoration]
      );

      decorationsRef.current[username] = newDecorations;

    });



    return ()=>{
      socket.off("code-update");
      socket.off("participants");
      socket.off("chat-message");
      socket.off("cursor-update");
    };

  },[roomId,username]);



  const handleEditorMount = (editor)=>{

    editorRef.current = editor;

    editor.onDidChangeCursorPosition((e)=>{

      socket.emit("cursor-move",{
        roomId,
        username,
        position:e.position
      });

    });

  };



  const handleCodeChange = (value)=>{

    setCodes(prev => ({
      ...prev,
      [language]: value
    }));

    socket.emit("code-change",{
      roomId,
      language,
      code:value
    });

  };



  const changeLanguage = (lang)=>{
    setLanguage(lang);
  };


const runCode = async () => {

  try {

    const res = await axios.post(
      "http://localhost:5000/api/run",
      {
        code: codes[language],
        language: language
      }
    );

    setOutput(res.data.output);

  } 
  catch (err) {

    console.error(err);
    setOutput("Execution error");

  }

};

  const sendMessage=()=>{

    if(!chatInput) return;

    socket.emit("chat-message",{
      roomId,
      message:chatInput,
      username
    });

    setChatInput("");

  };



  const copyRoomLink=()=>{
    navigator.clipboard.writeText(window.location.href);
    alert("Room link copied");
  };



  const goBack=()=>{
    navigate("/dashboard");
  };



  return(

    <div className="h-screen flex bg-gray-950 text-white">

      {/* SIDEBAR */}

      <div className="w-64 bg-gray-900 border-r border-gray-800 p-4 flex flex-col">

        <h2 className="text-lg font-bold mb-4">
          Collaboration
        </h2>

        <button
          onClick={goBack}
          className="bg-gray-700 hover:bg-gray-600 p-2 rounded mb-3"
        >
          ← Dashboard
        </button>

        <button
          onClick={copyRoomLink}
          className="bg-blue-600 hover:bg-blue-700 p-2 rounded mb-3"
        >
          Copy Room Link
        </button>

        <select
          value={language}
          onChange={(e)=>changeLanguage(e.target.value)}
          className="p-2 bg-gray-800 rounded mb-3"
        >
          <option value="javascript">JavaScript</option>
          <option value="python">Python</option>
          <option value="cpp">C++</option>
          <option value="java">Java</option>
        </select>

        <button
          onClick={runCode}
          className="bg-green-600 hover:bg-green-700 p-2 rounded mb-6"
        >
          Run Code
        </button>

        <h3 className="text-sm text-gray-400 mb-2">
          Participants • {participants.length}
        </h3>

        <div className="space-y-2 overflow-auto">

          {participants.map((p,i)=>{

            const color = getUserColor(p.username);

            return(
              <div
                key={i}
                className="flex items-center gap-2 bg-gray-800 p-2 rounded text-sm"
              >

                <div
                  style={{backgroundColor:color}}
                  className="w-3 h-3 rounded-full"
                />

                {p.username}

              </div>
            );

          })}

        </div>

      </div>



      {/* MAIN AREA */}

      <div className="flex-1 flex flex-col">

        <div className="p-3 bg-gray-900 border-b border-gray-800 flex justify-between">

          <div>
            Room: <span className="text-blue-400">{roomId}</span>
          </div>

          <div>
            Language: <span className="text-green-400">{language}</span>
          </div>

          <div>
            Users: {participants.length}
          </div>

        </div>



        <Editor
          height="65vh"
          theme="vs-dark"
          language={language}
          value={codes[language]}
          onMount={handleEditorMount}
          onChange={handleCodeChange}
        />



        <div className="h-32 bg-black p-3 overflow-auto">

          <div className="text-green-400 text-sm mb-1">Output</div>

          <pre className="text-gray-300 text-sm">
            {output}
          </pre>

        </div>



        <div className="h-40 bg-gray-900 flex flex-col">

          <div className="flex-1 overflow-auto p-3 text-sm">

            {messages.map((m,i)=>(
              <div key={i}>
                <span className="text-blue-400">
                  {m.username}:
                </span>{" "}
                {m.message}
              </div>
            ))}

          </div>

          <div className="flex p-2 border-t border-gray-800">

            <input
              className="flex-1 p-2 bg-gray-800 rounded"
              placeholder="Type message..."
              value={chatInput}
              onChange={(e)=>setChatInput(e.target.value)}
            />

            <button
              onClick={sendMessage}
              className="ml-2 bg-blue-600 px-4 rounded"
            >
              Send
            </button>

          </div>

        </div>

      </div>

    </div>

  );

}
