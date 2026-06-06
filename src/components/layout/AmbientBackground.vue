<template>
  <div class="ambient-background" aria-hidden="true">
    <span class="ambient-orbit ambient-orbit-one"></span>
    <span class="ambient-orbit ambient-orbit-two"></span>
  </div>
</template>

<style scoped>
.ambient-background {
  position: fixed;
  inset: -18%;
  z-index: 0;
  overflow: hidden;
  pointer-events: none;
}

.ambient-background::before,
.ambient-background::after {
  position: absolute;
  inset: 0;
  content: '';
}

.ambient-background::before {
  background:
    radial-gradient(circle at 18% 12%, var(--ambient-glow), transparent 30%),
    radial-gradient(circle at 82% 8%, color-mix(in srgb, var(--ambient-glow) 74%, transparent), transparent 26%),
    radial-gradient(circle at 58% 82%, color-mix(in srgb, var(--ambient-glow) 58%, transparent), transparent 32%);
  opacity: 0.95;
  animation: ambient-breathe 12s ease-in-out infinite alternate;
}

.ambient-background::after {
  background:
    repeating-linear-gradient(
      115deg,
      transparent 0 34px,
      var(--ambient-line) 35px,
      transparent 36px 86px
    );
  mask-image: linear-gradient(90deg, transparent 0%, #000 18%, #000 72%, transparent 100%);
  opacity: 0.34;
  transform: translate3d(-28px, 0, 0);
  animation: ambient-drift 24s linear infinite;
}

.ambient-orbit {
  position: absolute;
  display: block;
  border: 1px solid var(--ambient-line);
  border-radius: 50%;
  opacity: 0.48;
}

.ambient-orbit-one {
  width: min(58vw, 620px);
  aspect-ratio: 1;
  top: 10%;
  right: -8%;
  animation: ambient-float 18s ease-in-out infinite alternate;
}

.ambient-orbit-two {
  width: min(42vw, 460px);
  aspect-ratio: 1;
  left: -12%;
  bottom: 6%;
  animation: ambient-float 22s ease-in-out infinite alternate-reverse;
}
</style>
