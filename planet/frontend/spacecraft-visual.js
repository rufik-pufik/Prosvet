function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

export function mountSpacecraftVisual(selector, options = {}) {
  const element = typeof selector === "string" ? document.querySelector(selector) : selector;

  if (!element) {
    return;
  }

  const {
    maxTiltX = 8,
    maxTiltY = 14,
    maxShift = 10
  } = options;

  function applyFromPointer(clientX, clientY) {
    const rect = element.getBoundingClientRect();
    if (!rect.width || !rect.height) {
      return;
    }

    const localX = (clientX - rect.left) / rect.width;
    const localY = (clientY - rect.top) / rect.height;
    const centeredX = clamp(localX * 2 - 1, -1, 1);
    const centeredY = clamp(localY * 2 - 1, -1, 1);

    const tiltX = clamp(-centeredY * maxTiltX, -maxTiltX, maxTiltX);
    const tiltY = clamp(centeredX * maxTiltY, -maxTiltY, maxTiltY);
    const shiftX = clamp(centeredX * maxShift, -maxShift, maxShift);
    const shiftY = clamp(centeredY * (maxShift * 0.68), -(maxShift * 0.68), maxShift * 0.68);

    element.style.setProperty("--spacecraft-tilt-x", `${tiltX.toFixed(2)}deg`);
    element.style.setProperty("--spacecraft-tilt-y", `${tiltY.toFixed(2)}deg`);
    element.style.setProperty("--spacecraft-shift-x", `${shiftX.toFixed(2)}px`);
    element.style.setProperty("--spacecraft-shift-y", `${shiftY.toFixed(2)}px`);
  }

  function reset() {
    element.style.removeProperty("--spacecraft-shift-x");
    element.style.removeProperty("--spacecraft-shift-y");
  }

  element.addEventListener("pointermove", (event) => {
    applyFromPointer(event.clientX, event.clientY);
  });
  element.addEventListener("pointerleave", reset);
  element.addEventListener("pointercancel", reset);
}
