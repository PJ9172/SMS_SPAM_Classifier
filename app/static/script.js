const form = document.querySelector("#prediction-form");
const messageInput = document.querySelector("#message");
const charCount = document.querySelector("#char-count");
const sampleButton = document.querySelector("#sample-button");
const predictButton = document.querySelector("#predict-button");
const resultPanel = document.querySelector("#result-panel");
const resultIcon = resultPanel.querySelector(".result-icon");
const resultLabel = resultPanel.querySelector(".result-label");
const resultTitle = document.querySelector("#result-title");
const resultCopy = document.querySelector("#result-copy");

const sampleMessage = "URGENT! You have won a 1 week FREE membership in our prize draw. Reply WIN now to claim.";

function updateCharacterCount() {
    const count = messageInput.value.length;
    charCount.textContent = `${count} character${count === 1 ? "" : "s"}`;
}

function setResult(state, icon, label, title, copy) {
    resultPanel.dataset.state = state;
    resultIcon.textContent = icon;
    resultLabel.textContent = label;
    resultTitle.textContent = title;
    resultCopy.textContent = copy;
}

sampleButton.addEventListener("click", () => {
    messageInput.value = sampleMessage;
    updateCharacterCount();
    messageInput.focus();
});

messageInput.addEventListener("input", updateCharacterCount);

form.addEventListener("submit", async (event) => {
    event.preventDefault();

    const message = messageInput.value.trim();
    if (!message) {
        setResult("idle", "!", "Message required", "Add text to analyze", "Paste or type an SMS message before running the classifier.");
        messageInput.focus();
        return;
    }

    predictButton.disabled = true;
    setResult("loading", "...", "Analyzing", "Checking message", "The model is preprocessing and scoring your text.");

    try {
        const response = await fetch("/predict", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ message })
        });

        if (!response.ok) {
            throw new Error("Prediction request failed");
        }

        const data = await response.json();
        const isSpam = data.prediction === "spam";

        setResult(
            data.prediction,
            isSpam ? "!" : "OK",
            isSpam ? "Likely spam" : "Looks safe",
            isSpam ? "Spam detected" : "Ham message",
            isSpam
                ? "This message has patterns commonly found in unwanted or promotional SMS."
                : "This message does not look like spam based on the trained classifier."
        );
    } catch (error) {
        setResult("idle", "!", "Request failed", "Unable to classify", "Please make sure the FastAPI server is running and try again.");
    } finally {
        predictButton.disabled = false;
    }
});

updateCharacterCount();
