import { Notify } from "quasar";

export const printPopUp = (title, url) => {
  const popup = window.open(
    url,
    title,
    "width=1250,height=500,top=100,left=150,status=1,toolbar=1,menubar=1"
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
