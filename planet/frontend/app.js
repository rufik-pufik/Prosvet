import "./three-loader.js";
import { mountPlanetScene } from "./planet-scene.js";
import { enhanceTransitionLinks, runPageEnterTransition } from "./transition.js";

runPageEnterTransition();
enhanceTransitionLinks();

mountPlanetScene({
  canvas: document.getElementById("home-moon-canvas"),
  stage: document.getElementById("home-moon-stage"),
  config: {
    bodyType: "moon",
    cameraFov: 23,
    cameraPosition: [0, 0, 6.2],
    earthRadius: 1.08,
    rootPosition: [0, 0.02, 0],
    rootRotation: [-0.12, -0.76, 0.02],
    autoRotateSpeed: 0.08,
    rotationClamp: [-0.44, 0.3],
    floatAmplitude: 0,
    enableClouds: false,
    enableAtmosphere: false,
    lightingPreset: "moon",
    markerAnchors: []
  }
});

mountPlanetScene({
  canvas: document.getElementById("home-planet-canvas"),
  stage: document.getElementById("home-planet-stage"),
  fallback: document.getElementById("home-planet-fallback"),
  config: {
    cameraFov: 28,
    cameraPosition: [0, 0.12, 13.2],
    earthRadius: 4.42,
    rootPosition: [-1.78, -2.08, 0],
    rootRotation: [-0.58, -0.48, -0.12],
    autoRotateSpeed: 0.16,
    rotationClamp: [-0.92, 0.16],
    normalScale: 0.7,
    cloudOpacity: 0.34,
    floatAmplitude: 0.024,
    markerAnchors: [],
    enableAtmosphere: false
  }
});
