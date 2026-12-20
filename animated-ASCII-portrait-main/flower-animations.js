(() => {
  "use strict";

  const dialog = document.getElementById("flower-downloads");
  const list = document.getElementById("flower-download-list");
  const player = document.getElementById("flower-player");
  const video = document.getElementById("flower-player-video");
  const title = document.getElementById("flower-player-title");
  const description = document.getElementById("flower-player-description");
  const status = document.getElementById("flower-player-status");
  const backButton = document.getElementById("flower-player-back");
  const scenes = {
    opal_tulips: {
      title: "Opal Tulips",
      description: "Rendered from opal_tulips.py.",
      video: "ascii-gallery/video/opal_tulips.mp4",
    },
    moonlit_sakura: {
      title: "Moonlit Sakura",
      description: "Rendered from moonlit_sakura.py.",
      video: "ascii-gallery/video/moonlit_sakura.mp4",
    },
    glowing_lilies: {
      title: "Glowing Lilies",
      description: "Rendered from glowing_lilies.py.",
      video: "ascii-gallery/video/glowing_lilies.mp4",
    },
    tulip_bouquet: {
      title: "Tulip Bouquet",
      description: "Rendered from tulip_bouquet.py.",
      video: "ascii-gallery/video/tulip_bouquet.mp4",
    },
    love_heart: {
      title: "Love Heart",
      description: "Rendered from love_heart.py.",
      video: "ascii-gallery/video/love_heart.mp4",
    },
  };

  function showList() {
    video.pause();
    video.removeAttribute("src");
    video.load();
    player.hidden = true;
    delete player.dataset.scene;
    list.hidden = false;
    status.textContent = "";
  }

  function startPreview(sceneId) {
    const scene = scenes[sceneId];
    if (!scene) return;

    video.pause();
    list.hidden = true;
    player.hidden = false;
    player.dataset.scene = sceneId;
    title.textContent = scene.title;
    description.textContent = scene.description;
    status.textContent = "Loading animation...";
    video.muted = true;
    video.src = scene.video;

    const playback = video.play();
    if (playback) {
      playback.catch((error) => {
        if (error.name === "AbortError") {
          status.textContent = "Preview is ready. Press Play on the video if it did not start.";
          return;
        }
        status.textContent = "Could not start playback. Use the video controls to try again.";
        console.error(`Could not play ${scene.video}`, error);
      });
    }
    backButton.focus();
  }

  document.querySelectorAll(".flower-play-button").forEach((button) => {
    button.addEventListener("click", () => startPreview(button.dataset.flowerAnimation));
  });
  video.addEventListener("playing", () => {
    status.textContent = "Playing the animation rendered from the Python source.";
  });
  video.addEventListener("error", () => {
    const scene = scenes[player.dataset.scene];
    if (!scene) return;
    status.textContent = "Could not load this animation. You can still download its Python source.";
    console.error(`Could not load animation video: ${scene.video}`, video.error);
  });
  backButton.addEventListener("click", showList);
  dialog.addEventListener("close", showList);
})();
