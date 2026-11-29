import { h, render } from "preact/compat";
import App from "./App";

// Entry point for the built, self-contained widget bundle.
// Reads data-chatbot-id from the <script> tag that loaded this file,
// derives the API origin from the script's own src, and mounts a
// Shadow-DOM chat widget so host-page CSS can never conflict.
(function init() {
  const script = document.currentScript as HTMLScriptElement | null;
  const chatbotId = script?.dataset?.chatbotId;
  const hostUrl = script
    ? new URL(script.src, window.location.origin).origin
    : window.location.origin;

  if (!chatbotId) {
    console.warn("ByteBot: data-chatbot-id not found on widget script.");
    return;
  }

  const host = document.createElement("div");
  host.id = "bytebot-widget-host";
  document.body.appendChild(host);
  const shadow = host.attachShadow({ mode: "closed" });

  const bootstrap = document.createElement("script");
  bootstrap.type = "application/json";
  bootstrap.id = "bytebot-config";
  bootstrap.textContent = JSON.stringify({ chatbotId, hostUrl });
  shadow.appendChild(bootstrap);

  const container = document.createElement("div");
  shadow.appendChild(container);

  render(h(App, { chatbotId, hostUrl }), container);
})();
