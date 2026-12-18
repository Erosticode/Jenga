const soundButton = byId("sound-button");
const fullscreenButton = byId("fullscreen-button");
const pauseButton = byId("pause-button");
const replayButton = byId("replay-button");
const narration = new Audio();
const progress = byId("progress");
const firstButtons = { menu: "start-button", guide: "guide-start", game: "pause-button", end: "restart-button" };

let screenName = "menu";
let muted = false;
let paused = false;
let round = 0;
let remaining = 0;
let deadline = 0;
let interval;
let playback = 0;
let outcome;

durations.forEach(() => progress.appendChild(document.createElement("span")));

function icon(button, name) {
    button.querySelector("use").setAttribute("href", "#" + name);
}

function updateTools() {
    label(soundButton, muted ? copy.soundOn : copy.soundOff);
    icon(soundButton, muted ? "muted" : "sound");
    replayButton.disabled = muted;
    fullscreenButton.hidden = !document.fullscreenEnabled;
    label(fullscreenButton, document.fullscreenElement ? copy.exitFullscreen : copy.fullscreen);
    icon(fullscreenButton, document.fullscreenElement ? "shrink" : "expand");
}

function stopNarration() {
    playback++;
    narration.pause();
    narration.onerror = null;
    if (window.speechSynthesis) window.speechSynthesis.cancel();
}

function speak() {
    stopNarration();
    if (muted || screenName !== "game") return;

    // Reuse the audio element unlocked by Start on mobile browsers.
    const request = playback;
    function fallback() {
        if (request !== playback || !window.speechSynthesis || !window.SpeechSynthesisUtterance) return;
        playback++;
        const speech = new SpeechSynthesisUtterance(copy.rules[round]);
        speech.lang = lang === "fr" ? "fr-FR" : "en-US";
        window.speechSynthesis.speak(speech);
    }

    narration.onerror = fallback;
    narration.src = lang + "/" + (round + 1) + ".mp3";
    const started = narration.play();
    if (started) started.catch(fallback);
}

function show(name) {
    // Share one history entry across the guide, rounds and results.
    if (screenName === "menu" && name !== "menu" && !history.state?.entry) {
        try { history.pushState({ entry: name }, ""); } catch { /* History may be unavailable locally. */ }
    }
    screenName = name;
    document.body.classList.toggle("playing", name !== "menu");
    document.querySelectorAll(".screen").forEach(section => {
        section.hidden = section.id !== name;
    });
    byId("home-button").hidden = name === "menu";
    byId(firstButtons[name]).focus({ preventScroll: true });
    window.scrollTo(0, 0);
}

function goHome() {
    if (history.state?.entry) {
        history.back();
        return;
    }
    clearInterval(interval);
    stopNarration();
    show("menu");
}

function finish(reason) {
    clearInterval(interval);
    stopNarration();
    outcome = reason;
    byId("outcome").textContent = copy[outcome];
    show("end");
}

function updateClock() {
    const seconds = Math.ceil(remaining / 1000);
    const time = Math.floor(seconds / 60) + ":" + String(seconds % 60).padStart(2, "0");
    if (byId("time").textContent !== time) byId("time").textContent = time;
    byId("remaining").style.transform = "scaleX(" + remaining / (durations[round] * 1000) + ")";
}

function updateRule() {
    byId("round").textContent = (paused ? copy.paused + " · " : "") + translate("rule", round + 1);
    byId("rule").textContent = copy.rules[round];
    byId("rule").classList.toggle("long", copy.rules[round].length > 58);
    pauseButton.querySelector("span").textContent = paused ? copy.resume : copy.pause;
    icon(pauseButton, paused ? "play" : "pause");
    Array.from(progress.children).forEach((item, index) => {
        item.className = index === round ? "current" : index < round ? "done" : "";
    });
}

function startRound() {
    remaining = durations[round] * 1000;
    deadline = performance.now() + remaining;
    updateRule();
    updateClock();
    speak();
}

function tick() {
    remaining = deadline - performance.now();
    if (remaining > 0) {
        updateClock();
        return;
    }
    round++;
    if (round === durations.length) finish("finished");
    else startRound();
}

