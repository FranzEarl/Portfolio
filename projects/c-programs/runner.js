const programs = [
    ["calculator", "Calculator"], ["calendar", "Calendar"],
    ["date_calculator", "Date calculator"], ["digital_clock", "Digital clock"],
    ["dino_game", "Dino game"], ["expense_tracker", "Expense tracker"],
    ["hangman", "Hangman"], ["helloworld", "Hello World"],
    ["lights_out", "Lights Out"], ["number_converter", "Number converter"],
    ["online_voting_system", "Online voting system"],
    ["pythagorean", "Pythagorean calculator"],
    ["rabbit_spawn_tracker", "Rabbit spawn tracker"],
    ["randomizer", "Randomizer"], ["rockpaperscissors", "Rock Paper Scissors"],
    ["snakes&ladders_game", "Snakes & Ladders"],
    ["text_analyzer", "Text analyzer"], ["tictactoe", "Tic-Tac-Toe"],
    ["trigonometry", "Trigonometry"]
];

const picker = document.querySelector("#c-runner-program");
const input = document.querySelector("#c-runner-input");
const output = document.querySelector("#c-runner-output");
const status = document.querySelector("#c-runner-status");
const runButton = document.querySelector("#c-runner-form button[type='submit']");
let activeWorker;
let timeoutId;

for (const [id, name] of programs) {
    const option = document.createElement("option");
    option.value = id;
    option.textContent = name;
    picker.append(option);
}

function stopWorker(message) {
    clearTimeout(timeoutId);
    if (activeWorker) {
        activeWorker.terminate();
        activeWorker = undefined;
    }
    runButton.disabled = false;
    status.textContent = message;
}

document.querySelector("#c-runner-form").addEventListener("submit", (event) => {
    event.preventDefault();
    if (activeWorker) return;

    output.textContent = "";
    status.textContent = "Running…";
    runButton.disabled = true;
    activeWorker = new Worker("c-programs/runner-worker.js", { type: "module" });
    activeWorker.onmessage = ({ data }) => {
        if (data.type === "output") {
            output.textContent += data.text;
            output.scrollTop = output.scrollHeight;
        } else {
            stopWorker(data.message);
        }
    };
    activeWorker.onerror = () => {
        stopWorker("The program stopped unexpectedly.");
    };
    activeWorker.postMessage({ program: picker.value, input: input.value });
    timeoutId = setTimeout(() => {
        if (activeWorker) {
            stopWorker("Stopped after 5 seconds to keep the page responsive.");
        }
    }, 5000);
});

document.querySelector("#c-runner-reset").addEventListener("click", () => {
    if (activeWorker) stopWorker("Run stopped.");
    input.value = "";
    output.textContent = "Program output will appear here.";
    status.textContent = "Ready.";
});
