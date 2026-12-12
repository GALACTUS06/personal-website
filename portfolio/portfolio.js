// Each group has a schedule in seconds and one fixed frame for comparison.
// Pixel totals come from the group's person IDs in the original frame index,
// in elevated camera / street camera 1 order. The web images are resized.
const plans = {
  "market-close-pass": {
    prefix: "market",
    summary: "The market has the fewest people of the three scenes, yet 35 of its 40 passersby come close to an interaction. That’s the highest share in these recordings.",
    groups: [
      {
        camera: 3, name: "Friends at the corner",
        actions: [["Rock-paper-scissors", 0], ["Thumbs-up", 8], ["High-five", 16.2]],
        key: "high-five", label: "High-five", frame: 450, pixels: [73736, 13],
        reading: "Two friends high-five. The street camera records 13 pixels of one friend and none of the other.",
        alt: ["Two friends in white and teal meet palms as shoppers pass them.",
          "Shoppers fill the street-level view, almost completely hiding the two friends."],
        planning: "In the market, two friends play rock-paper-scissors, give a thumbs-up and high-five. I schedule those actions for the pair, then route other groups past them. The friends keep the same group ID even when they disappear from view."
      },
      {
        camera: 1, name: "Friends by the shop window",
        actions: [["Pose for a photo", 0], ["Mirror gestures", 7.25], ["Thumbs-up", 13.5]],
        key: "photo", label: "Photo", frame: 132, pixels: [100433, 67356],
        reading: "The street camera sees the photographer at the right edge of the frame. Neither friend posing for the photo is visible.",
        alt: ["A friend holds up a phone to photograph two people beside the shop.",
          "The photographer appears at the right edge of the street view. The two friends posing are out of sight."],
        planning: "I give three friends different roles in the same encounter. Two hold a pose while the third raises a phone, takes the picture and looks at the screen. All three share a group ID."
      },
      {
        camera: 2, name: "Family at the bus stop",
        actions: [["Chat", 0], ["Hug", 6], ["Wave", 15]],
        key: "hug", label: "Hug", frame: 300, pixels: [80584, 0],
        reading: "Two relatives hug near the bus stop. The street camera records 30 other people and misses both relatives.",
        alt: ["Two people hug near the bus stop with pedestrians on either side.",
          "The street camera faces a crowd alongside the bus shelter. Neither relative is visible."],
        planning: "At the bus stop I schedule a conversation, a hug and a wave. The two relatives stay together while people walk past on both sides. Their timeline continues even when the street camera loses sight of them."
      },
      {
        camera: 4, name: "Colleagues at the bend",
        actions: [["Wave", 0], ["Shake hands", 5], ["Chat", 8.25], ["Bow", 14.75]],
        key: "bow", label: "Bow", frame: 414, pixels: [81610, 96],
        reading: "One colleague bows at the bend. The street camera picks up just 96 pixels from the pair, all from one person.",
        alt: ["A person in a yellow jacket bows toward a colleague in green.",
          "Pedestrians fill the sidewalk beside a bus shelter. The bow is hard to make out."],
        planning: "I plan the greeting and farewell as one sequence. At the bend, the colleagues wave, shake hands, talk and bow. A single group ID connects all four actions."
      }
    ]
  },
  "boulevard-lunch-rush": {
    prefix: "boulevard",
    summary: "The boulevard has the largest crowd, with 128 people. Of the 102 passing through, 15 come close to at least one of the four encounters.",
    groups: [
      {
        camera: 2, name: "Coworkers at the café",
        actions: [["Rock-paper-scissors", 0], ["Thumbs-up", 7], ["Chat", 13.2]],
        key: "game", label: "Game", frame: 96, pixels: [25900, 670],
        reading: "Two coworkers play rock-paper-scissors. One accounts for 639 of the pair’s 670 pixels in the street view.",
        alt: ["Two coworkers lean into a hand game on the tiled sidewalk by the café.",
          "Pedestrians walk past a bus shelter with the café and its outdoor tables in the distance."],
        planning: "I set up a game of rock-paper-scissors outside the café. After seven seconds the coworkers give a thumbs-up, then start talking. Their gestures change while their group ID stays the same."
      },
      {
        camera: 1, name: "Friends outside the office",
        actions: [["Pose for a photo", 0], ["Chat", 10.625]],
        key: "photo", label: "Photo", frame: 108, pixels: [19698, 0],
        reading: "Three friends are taking a photo outside the office. None of them appears in the street view from the café side.",
        alt: ["Two friends stand shoulder to shoulder as a third holds up a phone outside the office.",
          "The street camera looks along the café sidewalk. The three friends are out of view."],
        planning: "I place the photographer opposite two friends on the office sidewalk. After the photo, the group starts talking. The plan links all three people even while the street camera follows the opposite sidewalk."
      },
      {
        camera: 3, name: "Colleagues on the sidewalk",
        actions: [["Shake hands", 0], ["Chat", 77 / 24]],
        key: "greeting", label: "Greeting", frame: 42, pixels: [17893, 51],
        reading: "Two colleagues shake hands by the arches. The street camera records 51 pixels of one colleague and none of the other.",
        alt: ["Two colleagues greet each other on a tiled pavement beside a row of stone arches.",
          "The camera faces a palm-lined sidewalk. The handshake across the boulevard is out of sight."],
        planning: "I start this encounter with a handshake and let it turn into a conversation. The same two people remain a group after their hands separate."
      },
      {
        camera: 4, name: "Friends by the fountain",
        actions: [["Mirror gestures", 0], ["Chat", 9]],
        key: "mirror", label: "Mirror", frame: 114, pixels: [25676, 300],
        reading: "Two friends mirror each other’s gestures. The street camera sees only one of them, so the matching gesture is lost.",
        alt: ["Two friends face each other with their hands raised near a street vendor.",
          "Pedestrians pass the bus shelter. Only one member of the pair registers in this view."],
        planning: "For nine seconds I have two friends mirror each other near the fountain. They then switch to conversation. The shared timeline lets me compare their gestures even when one person drops out of view."
      }
    ]
  },
  "after-the-matinee": {
    prefix: "matinee",
    summary: "After the show, only 4 of the 83 passersby come close to an encounter. All four pass near the friends on the promenade.",
    groups: [
      {
        camera: 2, name: "Friends after the show",
        actions: [["High-five", 0], ["Thumbs-up", 91 / 24], ["Chat", 235 / 24]],
        key: "high-five", label: "High-five", frame: 60, pixels: [16758, 38],
        reading: "Two friends touch palms in the plaza. Both register in the street view, with just 23 pixels for one and 15 for the other.",
        alt: ["Two friends in green and blue high-five near the building at the back of the plaza.",
          "The street camera looks over a wide plaza. The two friends are tiny in the distance."],
        planning: "After the show I start the sequence with a high-five. The friends give a thumbs-up and settle into conversation. In the market, the same gesture comes at the end of a game."
      },
      {
        camera: 1, name: "Family in the forecourt",
        actions: [["Hug", 0], ["Chat", 215 / 24]],
        key: "hug", label: "Hug", frame: 156, pixels: [24446, 5137],
        reading: "Both relatives are visible in the street view as they hug. Their red and turquoise shirts overlap near the left side of the plaza.",
        alt: ["Two relatives in red and turquoise embrace in the open forecourt.",
          "The same pair is visible on the left of the plaza, beyond several pedestrians."],
        planning: "I place a family reunion in the open forecourt. The relatives hug for nearly nine seconds before they start talking. I can follow the pair as they move from close contact to a conversation."
      },
      {
        camera: 3, name: "Friends on the promenade",
        actions: [["Wave", 0], ["Chat", 6]],
        key: "wave", label: "Wave", frame: 108, pixels: [57735, 2348],
        reading: "A friend in yellow raises a hand. The street camera sees both friends from farther away, where the raised hand is harder to pick out.",
        alt: ["A person in a yellow jacket waves beside a friend in a patterned shirt.",
          "People cross the sunlit plaza with the pair farther down the promenade."],
        planning: "I give the friends on the promenade six seconds to wave before they start talking. Their encounter is the only one in this recording where passersby come within the distance and time thresholds."
      }
    ]
  }
};

