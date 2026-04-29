let threePromise;
let texturePromise;
let moonTexturePromise;

function loadThree() {
  if (!threePromise) {
    threePromise = import(new URL("../vendor/three.module.js", import.meta.url).href);
  }

  return threePromise;
}

async function loadTextures(THREE) {
  if (!texturePromise) {
    const loader = new THREE.TextureLoader();
    const urls = {
      day: new URL("./assets/textures/earth-day.jpg", import.meta.url).href,
      normal: new URL("./assets/textures/earth-normal.jpg", import.meta.url).href,
      specular: new URL("./assets/textures/earth-specular.jpg", import.meta.url).href,
      lights: new URL("./assets/textures/earth-lights.png", import.meta.url).href,
      clouds: new URL("./assets/textures/earth-clouds.png", import.meta.url).href
    };

    texturePromise = Promise.all(
      Object.entries(urls).map(([key, url]) =>
        new Promise((resolve, reject) => {
          loader.load(
            url,
            (texture) => resolve([key, texture]),
            undefined,
            reject
          );
        })
      )
    ).then((entries) => {
      const textures = Object.fromEntries(entries);

      textures.day.colorSpace = THREE.SRGBColorSpace;
      textures.lights.colorSpace = THREE.SRGBColorSpace;
      textures.clouds.colorSpace = THREE.SRGBColorSpace;

      return textures;
    });
  }

  return texturePromise;
}

async function loadMoonTexture(THREE) {
  if (!moonTexturePromise) {
    const loader = new THREE.TextureLoader();
    const url = new URL("./assets/textures/moon.jpg", import.meta.url).href;

    moonTexturePromise = new Promise((resolve, reject) => {
      loader.load(
        url,
        (texture) => {
          texture.colorSpace = THREE.SRGBColorSpace;
          resolve(texture);
        },
        undefined,
        reject
      );
    });
  }

  return moonTexturePromise;
}

export async function mountPlanetScene({ canvas, stage, fallback, config }) {
  if (!canvas || !stage) {
    return;
  }

  try {
    const THREE = await loadThree();
    const bodyType = config.bodyType ?? "earth";
    const textures = bodyType === "moon" ? null : await loadTextures(THREE);
    const moonTexture = bodyType === "moon" ? await loadMoonTexture(THREE) : null;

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
  } catch (error) {
    console.error("Planet scene failed:", error);
  }
}
