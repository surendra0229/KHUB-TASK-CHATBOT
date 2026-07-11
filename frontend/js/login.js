const form = document.getElementById("loginForm");
const message = document.getElementById("message");


form.addEventListener("submit", async (e) => {


    e.preventDefault();



    const email =
        document.getElementById("email")
        .value
        .trim();



    const password =
        document.getElementById("password")
        .value
        .trim();




    try {


        const response =
            await fetch(
                `${API_BASE_URL}/auth/login`,
                {

                    method:"POST",

                    headers:{

                        "Content-Type":
                        "application/json"

                    },


                    body:
                    JSON.stringify({

                        email,

                        password

                    })

                }
            );




        const data =
            await response.json();





        if(data.success){



            // Save JWT Token

            localStorage.setItem(
                "token",
                data.token
            );





            // Save complete user data

            localStorage.setItem(

                "user",

                JSON.stringify(
                    data.user
                )

            );





            // Optional old storage

            localStorage.setItem(
    "user",
    JSON.stringify(data.user)
);




            window.location.href =
                "index.html";



        }

        else{


            message.innerText =
                data.message;


        }




    }

    catch(error){



        console.error(error);



        message.innerText =
            "Unable to connect to server.";


    }


});