function setupTour(tour) {
  const find = selector => tour.querySelector(selector);
  const video = find("video");
  // Without JS or MP4 support, the scene names remain ordinary video links.
  const supported = video.canPlayType("video/mp4");
  const study = setupFrameStudy(tour.closest("section"), supported ? openFrame : null);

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
  const gridLink = find('[data-recording="grid"]');
  const filmLink = find('[data-recording="film"]');
  const scenes = Array.from(tour.querySelectorAll(".tour__scenes a"));
  if (!supported) {
    study.selectScene(scenes[0]);
    return;
  }
  const labels = {
    film: "The film cuts between groups. Switch views to stay at this moment in the simulation.",
    "0": "Street view from the first pedestrian-height camera.",
    "2": "Each color marks one visible person in the street view. The training labels store numeric IDs.",
    "8": "Each line follows a person. Path colors indicate groups and numbers identify individuals.",
    grid: "Seven synchronized cameras, person IDs and paths. Choose a group to follow its actions."
  };
  let group, poster, currentScene, recording, currentView;
  let pendingSeek = null;
  let rows = [];

  // Grid tiles 0–2 show the street cameras and IDs, 3–6 the four elevated cameras.
  function tileFor(view) {
    if (view === "group") return group.camera + 2;
    if (view === "grid" || view === "film") return null;
    return Number(view);
  }

  function drawStrip() {
    const source = recording === gridLink && video.readyState >= 2 ? video : poster;
    for (const button of tiles) {
      const canvas = button.querySelector("canvas");
      const ctx = canvas.getContext("2d");
      if (source === poster && !poster.naturalWidth) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        continue;
      }
      const tile = tileFor(button.dataset.view);
      if (tile === null) ctx.drawImage(source, 0, 0, canvas.width, canvas.height);
      else ctx.drawImage(source, (tile % 3) * 640, Math.floor(tile / 3) * 360,
        640, 360, 0, 0, canvas.width, canvas.height);
    }
  }

  function showView(view, { time, autoplay = !video.paused } = {}) {
    currentView = view;
    if (view === "group") study.selectGroup(group);
    const next = view === "film" ? filmLink : gridLink;
    const at = time ?? pendingSeek ?? video.currentTime;
    const switching = recording !== next;
    if (!autoplay && !video.paused) video.pause();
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
    const playTitle = currentView === "grid" ? "Play full grid" : currentView === "film" ? "Play 20 s film" : "Play scene";
    const label = video.ended ? "Replay scene" : video.paused ? playTitle : "Pause scene";
    play.setAttribute("aria-label", label);
    overlay.setAttribute("aria-label", label);
    player.classList.toggle("is-playing", !video.paused);
    const action = overlay.querySelector("span");
    action.hidden = !video.paused || ((pendingSeek ?? video.currentTime) > 0 && !video.ended);
    action.textContent = label;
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
    const slug = sceneSlug(link);
    const plan = plans[slug].groups;
    for (const scene of scenes) scene.setAttribute("aria-pressed", link === scene);
    clearRecording();
    recording = null;
    find(".tour__meta").textContent = link.dataset.people + " people · 20 s · 24 fps";
    gridLink.href = link.href;
    filmLink.href = "media/" + slug + "-film.mp4";
    filmPreview.src = "media/" + slug + "-film.webp";
    tracks.replaceChildren();
    rows = plan.map(makeTrack);
    group = plan[0];
    poster = new Image();
    poster.onload = drawStrip;
    poster.src = "media/" + slug + ".webp";
    study.selectScene(link);
    showView("grid");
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

  function openFrame(plan) {
    group = plan;
    showView("group", { time: plan.frame / 24, autoplay: false });
    play.focus({ preventScroll: true });
    revealPlayer();
  }
}

