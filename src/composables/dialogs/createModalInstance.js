import { reactive } from "vue";
import { useNotify } from "src/hooks/useNotify";
import { dialogInitialValue } from "src/constants/dialogDefaults";

export const createModalInstance = () => {
  const { success } = useNotify();
  const dialog = reactive({ ...dialogInitialValue });

  const resetDialog = () => {
    Object.assign(dialog, dialogInitialValue);
  };

  const showConfirmationDialog = ({
    confirmAction = async () => {},

    cancelAction = () => {},

    onOpen = () => {},
    title = "",
    body = "",
    message = "",
    confirmColor = "primary",
    confirmIcon = "question_mark",
    autoClose = true,
    confirmLabel = "Yes",
    closeLabel = "Cancel",
  }) => {
    onOpen();

    Object.assign(dialog, {
      show: true,
      icon: confirmIcon,
      color: confirmColor,
      title,
      body,
      message,
      confirmLabel,
      closeLabel,
    });

    dialog.action = async () => {
      dialog.loading = true;
      try {
        await confirmAction();
        if (message) success(message);
        if (autoClose) dialog.show = false;
      } finally {
        dialog.loading = false;
        resetDialog();
      }
    };

    dialog.cancel = () => {
      cancelAction();
      dialog.show = false;
      resetDialog();
    };
  };

  return {
    dialog,
    showConfirmationDialog,
  };
};
