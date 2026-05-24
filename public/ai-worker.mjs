import { chooseAiAction } from "./ai.mjs";

self.addEventListener("message", (event) => {
  const { requestId, game, side, options } = event.data || {};
  try {
    const action = chooseAiAction(game, side, options || {});
    self.postMessage({ requestId, action });
  } catch (error) {
    self.postMessage({
      requestId,
      action: null,
      error: error?.stack || error?.message || String(error)
    });
  }
});
