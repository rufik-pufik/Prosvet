/**
 * Three.js Loader
 * Loads Three.js module and exposes it globally
 */

import * as THREE from "https://unpkg.com/three@0.184.0/build/three.module.js";

// Expose THREE globally so it can be accessed by other scripts
window.THREE = THREE;

console.log('[ThreeLoader] THREE.js loaded and exposed globally');
