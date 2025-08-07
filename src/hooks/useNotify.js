import { useQuasar } from "quasar";

export const useNotify = () => {
  const $q = useQuasar();

  const showNotify = (type, message, time) => {
    time = time == null || time == undefined || time == "" ? 2000 : time;
    $q.notify({
      type: type,
      message: message,
      timeout: time,
      progress: true,
    });
  };

  const success = (message) => {
    $q.notify({
      message: message,
      type: "positive",
    });
  };
  const danger = (message) => {
    $q.notify({
      message: message,
      type: "negative",
    });
  };
  const warning = (message) => {
    $q.notify({
      message: message,
      type: "warning",
    });
  };

  const pageLoading = (isloading, message = "") => {
    isloading
      ? $q.loading.show({
          message: message ? message : "Loading please wait ...",
        })
      : $q.loading.hide();
  };

  return {
    showNotify,
    success,
    danger,
    warning,
    pageLoading,
  };
};
