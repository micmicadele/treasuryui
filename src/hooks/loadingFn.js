import { Loading, QSpinnerGears, QSpinnerFacebook } from "quasar";

export const loadingScreen = () => {
  const show = () => {
    Loading.show({
      spinner: QSpinnerFacebook,
      spinnerColor: "yellow",
      spinnerSize: 140,
      backgroundColor: "green-1",
      message: "Loading, Please wait...",
      messageColor: "black",
    });
  };

  const hide = () => {
    Loading.hide();
  };

  return { show, hide };
};
