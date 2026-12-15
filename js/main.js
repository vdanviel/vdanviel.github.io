/* Victor Daniel — JS vanilla: menu mobile e dialog de mídias. */
(() => {
  "use strict";

  /* ---------- Menu mobile ---------- */
  const menuButton = document.querySelector("[data-menu-button]");
  const mobileMenu = document.querySelector("[data-mobile-menu]");
  if (menuButton && mobileMenu) {
    const iconOpen = menuButton.querySelector("[data-icon-open]");
    const iconClose = menuButton.querySelector("[data-icon-close]");

    const setOpen = (open) => {
      mobileMenu.hidden = !open;
      menuButton.setAttribute("aria-expanded", String(open));
      menuButton.setAttribute(
        "aria-label",
        open ? "Fechar menu de navegação" : "Abrir menu de navegação",
      );
      iconOpen?.toggleAttribute("hidden", open);
      iconClose?.toggleAttribute("hidden", !open);
    };

    menuButton.addEventListener("click", () =>
      setOpen(menuButton.getAttribute("aria-expanded") !== "true"),
    );

    /* Fecha ao clicar em um link do menu */
    mobileMenu.addEventListener("click", (event) => {
      if (event.target.closest("a")) setOpen(false);
    });
  }

  /* ---------- Dialog de mídias dos projetos ---------- */
  const dialog = document.querySelector("[data-media-dialog]");
  const dialogGrid = document.querySelector("[data-media-grid]");
  const dialogTitle = document.querySelector("[data-media-dialog-title]");
  const closeButton = document.querySelector("[data-media-close]");

  const isVideo = (url) => /\.(mp4|webm|ogg|mov|m4v)($|\?)/i.test(url);

  const openMedia = (urls, title) => {
    if (!dialog || !dialogGrid || !Array.isArray(urls) || urls.length === 0) return;

    if (dialogTitle) dialogTitle.textContent = title ? `Mídias — ${title}` : "Mídias do projeto";
    dialogGrid.replaceChildren();

    for (const url of urls) {
      const link = document.createElement("a");
      link.href = url;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.className = "media-dialog__item";
      link.setAttribute(
        "aria-label",
        `Abrir ${isVideo(url) ? "vídeo" : "imagem"} em nova guia`,
      );

      const media = document.createElement(isVideo(url) ? "video" : "img");
      media.src = url;
      media.loading = "lazy";
      if (isVideo(url)) {
        media.autoplay = true;
        media.loop = true;
        media.muted = true;
        media.playsInline = true;
        media.setAttribute("aria-hidden", "true");
      } else {
        media.alt = `Mídia do projeto ${title ?? ""}`.trim();
      }
      link.append(media);
      dialogGrid.append(link);
    }

    if (typeof dialog.showModal === "function") {
      dialog.showModal();
    } else {
      dialog.setAttribute("open", "");
    }
  };

  document.querySelectorAll("[data-media]").forEach((button) => {
    button.addEventListener("click", () => {
      let urls = [];
      try {
        urls = JSON.parse(button.dataset.media || "[]");
      } catch {
        urls = [];
      }
      openMedia(urls, button.dataset.mediaTitle || "");
    });
  });

  closeButton?.addEventListener("click", () => dialog.close());

  /* ---------- Título do hero: efeito typewriter com frases rotativas ---------- */
  const typedEl = document.querySelector("[data-typed]");
  if (typedEl && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    /* Cada frase é digitada sempre em duas linhas (a = linha 1, b = linha 2) */
    const phrases = [
      { a: "Desenvolvedor de", b: "software fullstack" },
      { a: "Desenvolvimento", b: "ponta-a-ponta" },
      { a: "Softwares de", b: "pagamento" },
      { a: "Especialista em", b: "IA e automações" },
      { a: "Back-end robusto", b: "e escalável" },
    ];

    /* Renderiza o texto atual: quebra de linha fixa na linha 1 da frase
       e última palavra da frase em gradiente */
    const renderTyped = (text, splitIndex) => {
      const makeGradient = (word) => {
        const span = document.createElement("span");
        span.className = "gradient-text";
        span.textContent = word;
        return span;
      };

      if (text.length <= splitIndex) {
        const lastSpace = text.lastIndexOf(" ");
        if (lastSpace < 0) {
          typedEl.textContent = text;
          return;
        }
        typedEl.replaceChildren(
          document.createTextNode(text.slice(0, lastSpace + 1)),
          makeGradient(text.slice(lastSpace + 1)),
        );
        return;
      }

      const firstLine = text.slice(0, splitIndex);
      const rest = text.slice(splitIndex + 1);
      const lastSpace = rest.lastIndexOf(" ");
      if (lastSpace < 0) {
        typedEl.replaceChildren(
          document.createTextNode(firstLine),
          document.createElement("br"),
          makeGradient(rest),
        );
        return;
      }
      typedEl.replaceChildren(
        document.createTextNode(firstLine),
        document.createElement("br"),
        document.createTextNode(rest.slice(0, lastSpace + 1)),
        makeGradient(rest.slice(lastSpace + 1)),
      );
    };
    const TYPE_MS = 65;
    const DELETE_MS = 32;
    const PAUSE_TYPED_MS = 1900;
    const PAUSE_EMPTY_MS = 350;

    let phraseIndex = 0;
    let charIndex = phrases[0].a.length + 1 + phrases[0].b.length;
    let deleting = false;

    const typeTick = () => {
      const phraseObj = phrases[phraseIndex];
      const phrase = `${phraseObj.a} ${phraseObj.b}`;

      if (!deleting) {
        charIndex += 1;
        renderTyped(phrase.slice(0, charIndex), phraseObj.a.length);
        if (charIndex >= phrase.length) {
          deleting = true;
          setTimeout(typeTick, PAUSE_TYPED_MS);
          return;
        }
        setTimeout(typeTick, TYPE_MS);
        return;
      }

      charIndex -= 1;
      renderTyped(phrase.slice(0, charIndex), phraseObj.a.length);
      if (charIndex <= 0) {
        deleting = false;
        phraseIndex = (phraseIndex + 1) % phrases.length;
        setTimeout(typeTick, PAUSE_EMPTY_MS);
        return;
      }
      setTimeout(typeTick, DELETE_MS);
    };

    setTimeout(typeTick, PAUSE_TYPED_MS);
  }

  /* ---------- Avatar "Sobre": segue o mouse dentro do card ---------- */
  const avatar = document.querySelector("[data-avatar]");
  const avatarCard = avatar?.closest("article");
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (avatar && avatarCard && finePointer && !reduceMotion) {
    const MAX_X = 10;
    const MAX_Y = 8;
    let rafId = null;
    let targetX = 0, targetY = 0, targetScale = 1;
    let currentX = 0, currentY = 0, currentScale = 1;

    const tick = () => {
      currentX += (targetX - currentX) * 0.12;
      currentY += (targetY - currentY) * 0.12;
      currentScale += (targetScale - currentScale) * 0.12;

      avatar.style.transform =
        `translate3d(${currentX.toFixed(2)}px, ${currentY.toFixed(2)}px, 0) ` +
        `rotate(${(currentX * 0.4).toFixed(2)}deg) scale(${currentScale.toFixed(3)})`;

      const settled =
        Math.abs(targetX - currentX) < 0.05 &&
        Math.abs(targetY - currentY) < 0.05 &&
        Math.abs(targetScale - currentScale) < 0.001;

      if (!settled) {
        rafId = requestAnimationFrame(tick);
      } else {
        rafId = null;
        if (targetX === 0 && targetY === 0) avatar.style.transform = "";
      }
    };

    const requestTick = () => {
      if (rafId === null) rafId = requestAnimationFrame(tick);
    };

    const clampUnit = (value) => Math.max(-1, Math.min(1, value));

    avatarCard.addEventListener("mouseenter", () => {
      targetScale = 1.03;
      requestTick();
    });

    avatarCard.addEventListener("mouseleave", () => {
      targetX = 0;
      targetY = 0;
      targetScale = 1;
      requestTick();
    });

    avatarCard.addEventListener("mousemove", (event) => {
      const cardRect = avatarCard.getBoundingClientRect();
      const avatarRect = avatar.getBoundingClientRect();
      /* Centro do avatar sem o deslocamento atual (evita feedback loop) */
      const centerX = avatarRect.left + avatarRect.width / 2 - currentX;
      const centerY = avatarRect.top + avatarRect.height / 2 - currentY;

      targetX = clampUnit((event.clientX - centerX) / (cardRect.width / 2)) * MAX_X;
      targetY = clampUnit((event.clientY - centerY) / (cardRect.height / 2)) * MAX_Y;
      requestTick();
    }, { passive: true });
  }
})();
