import "./three-loader.js";
import { mountPlanetScene } from "./planet-scene.js";
import { mountSpacecraftVisual } from "./spacecraft-visual.js";
import { enhanceTransitionLinks, runPageEnterTransition } from "./transition.js";


mountPlanetScene({
  canvas: document.getElementById("mission-planet-canvas"),
  stage: document.getElementById("mission-planet-stage"),
  fallback: document.getElementById("mission-planet-fallback"),
  config: {
    bodyType: "earth",
    cameraFov: 36,
    cameraPosition: [0, 0.08, 14.8],
    earthRadius: 3.38,
    rootPosition: [2.04, 0.12, 0],
    rootRotation: [-0.32, -0.74, -0.08],
    autoRotateSpeed: 0.1,
    rotationClamp: [-0.8, 0.18],
    normalScale: 0.64,
    cloudOpacity: 0.26,
    floatAmplitude: 0.018,
    markerAnchors: [],
    enableAtmosphere: false
  }
});
