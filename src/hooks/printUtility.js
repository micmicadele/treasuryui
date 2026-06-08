import { Notify } from "quasar";
import { DEFAULT_PRINT_POPUP_FEATURES } from "src/constants/printDefaults";

export const printPopUp = (title, url) => {
  const popup = window.open(
    url,
    title,
    DEFAULT_PRINT_POPUP_FEATURES
  );

  if (!popup || popup.closed || typeof popup.closed === "undefined") {
    Notify.create({
      type: "warning",
      message:
        "Popup was blocked! Please allow popups to be able to see printouts for this system.",
    });

    return null;
  }

  return popup;
};
