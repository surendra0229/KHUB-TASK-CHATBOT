const axios = require("axios");


const generateAIResponse = async(message)=>{

    try{

        const response =
        await axios.post(

            "https://api.groq.com/openai/v1/chat/completions",

            {
                model:"llama-3.1-8b-instant",

                messages:[
                    {
                        role:"user",
                        content:message
                    }
                ]
            },

            {
                headers:{

                    Authorization:
                    `Bearer ${process.env.GROQ_API_KEY}`,

                    "Content-Type":
                    "application/json"

                }
            }

        );


        return response.data
        .choices[0]
        .message
        .content;


    }
    catch(error){

        console.log(
            "Groq API Error:",
            error.response?.data || error.message
        );


        throw error;

    }

};


module.exports =
generateAIResponse;