import { useQuasar } from "quasar";
import { defineComponent, h } from "vue";

export const useNotify = () => {
  const $q = useQuasar();

  const showNotify = (type, message, time = 2000) => {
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

  const showDialog = (title = "", message = "", options = {}) => {
    $q.dialog({
      title: title,
      message: message,
      ok: true,
      color: "primary",
      persistent: options.persistent || false,
      html: options.html || false,
    });
  };

  const truncateData = (content, limiter) => {
    if (content.length > limiter) {
      const truncatedContent = content.slice(0, limiter);
      return truncatedContent + "...";
    }
    return content;
  };

  const copyText = (text) => {
    navigator.clipboard.writeText(text);

    $q.notify({
      type: "positive",
      message: "Copied to clipboard!",
    });
  };

  return {
    showNotify,
    success,
    danger,
    warning,
    pageLoading,
    showDialog,
    truncateData,
    copyText,
  };
};
