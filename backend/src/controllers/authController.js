const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");



const generateToken = (userId)=>{

  return jwt.sign(
    {userId},
    process.env.JWT_SECRET,
    {expiresIn:"7d"}
  );

};



// REGISTER
exports.registerUser = async(req,res)=>{

  try{

    const {username,email,password} = req.body;

    if(!username || !email || !password){
      return res.status(400).json({
        message:"All fields are required"
      });
    }

    const existingUser = await User.findOne({email});

    if(existingUser){
      return res.status(400).json({
        message:"User already exists"
      });
    }

    const hashedPassword = await bcrypt.hash(password,10);

    const user = await User.create({
      username,
      email,
      password:hashedPassword
    });

    const token = generateToken(user._id);

    res.status(201).json({
      token,
      user:{
        id:user._id,
        username:user.username,
        email:user.email
      }
    });

  }
  catch(error){

    console.log(error);

    res.status(500).json({
      message:"Server error"
    });

  }

};



// LOGIN
exports.loginUser = async(req,res)=>{

  try{

    const {email,password} = req.body;

    if(!email || !password){
      return res.status(400).json({
        message:"All fields are required"
      });
    }

    const user = await User.findOne({email});

    if(!user){
      return res.status(400).json({
        message:"Invalid email or password"
      });
    }

    const isMatch = await bcrypt.compare(password,user.password);

    if(!isMatch){
      return res.status(400).json({
        message:"Invalid email or password"
      });
    }

    const token = generateToken(user._id);

    res.json({
      token,
      user:{
        id:user._id,
        username:user.username,
        email:user.email
      }
    });

  }
  catch(error){

    console.log(error);

    res.status(500).json({
      message:"Server error"
    });

  }

};
