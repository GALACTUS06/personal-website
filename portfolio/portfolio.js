// Scheduled starts in seconds, from the two scene plans. Tiles are zero-based
// positions in the supplied 3 × 3 recordings, read left to right, top to bottom.
const plans = {
  "boulevard-lunch-rush": [
    { tile: 4, name: "Coworkers at the café", actions: [["Rock-paper-scissors", 0], ["Thumbs-up", 7], ["Chat", 13.2]] },
    { tile: 3, name: "Friends outside the office", actions: [["Pose for a photo", 0], ["Chat", 10.625]] },
    { tile: 5, name: "Colleagues on the sidewalk", actions: [["Shake hands", 0], ["Chat", 77 / 24]] },
    { tile: 6, name: "Friends by the fountain", actions: [["Mirror gestures", 0], ["Chat", 9]] }
  ],
  "after-the-matinee": [
    { tile: 4, name: "Friends after the show", actions: [["High-five", 0], ["Thumbs-up", 91 / 24], ["Chat", 235 / 24]] },
    { tile: 3, name: "Family in the forecourt", actions: [["Hug", 0], ["Chat", 215 / 24]] },
    { tile: 5, name: "Friends on the promenade", actions: [["Wave", 0], ["Chat", 6]] }
  ]
};

function setupTour(tour) {
  const find = selector => tour.querySelector(selector);
  const video = find("video");
  // Without JS or MP4 support, the scene names remain ordinary video links.
  if (!video.canPlayType("video/mp4")) return;

  const player = find(".tour__player");
  const play = find(".tour__play");
  const overlay = find(".tour__overlay");
  const expand = find(".tour__expand");
  const slider = find(".tour__seek");
  const clock = find(".tour__clock");
  const error = find(".tour__error");
  const tracks = find(".tour__tracks");
  const views = Array.from(tour.querySelectorAll("[data-view]"));
  const scenes = Array.from(tour.querySelectorAll(".tour__scenes a"));
  const labels = {
    "0": "Street view from the first pedestrian-height camera.",
    "2": "Each color marks one visible person in the street view. The training labels store numeric IDs.",
    "8": "Each line follows a person. Path colors indicate groups and numbers identify individuals.",
    grid: "Seven synchronized cameras, a person-ID preview and an overhead path overlay."
  };
  let group, poster, currentScene;
  let pendingSeek = null;
  let rows = [];

  // One video clock drives the enlarged view, the filmstrip and all action labels.
  function tileFor(view) {
    return view === "group" ? group.tile : view === "grid" ? null : Number(view);
  }

  function drawStrip() {
    const source = video.readyState >= 2 ? video : poster;
    if (!source || (source === poster && !poster.naturalWidth)) return;
    for (const button of views) {
      const canvas = button.querySelector("canvas");
      const ctx = canvas.getContext("2d");
      const tile = tileFor(button.dataset.view);
      if (tile === null) ctx.drawImage(source, 0, 0, canvas.width, canvas.height);
      else ctx.drawImage(source, (tile % 3) * 640, Math.floor(tile / 3) * 360,
        640, 360, 0, 0, canvas.width, canvas.height);
    }
  }

  function showView(view) {
    const tile = tileFor(view);
    video.style.width = tile === null ? "100%" : "300%";
    video.style.left = tile === null ? "0" : -(tile % 3) * 100 + "%";
    video.style.top = tile === null ? "0" : -Math.floor(tile / 3) * 100 + "%";
    for (const button of views) button.setAttribute("aria-pressed", button.dataset.view === view);
    for (const row of rows) row.title.setAttribute("aria-pressed", row.plan === group && view === "group");
    const caption = view === "group" ? group.name + " · " + group.actions.map(a => a[0]).join(" → ") : labels[view];
    find(".tour__caption").textContent = caption;
    video.setAttribute("aria-label", currentScene.textContent + ". " + caption);
    drawStrip();
  }

  function syncTime() {
    const now = pendingSeek ?? video.currentTime;
    slider.value = now;
    clock.textContent = now.toFixed(1) + " / 20 s";
    for (const {plan, buttons} of rows) {
      const active = plan.actions.findLastIndex(([, start]) => now >= start);
      buttons.forEach((button, index) => {
        if (index === active) button.setAttribute("aria-current", "time");
        else button.removeAttribute("aria-current");
      });
    }
    drawStrip();
  }

  function syncPlayback() {
    const label = video.paused ? "Play scene" : "Pause scene";
    play.setAttribute("aria-label", label);
    overlay.setAttribute("aria-label", label);
    player.classList.toggle("is-playing", !video.paused);
    overlay.querySelector("span").hidden = !video.paused || (video.currentTime > 0 && !video.ended);
    overlay.querySelector("span").textContent = video.ended ? "Replay scene" : "Play scene";
  }

  function loadRecording() {
    if (!video.hasAttribute("src")) {
      video.preload = "auto";
      video.src = currentScene.href;
    }
  }

  function seekTo(time) {
    loadRecording();
    if (video.readyState >= 1) video.currentTime = time;
    else pendingSeek = time;
    syncTime();
  }

  function revealPlayer() {
    const bounds = player.getBoundingClientRect();
    if (bounds.bottom < 100 || bounds.top > window.innerHeight) {
      player.scrollIntoView({ block: "center" });
    }
  }

  function start() {
    error.hidden = true;
    loadRecording();
    video.play().catch(reason => {
      if (reason.name !== "AbortError") error.hidden = false;
    });
  }

  function makeTrack(plan) {
    const row = document.createElement("div");
    row.className = "tour__track";
    const title = document.createElement("button");
    title.type = "button";
    title.className = "tour__group";
    title.textContent = plan.name;
    title.addEventListener("click", () => {
      group = plan;
      showView("group");
      revealPlayer();
    });
    const actions = document.createElement("div");
    actions.className = "tour__actions";
    const buttons = plan.actions.map(([action, time]) => {
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = action;
      const at = document.createElement("span");
      at.textContent = Number(time.toFixed(2)) + " s";
      button.append(at);
      button.setAttribute("aria-label", plan.name + ", " + action + " at " + at.textContent);
      button.addEventListener("click", () => {
        group = plan;
        showView("group");
        seekTo(time);
        start();
        revealPlayer();
      });
      actions.append(button);
      return button;
    });
    row.append(title, actions);
    tracks.append(row);
    return { plan, title, buttons };
  }

  function selectScene(link) {
    if (currentScene === link) return;
    currentScene = link;
    const src = link.getAttribute("href");
    const plan = plans[src.split("/").pop().replace(".mp4", "")];
    for (const scene of scenes) scene.setAttribute("aria-pressed", link === scene);
    video.pause();
    pendingSeek = null;
    if (video.hasAttribute("src")) {
      video.removeAttribute("src");
      video.load();
    }
    error.hidden = true;
    find(".tour__meta").textContent = link.dataset.people + " people · 20 s · 24 fps";
    find(".tour__file").href = src;
    error.querySelector("a").href = src;
    tracks.replaceChildren();
    rows = plan.map(makeTrack);
    group = plan[0];
    poster = new Image();
    poster.onload = drawStrip;
    poster.src = src.replace(".mp4", ".webp");
    video.poster = poster.src;
    showView("group");
    syncTime();
    syncPlayback();
  }

  for (const link of scenes) {
    link.setAttribute("role", "button");
    link.addEventListener("keydown", event => {
      if (event.key === " ") {
        event.preventDefault();
        link.click();
      }
    });
    link.addEventListener("click", event => {
      if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
      event.preventDefault();
      selectScene(link);
    });
  }
  for (const button of views) button.addEventListener("click", () => showView(button.dataset.view));
  for (const button of [overlay, play]) button.addEventListener("click", () => video.paused ? start() : video.pause());
  slider.addEventListener("input", () => seekTo(Number(slider.value)));
  video.addEventListener("loadedmetadata", () => {
    if (pendingSeek !== null) {
      video.currentTime = pendingSeek;
      pendingSeek = null;
    }
  });
  for (const event of ["timeupdate", "loadeddata", "seeked"]) video.addEventListener(event, syncTime);
  for (const event of ["play", "pause", "ended"]) video.addEventListener(event, syncPlayback);
  video.addEventListener("error", () => { error.hidden = false; });
  if (document.fullscreenEnabled && player.requestFullscreen) {
    expand.hidden = false;
    expand.addEventListener("click", () => {
      const request = document.fullscreenElement ? document.exitFullscreen() : player.requestFullscreen();
      request.catch(() => { expand.hidden = true; });
    });
    document.addEventListener("fullscreenchange", () => {
      expand.setAttribute("aria-label", document.fullscreenElement ? "Exit fullscreen" : "Enter fullscreen");
    });
  }
  selectScene(scenes[0]);
  find(".tour__explorer").hidden = false;
}

document.querySelectorAll(".tour").forEach(setupTour);
