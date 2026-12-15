"use strict";
(() => {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const header = document.querySelector("header");
  const progress = document.querySelector(".progress");

  const onScroll = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = max > 0 ? window.scrollY / max : 0;
    if (progress) progress.style.width = `${Math.min(100, Math.max(0, ratio * 100))}%`;
    if (header) header.classList.toggle("scrolled", window.scrollY > 12);
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  const revealItems = document.querySelectorAll(".reveal");
  if (reduceMotion || !("IntersectionObserver" in window)) {
    revealItems.forEach((item) => item.classList.add("visible"));
  } else {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.14, rootMargin: "0px 0px -40px 0px" });
    revealItems.forEach((item, index) => {
      item.style.transitionDelay = `${Math.min(index % 6, 5) * 60}ms`;
      observer.observe(item);
    });
  }

  if (!reduceMotion && window.matchMedia("(pointer: fine)").matches) {
    document.querySelectorAll("[data-tilt]").forEach((card) => {
      card.addEventListener("pointermove", (event) => {
        const rect = card.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width - 0.5;
        const y = (event.clientY - rect.top) / rect.height - 0.5;
        card.style.transform = `translateY(-4px) rotateX(${(-y * 5).toFixed(2)}deg) rotateY(${(x * 6).toFixed(2)}deg)`;
      });
      card.addEventListener("pointerleave", () => { card.style.transform = ""; });
    });
  }

  document.querySelectorAll("[data-lightbox] img").forEach((image) => {
    image.closest("[data-lightbox]").addEventListener("click", () => {
      const dialog = document.createElement("dialog");
      dialog.className = "lightbox";
      dialog.setAttribute("aria-label", image.alt || "Foto ampliada | Enlarged photo");
      const enlarged = document.createElement("img");
      enlarged.src = image.currentSrc || image.src;
      enlarged.alt = image.alt || "";
      const close = document.createElement("button");
      close.type = "button";
      close.textContent = "Fechar | Close";
      close.addEventListener("click", () => dialog.close());
      dialog.addEventListener("click", (event) => { if (event.target === dialog) dialog.close(); });
      dialog.addEventListener("close", () => dialog.remove());
      dialog.append(enlarged, close);
      document.body.append(dialog);
      dialog.showModal();
      close.focus();
    });
  });


  document.querySelectorAll("[data-sketchfab-embed]").forEach((viewer) => {
    const button = viewer.querySelector(".sketchfab-load");
    if (!button) return;
    button.addEventListener("click", () => {
      const iframe = document.createElement("iframe");
      iframe.src = `https://sketchfab.com/models/${viewer.dataset.sketchfabEmbed}/embed?autostart=1&ui_theme=dark&ui_infos=0&ui_watermark=0`;
      iframe.title = `Modelo 3D ${viewer.dataset.title || ""} no Sketchfab`;
      iframe.loading = "lazy";
      iframe.allow = "autoplay; fullscreen; xr-spatial-tracking";
      iframe.allowFullscreen = true;
      viewer.replaceChildren(iframe);
    }, { once: true });
  });

  const year = document.querySelector("[data-year]");
  if (year) year.textContent = String(new Date().getFullYear());
})();
