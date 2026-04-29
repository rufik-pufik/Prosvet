let threePromise;
let texturePromise;
let moonTexturePromise;

const TEXTURE_URLS = {
  day: "https://threejs.org/examples/textures/planets/earth_atmos_2048.jpg",
  normal: "https://threejs.org/examples/textures/planets/earth_normal_2048.jpg",
  specular: "https://threejs.org/examples/textures/planets/earth_specular_2048.jpg",
  lights: "https://threejs.org/examples/textures/planets/earth_lights_2048.png",
  clouds: "https://threejs.org/examples/textures/planets/earth_clouds_1024.png",
  moon: "https://threejs.org/examples/textures/planets/moon_1024.jpg"
};

function makeCanvasTexture(THREE, width, height, draw) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;

  const context = canvas.getContext("2d");
  draw(context, width, height);

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.needsUpdate = true;
  return texture;
}

function createEarthTextures(THREE) {
  const size = 1024;

  const day = makeCanvasTexture(THREE, size, size, (ctx, w, h) => {
    const ocean = ctx.createLinearGradient(0, 0, w, h);
    ocean.addColorStop(0, "#0b2a5d");
    ocean.addColorStop(0.55, "#164f92");
    ocean.addColorStop(1, "#091e44");
    ctx.fillStyle = ocean;
    ctx.fillRect(0, 0, w, h);

    for (let i = 0; i < 26; i += 1) {
      const x = Math.random() * w;
      const y = Math.random() * h;
      const rx = 50 + Math.random() * 140;
      const ry = 28 + Math.random() * 85;
      const angle = Math.random() * Math.PI;

      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(angle);
      const land = ctx.createRadialGradient(0, 0, 12, 0, 0, Math.max(rx, ry));
      land.addColorStop(0, "rgba(157, 210, 121, 0.95)");
      land.addColorStop(1, "rgba(66, 140, 73, 0)");
      ctx.fillStyle = land;
      ctx.beginPath();
      ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  });

  const normal = makeCanvasTexture(THREE, 512, 512, (ctx, w, h) => {
    ctx.fillStyle = "#7f7fff";
    ctx.fillRect(0, 0, w, h);
  });

  const specular = makeCanvasTexture(THREE, size, size, (ctx, w, h) => {
    ctx.fillStyle = "#293540";
    ctx.fillRect(0, 0, w, h);
    ctx.globalAlpha = 0.65;
    ctx.fillStyle = "#a8c7e4";
    for (let i = 0; i < 14; i += 1) {
      ctx.beginPath();
      ctx.arc(Math.random() * w, Math.random() * h, 36 + Math.random() * 72, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  });

  const lights = makeCanvasTexture(THREE, size, size, (ctx, w, h) => {
    ctx.fillStyle = "#000000";
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 180; i += 1) {
      const radius = 0.8 + Math.random() * 2.6;
      const glow = ctx.createRadialGradient(0, 0, 0, 0, 0, radius * 5);
      glow.addColorStop(0, "rgba(255, 206, 102, 0.9)");
      glow.addColorStop(1, "rgba(255, 206, 102, 0)");
      ctx.save();
      ctx.translate(Math.random() * w, Math.random() * h);
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(0, 0, radius * 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  });

  const clouds = makeCanvasTexture(THREE, size, size, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    for (let i = 0; i < 80; i += 1) {
      const x = Math.random() * w;
      const y = Math.random() * h;
      const rx = 24 + Math.random() * 95;
      const ry = 12 + Math.random() * 56;
      const cloud = ctx.createRadialGradient(0, 0, 6, 0, 0, Math.max(rx, ry));
      cloud.addColorStop(0, "rgba(255, 255, 255, 0.42)");
      cloud.addColorStop(1, "rgba(255, 255, 255, 0)");
      ctx.save();
      ctx.translate(x, y);
      ctx.fillStyle = cloud;
      ctx.beginPath();
      ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  });

  day.colorSpace = THREE.SRGBColorSpace;
  lights.colorSpace = THREE.SRGBColorSpace;
  clouds.colorSpace = THREE.SRGBColorSpace;

  return { day, normal, specular, lights, clouds };
}

function createMoonTexture(THREE) {
  const moon = makeCanvasTexture(THREE, 1024, 1024, (ctx, w, h) => {
    const base = ctx.createRadialGradient(w * 0.32, h * 0.34, w * 0.08, w * 0.5, h * 0.5, w * 0.7);
    base.addColorStop(0, "#b9c0cd");
    base.addColorStop(0.5, "#8f97a7");
    base.addColorStop(1, "#646c79");
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, w, h);

    for (let i = 0; i < 160; i += 1) {
      const x = Math.random() * w;
      const y = Math.random() * h;
      const r = 2 + Math.random() * 24;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(50, 56, 66, ${0.05 + Math.random() * 0.22})`;
      ctx.fill();
    }
  });

  moon.colorSpace = THREE.SRGBColorSpace;
  return moon;
}

function loadThree() {
  if (!threePromise) {
    console.log("[Planet] Loading Three.js...");
    
    // Wait for THREE to be available globally
    // It should be loaded by three-loader.js
    threePromise = new Promise((resolve, reject) => {
      if (typeof window.THREE !== 'undefined') {
        console.log("[Planet] ✓ Three.js found globally");
        resolve(window.THREE);
      } else {
        // Wait for it to load via three-loader.js
        const checkThree = setInterval(() => {
          if (typeof window.THREE !== 'undefined') {
            clearInterval(checkThree);
            console.log("[Planet] ✓ Three.js loaded");
            resolve(window.THREE);
          }
        }, 50);
        
        // Timeout after 10 seconds
        setTimeout(() => {
          clearInterval(checkThree);
          console.error("[Planet] ✗ Three.js failed to load");
          reject(new Error("Three.js failed to load"));
        }, 10000);
      }
    });
  }

  return threePromise;
}

async function loadTextures(THREE) {
  if (!texturePromise) {
    const loader = new THREE.TextureLoader();
    texturePromise = Promise.all(
      Object.entries(TEXTURE_URLS)
        .filter(([key]) => key !== "moon")
        .map(([key, url]) =>
          new Promise((resolve, reject) => {
            loader.load(
              url,
              (texture) => resolve([key, texture]),
              undefined,
              reject
            );
          })
        )
    )
      .then((entries) => {
        const textures = Object.fromEntries(entries);
        textures.day.colorSpace = THREE.SRGBColorSpace;
        textures.lights.colorSpace = THREE.SRGBColorSpace;
        textures.clouds.colorSpace = THREE.SRGBColorSpace;
        return textures;
      })
      .catch(() => createEarthTextures(THREE));
  }

  return texturePromise;
}

async function loadMoonTexture(THREE) {
  if (!moonTexturePromise) {
    const loader = new THREE.TextureLoader();
    moonTexturePromise = new Promise((resolve, reject) => {
      loader.load(
        TEXTURE_URLS.moon,
        (texture) => {
          texture.colorSpace = THREE.SRGBColorSpace;
          resolve(texture);
        },
        undefined,
        reject
      );
    }).catch(() => createMoonTexture(THREE));
  }

  return moonTexturePromise;
}

export async function mountPlanetScene({ canvas, stage, fallback, config }) {
  if (!canvas || !stage) {
    return;
  }

  console.log("[Planet] Starting planet scene mount...");

  try {
    console.log("[Planet] Loading Three.js from:", "./vendor/three.module.js");
    const THREE = await loadThree();
    console.log("[Planet] ✓ Three.js loaded");

    const bodyType = config.bodyType ?? "earth";
    console.log(`[Planet] Rendering ${bodyType}...`);

    let textures = null;
    let moonTexture = null;

    try {
      if (bodyType === "moon") {
        moonTexture = await loadMoonTexture(THREE);
      } else {
        textures = await loadTextures(THREE);
      }
    } catch (textureError) {
      console.error("[Planet] Texture loading failed, using fallback colors:", textureError);
      if (fallback) {
        fallback.style.display = "block";
      }
      return;
    }

    const renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true,
      powerPreference: "high-performance"
    });

    renderer.setClearColor(0x000000, 0);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(config.cameraFov, 1, 0.1, 120);
    camera.position.fromArray(config.cameraPosition);

    const root = new THREE.Group();
    root.position.fromArray(config.rootPosition);
    root.rotation.set(...config.rootRotation);
    scene.add(root);

    const earthTilt = new THREE.Group();
    earthTilt.rotation.z = bodyType === "moon" ? 0 : THREE.MathUtils.degToRad(-23.4);
    root.add(earthTilt);

    const earthGeometry = new THREE.SphereGeometry(config.earthRadius, 160, 160);
    const earthMaterial =
      bodyType === "moon"
        ? new THREE.MeshPhongMaterial({
            map: moonTexture,
            shininess: 6,
            specular: new THREE.Color(0x2f3139),
            bumpMap: moonTexture,
            bumpScale: 0.045
          })
        : new THREE.MeshPhongMaterial({
            map: textures.day,
            normalMap: textures.normal,
            normalScale: new THREE.Vector2(config.normalScale, config.normalScale),
            specularMap: textures.specular,
            specular: new THREE.Color(0x28496e),
            shininess: 22,
            emissive: new THREE.Color(0x7a98d0),
            emissiveMap: textures.lights,
            emissiveIntensity: 0.9
          });

    const earthMesh = new THREE.Mesh(earthGeometry, earthMaterial);
    earthMesh.rotation.y = 0.92;
    earthTilt.add(earthMesh);

    console.log("[Planet] ✓ Earth mesh created");

    let cloudMesh = null;

    if (config.enableClouds !== false && bodyType !== "moon") {
      cloudMesh = new THREE.Mesh(
        new THREE.SphereGeometry(config.earthRadius * 1.01, 160, 160),
        new THREE.MeshPhongMaterial({
          map: textures.clouds,
          transparent: true,
          opacity: config.cloudOpacity,
          depthWrite: false
        })
      );
      cloudMesh.rotation.y = 0.4;
      earthTilt.add(cloudMesh);
    }

    if (config.enableAtmosphere !== false && bodyType !== "moon") {
      const atmosphereMesh = new THREE.Mesh(
        new THREE.SphereGeometry(config.earthRadius * 1.06, 160, 160),
        new THREE.ShaderMaterial({
          vertexShader: `
            varying vec3 vNormal;
            void main() {
              vNormal = normalize(normalMatrix * normal);
              gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
            }
          `,
          fragmentShader: `
            varying vec3 vNormal;
            void main() {
              float intensity = pow(0.86 - dot(vNormal, vec3(0.0, 0.0, 1.0)), 3.2);
              gl_FragColor = vec4(0.35, 0.72, 1.0, 1.0) * intensity;
            }
          `,
          blending: THREE.AdditiveBlending,
          side: THREE.BackSide,
          transparent: true
        })
      );
      earthTilt.add(atmosphereMesh);
    }

    const ambientIntensity = config.lightingPreset === "moon" ? 0.28 : 0.54;
    const sunIntensity = config.lightingPreset === "moon" ? 2.05 : 2.7;
    const fillIntensity = config.lightingPreset === "moon" ? 0.42 : 1.08;
    const rimIntensity = config.lightingPreset === "moon" ? 0.22 : 1.2;

    scene.add(new THREE.AmbientLight(0x9db8ff, ambientIntensity));

    const sunLight = new THREE.DirectionalLight(0xffffff, sunIntensity);
    sunLight.position.set(-8.4, 3.2, 8.8);
    scene.add(sunLight);

    const fillLight = new THREE.DirectionalLight(0x79b2ff, fillIntensity);
    fillLight.position.set(5.6, -2.2, 3.5);
    scene.add(fillLight);

    const rimLight = new THREE.PointLight(0x5da8ff, rimIntensity, 36, 2);
    rimLight.position.set(3.8, -0.6, -4.2);
    scene.add(rimLight);

    const markerData = [];

    (config.markerAnchors ?? []).forEach((marker) => {
      if (!marker.element) {
        return;
      }

      const anchor = new THREE.Object3D();
      anchor.position
        .set(...marker.vector)
        .normalize()
        .multiplyScalar(config.earthRadius * 1.012);

      earthMesh.add(anchor);
      marker.element.addEventListener("pointerdown", (event) => event.stopPropagation());

      markerData.push({
        anchor,
        element: marker.element,
        minFacing: marker.minFacing ?? 0.12,
        scaleRange: marker.scaleRange ?? [0.94, 1.08]
      });
    });

    const earthCenter = new THREE.Vector3();
    const anchorWorld = new THREE.Vector3();
    const surfaceNormal = new THREE.Vector3();
    const cameraDirection = new THREE.Vector3();
    const projected = new THREE.Vector3();

    let width = 1;
    let height = 1;
    let pointerDown = false;
    let lastX = 0;
    let lastY = 0;
    let targetX = config.rootRotation[0];
    let targetY = config.rootRotation[1];
    let currentX = targetX;
    let currentY = targetY;

    function resize() {
      const bounds = stage.getBoundingClientRect();
      width = Math.max(bounds.width, 1);
      height = Math.max(bounds.height, 1);

      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height, false);
    }

    function updateMarkers() {
      earthMesh.getWorldPosition(earthCenter);

      markerData.forEach((marker) => {
        marker.anchor.getWorldPosition(anchorWorld);
        surfaceNormal.copy(anchorWorld).sub(earthCenter).normalize();
        cameraDirection.copy(camera.position).sub(anchorWorld).normalize();

        const facing = surfaceNormal.dot(cameraDirection);

        if (facing < marker.minFacing) {
          marker.element.classList.add("is-hidden");
          return;
        }

        projected.copy(anchorWorld).project(camera);

        const x = (projected.x * 0.5 + 0.5) * width;
        const y = (-projected.y * 0.5 + 0.5) * height;
        const [minScale, maxScale] = marker.scaleRange;
        const scale = THREE.MathUtils.clamp(minScale + facing * 0.18, minScale, maxScale);

        marker.element.classList.remove("is-hidden");
        marker.element.classList.add("is-ready");
        marker.element.style.left = `${x}px`;
        marker.element.style.top = `${y}px`;
        marker.element.style.transform = `translate(-50%, -50%) scale(${scale})`;
      });
    }

    function onPointerDown(event) {
      if (event.target instanceof Element && event.target.closest(".planet-marker")) {
        return;
      }

      pointerDown = true;
      lastX = event.clientX;
      lastY = event.clientY;

      if (event.pointerType !== "touch") {
        stage.setPointerCapture(event.pointerId);
      }
    }

    function onPointerMove(event) {
      if (!pointerDown) {
        return;
      }

      const deltaX = (event.clientX - lastX) / width;
      const deltaY = (event.clientY - lastY) / height;

      lastX = event.clientX;
      lastY = event.clientY;

      targetY += deltaX * 3.1;
      targetX += deltaY * 1.85;
      targetX = THREE.MathUtils.clamp(targetX, config.rotationClamp[0], config.rotationClamp[1]);
    }

    function onPointerUp(event) {
      pointerDown = false;

      if (event.pointerType !== "touch" && stage.hasPointerCapture(event.pointerId)) {
        stage.releasePointerCapture(event.pointerId);
      }
    }

    stage.addEventListener("pointerdown", onPointerDown);
    stage.addEventListener("pointermove", onPointerMove);
    stage.addEventListener("pointerup", onPointerUp);
    stage.addEventListener("pointercancel", onPointerUp);
    window.addEventListener("resize", resize);

    resize();

    const clock = new THREE.Clock();
    let elapsed = 0;

    function render() {
      const delta = Math.min(clock.getDelta(), 0.033);
      elapsed += delta;

      if (!pointerDown) {
        targetY += delta * config.autoRotateSpeed;
      }

      currentX += (targetX - currentX) * 0.08;
      currentY += (targetY - currentY) * 0.08;

      root.rotation.x = currentX;
      root.rotation.y = currentY;
      root.position.y = config.rootPosition[1] + Math.sin(elapsed * 0.28) * config.floatAmplitude;

      earthMesh.rotation.y += delta * (bodyType === "moon" ? 0.045 : 0.07);

      if (cloudMesh) {
        cloudMesh.rotation.y += delta * 0.1;
      }

      updateMarkers();
      renderer.render(scene, camera);
      requestAnimationFrame(render);
    }

    render();

    console.log("[Planet] ✓ Scene mounted successfully");
  } catch (error) {
    console.error("[Planet] ✗ Failed to mount scene:", error);
    console.error("[Planet] Error stack:", error.stack);
    
    if (fallback) {
      console.log("[Planet] Showing fallback element");
      fallback.style.display = "block";
    }
  }
}
