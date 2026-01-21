<script setup>
import { useRouter } from "vue-router";
import { onMounted, ref, reactive, watch } from "vue";
import { useNotifiActions } from "./composables/useNotifActions";
import PageContainer from "src/components/PageContainer.vue";
import BaseTable from "src/components/Base/BaseTable.vue";

import { useNotify } from "src/hooks/useNotify";
import { useFetchNotif } from "./composables/useFetchNotif";
import BaseIconButton from "src/components/Base/BaseIconButton.vue";
import { createModalInstance } from "src/composables/dialogs/createModalInstance";
import ConfirmationDialog from "src/components/Dialog/ConfirmationDialog.vue";
import FormDialog from "src/components/Dialog/FormDialog.vue";
import { useDepositStore } from "src/stores/deposit-store/deposit-store";

import { filesColumns } from "./constants/columns";
import {
  useNotificationUpdate,
  NOTIFICATION_TYPES,
} from "../Dashboard/composables/useNotificationUpdate";
import useAuthStore from "src/stores/auth-user/auth-store";

const router = useRouter();
const loading = ref(false);
const notif_type = ref("");
const transaction_id = ref();
const files = ref([]);
const { pageLoading } = useNotify();
const { columns, title, responseData, notificationMessage, getNotification } =
  useFetchNotif();
const { approveDepositRequest } = useNotifiActions(responseData);
const { getDepositFiles } = useDepositStore();
const { dialog, showConfirmationDialog } = createModalInstance();
const {
  dialog: filesDialog,
  showConfirmationDialog: showFilesConfirmationDialog,
} = createModalInstance();
const { dialog: imageDialog, showConfirmationDialog: showImageDialog } =
  createModalInstance();
const { danger } = useNotify();
const { getSessionStorage } = useAuthStore();

const current_user = getSessionStorage();

watch(
  () => router.currentRoute.value.params.id,
  async (newValue) => {
    await getNotification(newValue);
    // notif_type.value = newValue;
    console.log(newValue);
  }
);

onMounted(async () => {
  pageLoading(true, "Loading notifications...");
  loading.value = true;
  notif_type.value = router.currentRoute.value.params.id;
  // console.log(notif_type.value);
  getNotification(notif_type.value);
  loading.value = false;
  pageLoading(false);
});

const handleShowDialog = async (data) => {
  console.log(data);

  showConfirmationDialog({
    showConfirm: true,
    title: notificationMessage[notif_type.value - 1],
    icon: "info",
    confirmAction: async () => {
      await requestAction(data, true);
    },
    confirmLabel: "Approve",
    closeLabel: "Close",
    show: true,
  });
};

const handleShowFilesDialog = async (data) => {
  console.log(data);

  if (notif_type.value == "1") {
    files.value = await getDepositFiles(data.uid);
  }

  if (files.value.length === 0) {
    danger("No files attached.");
    return;
  }

  showFilesConfirmationDialog({
    title: `Files Attached`,
    icon: "image",
    show: true,
    closeLabel: "Close",
    showConfirm: false,
  });
};

const requestAction = async (data, confirm) => {
  if (notif_type.value == "1") {
    console.log(notif_type.value);
    await approveDepositRequest(data.uid, confirm);
  }

  await useNotificationUpdate({
    user_id: [current_user.EmpId],
    notification_type: NOTIFICATION_TYPES.DEPOSIT_REQUEST,
    operation: "remove",
  });
};

const handleViewImage = (img) => {
  console.log(img);
  showImageDialog({
    data: img,
    showConfirm: false,
    closeLabel: "Close",
    show: true,
  });
};
</script>
<template>
  <!--Dialogs-->

  <!--Confirmation Action-->
  <ConfirmationDialog :dialogData="dialog" />

  <!--File List -->
  <FormDialog :dialogData="filesDialog">
    <BaseTable
      :rows="files"
      :columns="filesColumns"
      :dense="true"
      :flat="true"
      :hideBottom="true"
    >
      <template #action="{ row }">
        <BaseIconButton
          icon="visibility"
          :onClick="() => handleViewImage(row)"
          tooltip="View Image"
        />
      </template>
    </BaseTable>
  </FormDialog>

  <FormDialog :dialog-data="imageDialog">
    <q-img
      :src="imageDialog.data.docs"
      alt="Uploaded Image"
      style="width: 100%"
    />
  </FormDialog>

  <PageContainer>
    <BaseTable :rows="responseData" :columns="columns" :loading="loading">
      <template #top>
        <p class="text-subtitle1">
          {{ title }}
        </p>
        <q-space />
      </template>
      <template #action="{ row }">
        <BaseIconButton
          v-if="notif_type == '1'"
          icon="image"
          tooltip="View Images"
          :onClick="() => handleShowFilesDialog(row)"
        />
        <BaseIconButton icon="pending" :onClick="() => handleShowDialog(row)" />
      </template>
    </BaseTable>
  </PageContainer>
</template>