function startGame() {
    round = 0;
    paused = false;
    show("game");
    startRound();
    interval = setInterval(tick, 100);
}

function togglePause() {
    paused = !paused;
    if (paused) {
        clearInterval(interval);
        remaining = Math.max(0, deadline - performance.now());
        stopNarration();
    } else {
        deadline = performance.now() + remaining;
        interval = setInterval(tick, 100);
    }
    updateRule();
}

function syncLanguageUrl() {
    const url = new URL(location.href);
    if ((url.searchParams.get("lang") || "en") === lang) return;
    url.searchParams.set("lang", lang);
    // Some browsers restrict changing the URL of a local file.
    try { history.replaceState(history.state, "", url); } catch { /* Still switch in place. */ }
}

window.addEventListener("popstate", event => {
    syncLanguageUrl();
    if (event.state?.entry) show("guide");
    else goHome();
});

byId("language").onclick = event => {
    if (!event.target.lang || lang === event.target.lang) return;
    lang = event.target.lang;
    syncLanguageUrl();
    localize();
    updateTools();
    if (screenName === "game") {
        updateRule();
        if (paused) stopNarration();
        else speak();
    }
    if (screenName === "end") byId("outcome").textContent = copy[outcome];
};

soundButton.onclick = () => {
    muted = !muted;
    updateTools();
    if (muted) stopNarration();
    else if (!paused) speak();
};

fullscreenButton.onclick = async () => {
    try {
        if (document.fullscreenElement) await document.exitFullscreen();
        else await document.documentElement.requestFullscreen();
    } catch {
        // An embedded browser may block fullscreen even when the API is present.
        fullscreenButton.hidden = true;
    }
};
document.addEventListener("fullscreenchange", updateTools);

byId("start-button").onclick = byId("how-button").onclick = byId("restart-button").onclick = () => show("guide");
byId("guide-start").onclick = startGame;
byId("home-button").onclick = byId("menu-button").onclick = goHome;
pauseButton.onclick = togglePause;
replayButton.onclick = speak;
byId("finish-button").onclick = () => finish("over");
document.addEventListener("visibilitychange", () => {
    if (document.hidden && screenName === "game" && !paused) togglePause();
});

// TV remotes typically send arrow keys and Enter. Prefer controls on the same row or column.
function moveFocus(key) {
    const current = document.activeElement;
    if (current === document.body) {
        byId(firstButtons[screenName]).focus();
        return;
    }
    const from = current.getBoundingClientRect();
    let closest;
    let distance = Infinity;
    document.querySelectorAll("button:enabled, a").forEach(node => {
        const rect = node.getBoundingClientRect();
        if (!rect.width || node === current) return;
        const x = rect.left + rect.width / 2 - (from.left + from.width / 2);
        const y = rect.top + rect.height / 2 - (from.top + from.height / 2);
        const forward = { ArrowLeft: -x, ArrowRight: x, ArrowUp: -y, ArrowDown: y }[key];
        const sideways = key === "ArrowUp" || key === "ArrowDown" ? x : y;
        const score = forward + 2 * Math.abs(sideways);
        if (forward > 1 && score < distance) {
            closest = node;
            distance = score;
        }
    });
    if (closest) closest.focus();
}

document.addEventListener("keydown", event => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const back = ["BrowserBack", "GoBack", "Back", "Backspace"].includes(event.key) ||
        (event.key === "Escape" && !document.fullscreenElement);
    if (event.key.startsWith("Arrow")) {
        event.preventDefault();
        moveFocus(event.key);
    } else if (back && screenName !== "menu") {
        event.preventDefault();
        if (!event.repeat) goHome();
    } else if (event.key === "Enter" && (event.repeat || document.activeElement === document.body)) {
        // Avoid also activating the newly focused Pause button with the same key.
        event.preventDefault();
        if (!event.repeat) byId(firstButtons[screenName]).click();
    }
});

localize();
updateTools();
// Reloading resets the game to the menu, so return to its history entry too.
if (history.state?.entry) history.back();
