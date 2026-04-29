import "./three-loader.js";
import { mountPlanetScene } from "./planet-scene.js";
import { enhanceTransitionLinks, runPageEnterTransition } from "./transition.js";

runPageEnterTransition();
enhanceTransitionLinks();

mountPlanetScene({
  canvas: document.getElementById("apparatus-planet-canvas"),
  stage: document.getElementById("apparatus-planet-stage"),
  fallback: document.getElementById("apparatus-planet-fallback"),
  config: {
    bodyType: "earth",
    cameraFov: 30,
    cameraPosition: [0, 0.1, 16.2],
    earthRadius: 2.68,
    rootPosition: [0.14, 0.18, 0],
    rootRotation: [-0.24, -0.3, -0.08],
    autoRotateSpeed: 0.12,
    rotationClamp: [-0.66, 0.16],
    normalScale: 0.64,
    cloudOpacity: 0.26,
    floatAmplitude: 0.018,
    markerAnchors: [],
    enableAtmosphere: false
  }
});

mountPlanetScene({
  canvas: document.getElementById("apparatus-moon-canvas"),
  stage: document.getElementById("apparatus-moon-stage"),
  config: {
    bodyType: "moon",
    cameraFov: 23,
    cameraPosition: [0, 0, 6.2],
    earthRadius: 1.12,
    rootPosition: [0, 0.02, 0],
    rootRotation: [-0.12, -0.72, 0],
    autoRotateSpeed: 0.1,
    rotationClamp: [-0.42, 0.3],
    floatAmplitude: 0,
    enableClouds: false,
    enableAtmosphere: false,
    lightingPreset: "moon",
    markerAnchors: []
  }
});
