const form = document.querySelector(".chat");
const chatinput = document.querySelector(".chat-input-textarea");
const submitButton = document.querySelector(".ask-button");

form.addEventListener("submit", (e) => {
    e.preventDefault();

    const value = chatinput.value;

    const userQuestion = {
        query: value,
        profile: {
            state: "Karnataka",
            crops: ["ragi"],
            land_size_acres: 1.5
        }
    };

    console.log(userQuestion);


    fetch("http://localhost:8000/ask", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(userQuestion)
    })
        .then(res => res.json())
        .then(data => {
            console.log(data);
        });
});