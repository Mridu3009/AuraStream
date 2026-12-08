
(() => {
  if (window.__auraStreamLoaded) return;
  window.__auraStreamLoaded = true;

  const SELECTORS = {
    heading: "h1, h2, h3, h4, h5, h6",
    button: 'button, [role="button"]',
    link: 'a[href], [role="link"]',
    image: "img",
    input: 'input:not([type="hidden"]), textarea, select',
    navigation: 'nav, [role="navigation"]'
  };

  const DEFAULT_SETTINGS = {
    enabled: true,
    volume: 60,
    spatialIntensity: 70,
    speech: false,
    explorationMode: false
  };

  let settings = { ...DEFAULT_SETTINGS };
  let audioContext = null;
  let lastKeyboardAction = 0;
  let lastFocusedElement = null;

  const TONES = {
    heading: 440,
    button: 660,
    link: 550,
    image: 330,
    input: 770,
    navigation: 880
  };

  function loadSettings() {
    if (typeof chrome !== "undefined" && chrome.storage?.local) {
      chrome.storage.local.get("auraSettings", (result) => {
        if (chrome.runtime?.lastError) return;

        settings = {
          ...DEFAULT_SETTINGS,
          ...(result.auraSettings || {})
        };
      });

      chrome.storage.onChanged?.addListener((changes, area) => {
        if (area === "local" && changes.auraSettings) {
          settings = {
            ...DEFAULT_SETTINGS,
            ...(changes.auraSettings.newValue || {})
          };
        }
      });
    }
  }

  function getCategory(element) {
    for (const [category, selector] of Object.entries(SELECTORS)) {
      if (element.matches(selector)) return category;
    }

    return null;
  }

  function getAccessibleName(element) {
    return (
      element.getAttribute("aria-label") ||
      element.getAttribute("alt") ||
      element.innerText?.trim() ||
      element.getAttribute("placeholder") ||
      element.getAttribute("title") ||
      element.tagName.toLowerCase()
    );
  }

  function detectElements() {
    const detected = [];

    for (const [category, selector] of Object.entries(SELECTORS)) {
      document.querySelectorAll(selector).forEach((element) => {
        const rect = element.getBoundingClientRect();
        const style = window.getComputedStyle(element);

        if (
          rect.width === 0 ||
          rect.height === 0 ||
          style.display === "none" ||
          style.visibility === "hidden"
        ) return;

        detected.push({
          category,
          name: getAccessibleName(element),
          x: Math.round(rect.left + rect.width / 2),
          y: Math.round(rect.top + rect.height / 2),
          width: Math.round(rect.width),
          height: Math.round(rect.height)
        });
      });
    }

    console.log("[AuraStream] Detected webpage elements:", detected);
    return detected;
  }

  function initializeAudio() {
    if (!audioContext) {
      const AudioContextClass =
        window.AudioContext || window.webkitAudioContext;

      if (!AudioContextClass) return Promise.resolve(false);

      audioContext = new AudioContextClass();
    }

    if (audioContext.state === "suspended") {
      return audioContext.resume().then(() => true).catch(() => false);
    }

    return Promise.resolve(true);
  }

  function playAudioCue(category, element) {
    if (!settings.enabled || !audioContext) return;

    const frequency = TONES[category];
    if (!frequency) return;

    const rect = element.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;

    const intensity = Math.max(
      0,
      Math.min(100, Number(settings.spatialIntensity))
    );

    const pan = Math.max(
      -1,
      Math.min(1, ((centerX / window.innerWidth) * 2 - 1) * intensity / 100)
    );

    const volume = Math.max(
      0,
      Math.min(100, Number(settings.volume))
    ) / 100 * 0.15;

    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();
    const panner = audioContext.createStereoPanner();

    const now = audioContext.currentTime;

    oscillator.type = "sine";
    oscillator.frequency.value = frequency;

    panner.pan.value = pan;

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(
      Math.max(0.0001, volume),
      now + 0.04
    );
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);

    oscillator.connect(gain);
    gain.connect(panner);
    panner.connect(audioContext.destination);

    oscillator.start(now);
    oscillator.stop(now + 0.23);

    oscillator.onended = () => {
      oscillator.disconnect();
      gain.disconnect();
      panner.disconnect();
    };
  }

  function speakElement(element) {
    if (!settings.speech || !("speechSynthesis" in window)) return;

    const name = getAccessibleName(element);
    if (!name) return;

    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(name);
    utterance.rate = 1;
    window.speechSynthesis.speak(utterance);
  }

  // Initialize audio only following a genuine keyboard interaction.
  document.addEventListener("keydown", (event) => {
    if (!event.isTrusted) return;

    const navigationKeys = [
      "Tab",
      "ArrowUp",
      "ArrowDown",
      "ArrowLeft",
      "ArrowRight",
      "Enter",
      " "
    ];

    if (!navigationKeys.includes(event.key)) return;

    lastKeyboardAction = Date.now();
    initializeAudio();
  }, true);

  // Respond when keyboard navigation moves focus to an element.
  document.addEventListener("focusin", (event) => {
    const element = event.target;

    if (!(element instanceof Element)) return;
    if (!settings.enabled) return;

    // Ignore focus changes not associated with recent keyboard input.
    if (Date.now() - lastKeyboardAction > 1000) return;

    if (element === lastFocusedElement) return;
    lastFocusedElement = element;

    const category = getCategory(element);
    if (!category) return;

    initializeAudio().then((ready) => {
      if (!ready || !settings.enabled) return;

      playAudioCue(category, element);
      speakElement(element);

      console.log("[AuraStream] Focused:", category, getAccessibleName(element));
    });
  }, true);

  // Clear the previous focus reference when focus leaves the page.
  window.addEventListener("blur", () => {
    lastFocusedElement = null;
  });

  loadSettings();
  detectElements();

  window.__auraStreamDetect = detectElements;

  console.log("[AuraStream] Keyboard audio system initialized.");
})();
