// Scheduled starts in seconds, from the scene plans. Tiles are zero-based
// positions in the supplied 3 × 3 recordings, read left to right, top to bottom.
const plans = {
  "market-close-pass": [
    { tile: 5, name: "Friends at the corner", actions: [["Rock-paper-scissors", 0], ["Thumbs-up", 8], ["High-five", 16.2]] },
    { tile: 3, name: "Friends by the shop window", actions: [["Pose for a photo", 0], ["Mirror gestures", 7.25], ["Thumbs-up", 13.5]] },
    { tile: 4, name: "Family at the bus stop", actions: [["Chat", 0], ["Hug", 6], ["Wave", 15]] },
    { tile: 6, name: "Colleagues at the bend", actions: [["Wave", 0], ["Shake hands", 5], ["Chat", 8.25], ["Bow", 14.75]] }
  ],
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
  const tiles = views.filter(button => button.dataset.view !== "film");
  const filmPreview = find('[data-view="film"] img');
  const [filmLink, gridLink] = tour.querySelectorAll(".tour__file");
  const scenes = Array.from(tour.querySelectorAll(".tour__scenes a"));
  const labels = {
    film: "The film cuts between groups. Switch views to stay at this moment in the simulation.",
    "0": "Street view from the first pedestrian-height camera.",
    "2": "Each color marks one visible person in the street view. The training labels store numeric IDs.",
    "8": "Each line follows a person. Path colors indicate groups and numbers identify individuals.",
    grid: "Seven synchronized cameras, a person-ID preview and an overhead path overlay."
  };
  let group, poster, currentScene, recording;
  let pendingSeek = null;
  let rows = [];

  // The edit and the grid both cover the same 480 simulation frames.
  function tileFor(view) {
    if (view === "group") return group.tile;
    if (view === "grid" || view === "film") return null;
    return Number(view);
  }

  function drawStrip() {
    const source = recording === gridLink && video.readyState >= 2 ? video : poster;
    if (!source || (source === poster && !poster.naturalWidth)) return;
    for (const button of tiles) {
      const canvas = button.querySelector("canvas");
      const ctx = canvas.getContext("2d");
      const tile = tileFor(button.dataset.view);
      if (tile === null) ctx.drawImage(source, 0, 0, canvas.width, canvas.height);
      else ctx.drawImage(source, (tile % 3) * 640, Math.floor(tile / 3) * 360,
        640, 360, 0, 0, canvas.width, canvas.height);
    }
  }

  function showView(view, { time, autoplay = !video.paused } = {}) {
    const next = view === "film" ? filmLink : gridLink;
    const at = time ?? pendingSeek ?? video.currentTime;
    const switching = recording !== next;
    if (!autoplay) video.pause();
    if (switching) {
      recording = next;
      error.hidden = true;
      error.querySelector("a").href = recording.href;
      clearRecording();
      video.poster = view === "film" ? filmPreview.src : poster.src;
    }
    const tile = tileFor(view);
    video.style.width = tile === null ? "100%" : "300%";
    video.style.left = tile === null ? "0" : -(tile % 3) * 100 + "%";
    video.style.top = tile === null ? "0" : -Math.floor(tile / 3) * 100 + "%";
    for (const button of views) button.setAttribute("aria-pressed", button.dataset.view === view);
    for (const row of rows) row.title.setAttribute("aria-pressed", row.plan === group && view === "group");
    const caption = view === "group" ? group.name + " · " + group.actions.map(a => a[0]).join(" → ") : labels[view];
    find(".tour__caption").textContent = caption;
    video.setAttribute("aria-label", currentScene.textContent + ". " + caption);
    if (time !== undefined || (switching && at > 0)) seekTo(at);
    if (autoplay && (switching || time !== undefined)) start();
    syncPlayback();
    drawStrip();
  }

  function syncTime() {
    const now = pendingSeek ?? video.currentTime;
    slider.value = now;
    clock.textContent = now.toFixed(2) + " / 20 s";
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
    const action = overlay.querySelector("span");
    action.hidden = !video.paused || ((pendingSeek ?? video.currentTime) > 0 && !video.ended);
    action.textContent = video.ended ? "Replay scene" : recording === filmLink ? "Play 20 s film" : "Play scene";
  }

  function clearRecording() {
    pendingSeek = null;
    if (!video.hasAttribute("src")) return;
    video.pause();
    video.removeAttribute("src");
    video.load();
  }

  function loadRecording() {
    if (!video.hasAttribute("src")) {
      video.preload = "auto";
      video.src = recording.href;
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
    if (bounds.top < 68 || bounds.bottom > window.innerHeight) {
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
        showView("group", { time, autoplay: true });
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
    const slug = link.pathname.split("/").pop().replace("-film.mp4", "");
    const plan = plans[slug];
    for (const scene of scenes) scene.setAttribute("aria-pressed", link === scene);
    clearRecording();
    recording = null;
    find(".tour__meta").textContent = link.dataset.people + " people · 20 s · 24 fps";
    filmLink.href = link.href;
    gridLink.href = "media/" + slug + ".mp4";
    filmPreview.src = "media/" + slug + "-film.webp";
    tracks.replaceChildren();
    rows = plan.map(makeTrack);
    group = plan[0];
    poster = new Image();
    poster.onload = drawStrip;
    poster.src = "media/" + slug + ".webp";
    showView("film");
    syncTime();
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
  video.addEventListener("seeked", syncPlayback);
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

  return function openFrame(scene, camera, frame) {
    selectScene(scenes.find(link => link.pathname.endsWith("/" + scene + "-film.mp4")));
    group = plans[scene].find(plan => plan.tile === camera + 2);
    showView("group", { time: frame / 24, autoplay: false });
    play.focus({ preventScroll: true });
    revealPlayer();
  };
}

// Counts come from the original camera frame index, grouped by person ID.
// The resized stills below are only for display.
const marketMoments = {
  "high-five": {
    frame: 450, camera: 3, elevated: [35790, 37946], street: [0, 13],
    description: "At 18.75 seconds, two friends high-five. The street camera records 13 pixels of one friend and none of the other.",
    alt: ["Two friends in white and teal meet palms as shoppers pass them.",
      "Shoppers fill the street-level view, almost completely hiding the two friends."]
  },
  photo: {
    frame: 132, camera: 1, elevated: [21365, 52720, 26348], street: [0, 0, 67356],
    description: "At 5.50 seconds, a friend takes a photo of two people. The street camera sees the photographer at the right edge, but neither of the people posing.",
    alt: ["A friend holds up a phone to photograph two people beside the shop.",
      "The photographer appears at the right edge of the street view. The two friends posing are out of sight."]
  },
  hug: {
    frame: 300, camera: 2, elevated: [32371, 48213], street: [0, 0],
    description: "At 12.50 seconds, two relatives hug near the bus stop. The street camera records 30 other people and misses both relatives.",
    alt: ["Two people hug near the bus stop with pedestrians on either side.",
      "The pedestrian camera faces a crowd alongside the bus shelter. Neither relative is visible."]
  }
};

function setupFrameStudy(study, openFrame) {
  const choices = study.querySelector(".frame-study__choices");
  const figures = study.querySelectorAll("figure");
  const reading = study.querySelector(".frame-study__reading");
  const buttons = choices.querySelectorAll("button");
  const open = study.querySelector(".frame-study__open");
  function selectMoment(key) {
    const moment = marketMoments[key];
    for (const button of buttons) button.setAttribute("aria-pressed", button.dataset.moment === key);
    for (const [index, figure] of figures.entries()) {
      const still = figure.querySelector("img");
      const counts = index === 0 ? moment.elevated : moment.street;
      const total = counts.reduce((sum, count) => sum + count, 0);
      still.src = "media/market-" + key + (index ? "-street" : "") + ".webp";
      still.alt = moment.alt[index];
      figure.querySelector("strong").textContent = total.toLocaleString("en-US") + " pixels";
    }
    figures[0].querySelector("span").textContent = "Elevated camera " + moment.camera;
    const label = document.createElement("strong");
    label.textContent = "Market Close Pass · Frame " + moment.frame;
    reading.replaceChildren(label, " " + moment.description);
  }
  for (const button of buttons) {
    button.addEventListener("click", () => selectMoment(button.dataset.moment));
  }
  if (openFrame) {
    open.addEventListener("click", () => {
      const key = choices.querySelector('[aria-pressed="true"]').dataset.moment;
      const { camera, frame } = marketMoments[key];
      openFrame("market-close-pass", camera, frame);
    });
    open.hidden = false;
  }
  choices.hidden = false;
}

for (const tour of document.querySelectorAll(".tour")) {
  const openFrame = setupTour(tour);
  const study = tour.closest("section").querySelector(".frame-study");
  if (study) setupFrameStudy(study, openFrame);
}
