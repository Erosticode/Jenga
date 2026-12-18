const durations = [15, 15, 30, 30, 30, 30, 180];
const totalSeconds = durations.reduce((sum, duration) => sum + duration, 0);
const byId = id => document.getElementById(id);
let lang = new URLSearchParams(location.search).get("lang") === "fr" ? "fr" : "en";
let copy;

function translate(key, number) {
    return copy[key]
        .replace("{total}", durations.length)
        .replace("{number}", number)
        .replace("{minutes}", Math.floor(totalSeconds / 60))
        .replace("{seconds}", totalSeconds % 60);
}

function label(button, text) {
    button.setAttribute("aria-label", text);
    button.title = text;
}

function localize() {
    document.documentElement.lang = lang;
    copy = lang === "fr" ? french : english;
    document.querySelectorAll("[data-copy]").forEach(node => {
        node.textContent = translate(node.dataset.copy);
    });
    document.querySelectorAll("#language button").forEach(button => {
        button.setAttribute("aria-pressed", button.lang === lang);
    });
    label(byId("home-button"), copy.home);
    const steps = byId("steps");
    steps.textContent = "";
    copy.steps.forEach(text => {
        const item = document.createElement("li");
        item.textContent = text;
        steps.appendChild(item);
    });
}