function sceneSlug(link) {
  return link.pathname.split("/").pop().replace(".mp4", "");
}

function setupFrameStudy(section, openFrame) {
  const study = section.querySelector(".frame-study");
  const choices = study.querySelector(".frame-study__choices");
  const figures = study.querySelectorAll("figure");
  const reading = study.querySelector(".frame-study__reading");
  const open = study.querySelector(".frame-study__open");
  const planning = section.querySelector(".tour__planning");
  const summary = section.querySelector(".tour-density__summary");
  const bars = section.querySelectorAll(".tour-density li");
  let scene, title, selected;

  function timestamp(plan) {
    return (plan.frame / 24).toFixed(2) + " s";
  }

  // Keep the example still while the reader compares both views. Only an
  // explicit request to open it should move the video to the sample frame.
  function selectGroup(plan) {
    if (selected === plan) return;
    selected = plan;
    for (const button of choices.children) {
      button.setAttribute("aria-pressed", button.dataset.moment === plan.key);
    }
    for (const [index, figure] of figures.entries()) {
      const still = figure.querySelector("img");
      const src = "media/" + scene.prefix + "-" + plan.key + (index ? "-street" : "") + ".webp";
      if (still.getAttribute("src") !== src) {
        // Don't leave the previous frame visible under the new pixel count.
        const next = still.cloneNode(false);
        next.alt = plan.alt[index];
        next.src = src;
        still.replaceWith(next);
      }
      figure.querySelector("strong").textContent = plan.pixels[index].toLocaleString("en-US") + " pixels";
    }
    figures[0].querySelector("span").textContent = "Elevated camera " + plan.camera;
    const label = document.createElement("strong");
    label.textContent = title + " · Frame " + plan.frame + " · " + timestamp(plan);
    reading.replaceChildren(label, " " + plan.reading);
    planning.textContent = plan.planning;
  }

  function selectScene(link) {
    const slug = sceneSlug(link);
    scene = plans[slug];
    title = link.textContent;
    choices.setAttribute("aria-label", "Choose a moment in " + title);
    choices.replaceChildren();
    for (const plan of [...scene.groups].sort((a, b) => a.frame - b.frame)) {
      const button = document.createElement("button");
      button.type = "button";
      button.dataset.moment = plan.key;
      const time = document.createElement("span");
      time.textContent = timestamp(plan);
      button.append(plan.label + " ", time);
      button.addEventListener("click", () => selectGroup(plan));
      choices.append(button);
    }
    summary.textContent = scene.summary;
    for (const bar of bars) {
      if (bar.dataset.scene === slug) bar.setAttribute("aria-current", "true");
      else bar.removeAttribute("aria-current");
    }
    selectGroup(scene.groups[0]);
    choices.hidden = false;
  }

  if (openFrame) {
    open.addEventListener("click", () => openFrame(selected));
    open.hidden = false;
  }
  return { selectScene, selectGroup };
}

document.querySelectorAll(".tour").forEach(setupTour);
