const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");


// ===============================
// Generate JWT Token
// ===============================

const generateToken = (id) => {

    return jwt.sign(

        {
            id
        },

        process.env.JWT_SECRET,

        {
            expiresIn:
                process.env.JWT_EXPIRES_IN || "7d"
        }

    );

};




// ===============================
// Register User
// ===============================

exports.register = async (req, res) => {

    try {


        const {
            username,
            email,
            password
        } = req.body;




        // Validate fields

        if (
            !username ||
            !email ||
            !password
        ) {

            return res.status(400).json({

                success: false,

                message:
                "All fields are required"

            });

        }




        // Check existing user

        const existingUser =
            await User.findOne({
                email
            });



        if(existingUser){


            return res.status(400).json({

                success:false,

                message:
                "Email already exists"

            });


        }




        // Hash password

        const hashedPassword =
            await bcrypt.hash(
                password,
                10
            );





        // Create user

        const user =
            await User.create({

                username,

                email,

                password:
                hashedPassword

            });






        // Generate token

        const token =
            generateToken(
                user._id
            );





        res.status(201).json({

            success:true,

            message:
            "Registration Successful",


            token,


            user:{

                id:user._id,

                username:
                user.username,

                email:
                user.email

            }


        });



    }
    catch(error){


        console.error(
            "Register Error:",
            error
        );



        res.status(500).json({

            success:false,

            message:
            "Server Error"

        });


    }


};






// ===============================
// Login User
// ===============================

exports.login = async (req,res)=>{


    try{


        const {
            email,
            password
        } = req.body;





        // Validate fields

        if(
            !email ||
            !password
        ){


            return res.status(400).json({

                success:false,

                message:
                "Email and Password are required"

            });


        }






        // Find user

        const user =
            await User.findOne({
                email
            });





        if(!user){


            return res.status(404).json({

                success:false,

                message:
                "User not found"

            });


        }







        // Compare password

        const isMatch =
            await bcrypt.compare(

                password,

                user.password

            );





        if(!isMatch){


            return res.status(401).json({

                success:false,

                message:
                "Invalid Password"

            });


        }






        // Generate token

        const token =
            generateToken(
                user._id
            );







        res.status(200).json({

            success:true,

            message:
            "Login Successful",


            token,



            user:{


                id:user._id,


                username:
                user.username,


                email:
                user.email


            }


        });





    }
    catch(error){


        console.error(
            "Login Error:",
            error
        );



        res.status(500).json({

            success:false,

            message:
            "Server Error"

        });


    }


};