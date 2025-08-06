import { useQuasar } from "quasar";

export const useNotify = () => {
  const $q = useQuasar();

  const notify = (message, type) => {
    $q.notify({
      type: type,
      message: message,
    });
  };

  const loading = (message = "", isloading) => {
    isloading
      ? $q.loading.show({
          message: message ? message : "Loading please wait ...",
        })
      : $q.loading.hide();
  };

  const pageLoading = (isloading, message = "") => {
    isloading
      ? $q.loading.show({
          message: message ? message : "Loading please wait ...",
        })
      : $q.loading.hide();
  };

  return {
    notify,
    loading,
    pageLoading,
  };
};
