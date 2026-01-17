const socket = io("http://localhost:4545");

const btn = document.getElementById("btn");
const input = document.getElementById("input");
const messages = document.getElementById("messages");
const typingIndicator = document.getElementById("typingIndicator");

let username = "";
let avatar = "";

while(!username) username = prompt("Ismingizni kiriting:");
while(!avatar) avatar = prompt("Avatar harfini kiriting (bosh harf):");

socket.emit("new_user", { username, avatar });

const colors = {};
function getColor(user) {
    if (!colors[user]) {
        colors[user] = '#' + Math.floor(Math.random()*16777215).toString(16);
    }
    return colors[user];
}

input.addEventListener("input", () => {
    socket.emit("typing", input.value.length > 0);
});

btn.addEventListener("click", () => {
    if (!input.value) return;
    socket.emit("xabar", input.value);
    input.value = "";
    socket.emit("typing", false);
});

socket.on("salomlash", (msg) => addMessage("Server", msg, "S", "#075e54", true));

socket.on("javob", (data) => {
    const isMine = data.user === username;
    addMessage(data.user, data.text, data.avatar || "?", getColor(data.user), !isMine, isMine);
});


socket.on("typing", ({ user, isTyping }) => {
    typingIndicator.textContent = isTyping ? `${user} is typing...` : "";
});

function addMessage(user, text, avatarLetter, color, showAvatar=true, mine=false) {
    const div = document.createElement("div");
    div.classList.add("message");
    div.classList.add(mine ? "mine" : "other");

    if(showAvatar){
        const avatarDiv = document.createElement("div");
        avatarDiv.classList.add("avatar");
        avatarDiv.textContent = avatarLetter;
        avatarDiv.style.backgroundColor = color;
        div.appendChild(avatarDiv);
    }

    const content = document.createElement("div");
    content.innerHTML = `<b>${user}:</b> ${text}`;
    div.appendChild(content);

    messages.appendChild(div);
    messages.scrollTo({ top: messages.scrollHeight, behavior: 'smooth' });
}
