const form = document.querySelector(".chat");
const chatinput = document.querySelector(".chat-input-textarea");
const submitButton = document.querySelector(".ask-button");
const chatareamain = document.querySelector(".chatarea-main");
const chatAreaOuter = document.querySelector(".chatarea-outer");
(function injectStyles() {
    const style = document.createElement("style");
    style.textContent = `
        .msg-container {
            display: flex;
            margin-bottom: 10px;
        }
        .msg-container.user { justify-content: flex-end; }
        .msg-container.bot  { justify-content: flex-start; align-items: flex-end; gap: 8px; }

        .msg-bubble {
            max-width: 72%;
            padding: 10px 14px;
            font-family: var(--font-ui);
            font-size: 0.9rem;
            line-height: 1.6;
            word-break: break-word;
            white-space: pre-wrap;
        }
        .msg-bubble.user {
            background: var(--brown-900);
            color: #fff;
            border-radius: 18px 18px 4px 18px;
            box-shadow: 0 2px 10px rgba(62,26,8,0.22);
            animation: slideInRight 0.25s cubic-bezier(0.22,1,0.36,1) both;
        }
        .msg-bubble.bot {
            background: rgba(255,255,255,0.85);
            backdrop-filter: blur(8px);
            -webkit-backdrop-filter: blur(8px);
            color: var(--brown-900);
            border-radius: 18px 18px 18px 4px;
            box-shadow: 0 2px 12px rgba(62,26,8,0.10);
            border: 1px solid rgba(200,131,26,0.14);
            animation: slideInLeft 0.3s cubic-bezier(0.22,1,0.36,1) both;
        }

        .bot-avatar {
            width: 28px;
            height: 28px;
            border-radius: 50%;
            background: linear-gradient(135deg, var(--gold-300), var(--gold-700));
            flex-shrink: 0;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 13px;
            box-shadow: 0 2px 6px rgba(200,131,26,0.3);
        }

        .dot-loader {
            display: flex;
            align-items: center;
            gap: 5px;
            padding: 12px 16px;
            background: rgba(255,255,255,0.85);
            backdrop-filter: blur(8px);
            border-radius: 18px 18px 18px 4px;
            box-shadow: 0 2px 10px rgba(62,26,8,0.1);
        }
        .dot-loader span {
            width: 7px;
            height: 7px;
            border-radius: 50%;
            background: var(--gold-700);
            display: inline-block;
            animation: dotBounce 1.2s ease-in-out infinite;
        }
        .dot-loader span:nth-child(2) { animation-delay: 0.18s; }
        .dot-loader span:nth-child(3) { animation-delay: 0.36s; }

        @keyframes slideInRight {
            from { opacity: 0; transform: translateX(16px) scale(0.97); }
            to   { opacity: 1; transform: translateX(0) scale(1); }
        }
        @keyframes slideInLeft {
            from { opacity: 0; transform: translateX(-16px) scale(0.97); }
            to   { opacity: 1; transform: translateX(0) scale(1); }
        }
        @keyframes dotBounce {
            0%, 60%, 100% { transform: translateY(0); }
            30%           { transform: translateY(-7px); }
        }
    `;
    document.head.appendChild(style);
})();
function stripMarkdown(text) {
    return text
        .replace(/\*\*(.+?)\*\*/g, "$1")
        .replace(/\*(.+?)\*/g, "$1")
        .replace(/__(.+?)__/g, "$1")
        .replace(/_(.+?)_/g, "$1")
        .replace(/`(.+?)`/g, "$1")
        .trim();
}
function appendMessage(node) {
    chatareamain.insertBefore(node, chatAreaOuter);
    chatAreaOuter.scrollTop = chatAreaOuter.scrollHeight;
    chatareamain.scrollTop = chatareamain.scrollHeight;
}
function createUserBubble(text) {
    const container = document.createElement("div");
    container.className = "msg-container user";
    const bubble = document.createElement("div");
    bubble.className = "msg-bubble user";
    bubble.textContent = text;
    container.appendChild(bubble);
    return container;
}
function createLoadingBubble() {
    const container = document.createElement("div");
    container.className = "msg-container bot";
    const avatar = document.createElement("div");
    avatar.className = "bot-avatar";
    avatar.textContent = "🌾";
    const loader = document.createElement("div");
    loader.className = "dot-loader";
    for (let i = 0; i < 3; i++) loader.appendChild(document.createElement("span"));
    container.appendChild(avatar);
    container.appendChild(loader);
    return container;
}
function createBotBubble(text) {
    const container = document.createElement("div");
    container.className = "msg-container bot";
    const avatar = document.createElement("div");
    avatar.className = "bot-avatar";
    avatar.textContent = "🌾";
    const bubble = document.createElement("div");
    bubble.className = "msg-bubble bot";
    bubble.textContent = stripMarkdown(text);
    container.appendChild(avatar);
    container.appendChild(bubble);
    return container;
}
chatinput.addEventListener("input", () => {
    chatinput.style.height = "auto";
    chatinput.style.height = Math.min(chatinput.scrollHeight, 140) + "px";
});
chatinput.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        form.requestSubmit();
    }
});
form.addEventListener("submit", (e) => {
    e.preventDefault();

    const value = chatinput.value.trim();
    if (!value) return;

    appendMessage(createUserBubble(value));

    chatinput.value = "";
    chatinput.style.height = "auto";
    chatinput.disabled = true;
    submitButton.disabled = true;
    submitButton.style.opacity = "0.6";

    const loader = createLoadingBubble();
    appendMessage(loader);

    const userQuestion = {
        query: value,
        profile: {
            state: "Karnataka",
            crops: ["ragi"],
            land_size_acres: 1.5
        }
    };

    fetch("http://localhost:8000/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(userQuestion)
    })
        .then(res => res.json())
        .then(data => {
            loader.remove();
            appendMessage(createBotBubble(data.answer));
        })
        .catch(() => {
            loader.remove();
            appendMessage(createBotBubble("Sorry, I couldn't reach the server. Please try again."));
        })
        .finally(() => {
            chatinput.disabled = false;
            submitButton.disabled = false;
            submitButton.style.opacity = "1";
            chatinput.focus();
        });
});