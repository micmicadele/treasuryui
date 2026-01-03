import { reactive } from "vue";
import { useNotify } from "src/hooks/useNotify";
import { dialogInitialValue } from "src/constants/dialogDefaults";

export const createModalInstance = () => {
  const { success } = useNotify();
  const dialog = reactive({ ...dialogInitialValue });

  const resetDialog = () => {
    Object.assign(dialog, dialogInitialValue);
  };

  const dialogType = {
    save: {
      title: "Are you sure you want to save the record?",
      icon: "save",
    },
    update: {
      title: "Are you sure you want to update the record?",
      icon: "update",
    },
    delete: {
      title: "Are you sure you want to delete the record?",
      icon: "delete",
    },
    confirm: {
      title: "Please confirm your action",
      icon: "question_mark",
    },
  };

  const showConfirmationDialog = ({
    confirmAction = async () => {},

    cancelAction = () => {},

    onOpen = () => {},
    title = "",
    type = null,
    body = "",
    message = "",
    confirmColor = "primary",
    confirmIcon = "question_mark",
    autoClose = true,
    confirmLabel = "Yes",
    closeLabel = "Cancel",
    data = null,
    showConfirm = true,
  }) => {
    onOpen();

    const dialogSettings = type && dialogType[type] ? dialogType[type] : {};

    Object.assign(dialog, {
      show: true,
      icon: dialogSettings.icon || confirmIcon,
      color: confirmColor,
      title: dialogSettings.title || title,
      body,
      message,
      confirmLabel,
      closeLabel,
      data,
      showConfirm,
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
