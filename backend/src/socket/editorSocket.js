const Room = require("../models/Room");

const rooms = {};

const editorSocket = (io) => {

  io.on("connection",(socket)=>{

    console.log("User connected:",socket.id);



    socket.on("join-room",async({roomId,username})=>{

      socket.join(roomId);

      if(!rooms[roomId]){
        rooms[roomId] = [];
      }

      const exists = rooms[roomId].find(
        user => user.socketId === socket.id
      );

      if(!exists){
        rooms[roomId].push({
          socketId:socket.id,
          username
        });
      }

      io.to(roomId).emit("participants",rooms[roomId]);

      const room = await Room.findOne({roomId});

      if(room){
        socket.emit("load-code",room.code);
      }

    });



    socket.on("code-change",async({roomId,language,code})=>{

      await Room.findOneAndUpdate(
        {roomId},
        {code}
      );

      socket.to(roomId).emit("code-update",{
        language,
        code
      });

    });



    socket.on("cursor-move",({roomId,username,position})=>{

      socket.to(roomId).emit("cursor-update",{
        username,
        position
      });

    });



    socket.on("chat-message",({roomId,message,username})=>{

      io.to(roomId).emit("chat-message",{
        username,
        message
      });

    });



    socket.on("disconnect",()=>{

      for(const roomId in rooms){

        rooms[roomId] = rooms[roomId].filter(
          user => user.socketId !== socket.id
        );

        io.to(roomId).emit("participants",rooms[roomId]);

      }

    });

  });

};

module.exports = editorSocket;
