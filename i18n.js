window.toolboxLocale = (() => {
  const key = "toolbox-language";
  let language = "zh-CN";
  try {
    if (localStorage.getItem(key) === "en") language = "en";
  } catch {}

  const textNodes = [...document.querySelectorAll("[data-en]")].map(element => ({
    element, zh: element.textContent, en: element.dataset.en
  }));
  const attributes = ["aria-label", "placeholder", "title", "content"].flatMap(attribute =>
    [...document.querySelectorAll(`[data-en-${attribute}]`)].map(element => ({
      element, attribute, zh: element.getAttribute(attribute), en: element.getAttribute(`data-en-${attribute}`)
    }))
  );
  const switches = document.querySelectorAll("[data-language-switch]");
  const t = (zh, en) => language === "en" ? en : zh;

  function applyLanguage() {
    document.documentElement.lang = language;
    for (const { element, zh, en } of textNodes) element.textContent = t(zh, en);
    for (const { element, attribute, zh, en } of attributes) element.setAttribute(attribute, t(zh, en));
    for (const button of switches) {
      button.textContent = t("EN", "中文");
      button.setAttribute("aria-label", t("切换到英文", "Switch to Chinese"));
      button.lang = t("en", "zh-CN");
    }
  }

  for (const button of switches) {
    button.addEventListener("click", () => {
      language = t("en", "zh-CN");
      try { localStorage.setItem(key, language); } catch {}
      applyLanguage();
      document.dispatchEvent(new Event("toolbox-language-change"));
    });
  }
  applyLanguage();
  return { t, get language() { return language; } };
})();
