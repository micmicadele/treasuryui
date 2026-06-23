<script setup>
import { useRouter } from "vue-router";
import { computed, onMounted, ref, watch } from "vue";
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
const files = ref([]);
const { pageLoading, danger } = useNotify();
const { columns, title, responseData, notificationMessage, getNotification } =
  useFetchNotif();
const { approveDepositRequest } = useNotifiActions(responseData);
const { getDepositFiles } = useDepositStore();
const selectedRow = ref(null);
const approvalAmount = ref("");
const originalApprovalAmount = ref("");

const cleanAmount = (amount) => String(amount ?? "").replace(/[^\d.-]/g, "");
const normalizeAmount = (amount) => Number(cleanAmount(amount) || 0);

const approvalAmountChanged = computed(
  () =>
    normalizeAmount(approvalAmount.value) !==
    normalizeAmount(originalApprovalAmount.value)
);

const approvalDetails = computed(() => {
  const row = selectedRow.value || {};

  return [
    { label: "Branch", value: row.BrLoc },
    { label: "Account Code", value: row.acctcode },
    { label: "Bank", value: row.bankname },
    { label: "Bank Branch", value: row.bankbranch || "N/A" },
    { label: "Collection Date", value: row.collectiondate },
    { label: "Deposit Date", value: row.depositdate },
    { label: "Requested By", value: row.requested_by, full: true },
    { label: "Remarks", value: row.remarks || "No remarks", full: true },
  ];
});

const { dialog, showConfirmationDialog } = createModalInstance();
const {
  dialog: filesDialog,
  showConfirmationDialog: showFilesConfirmationDialog,
} = createModalInstance();

const { dialog: imageDialog, showConfirmationDialog: showImageDialog } =
  createModalInstance();
const { dialog: approvalDialog, showConfirmationDialog: showApprovalDialog } =
  createModalInstance();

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

const requestAction = async (data, confirm, amount = null) => {
  if (notif_type.value == "1") {
    console.log(notif_type.value);
    await approveDepositRequest(data.uid, confirm, amount);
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

const handleApproval = async (data) => {
  console.log(data);
  selectedRow.value = data;
  approvalAmount.value = cleanAmount(data.amount);
  originalApprovalAmount.value = cleanAmount(data.amount);

  if (notif_type.value == "1") {
    files.value = await getDepositFiles(data.uid);
  }

  showApprovalDialog({
    title: "Approve Deposit Request",
    icon: "info",
    showConfirm: true,
    confirmAction: async () => {
      await requestAction(
        data,
        true,
        approvalAmountChanged.value ? approvalAmount.value : null
      );
    },
    confirmLabel: "Approve",
    closeLabel: "Close",
    show: true,
  });
};
</script>
<template>
  <!--Dialogs-->

  <!--Confirmation Action-->
  <ConfirmationDialog :dialogData="dialog" />
  <FormDialog :dialogData="approvalDialog">
    <div v-if="selectedRow" class="approval-review">
      <div class="approval-review__hero">
        <div>
          <div class="approval-review__eyebrow">Deposit Amount</div>
          <q-input
            v-model="approvalAmount"
            class="approval-review__amount-input"
            dense
            outlined
            prefix="PHP"
            type="number"
            step="0.01"
          />
        </div>

        <q-badge
          rounded
          color="warning"
          text-color="dark"
          class="approval-review__status"
        >
          {{ selectedRow.status }}
        </q-badge>
      </div>

      <q-separator class="q-my-md" />

      <div class="approval-review__grid">
        <div
          v-for="item in approvalDetails"
          :key="item.label"
          class="approval-review__item"
          :class="{ 'approval-review__item--full': item.full }"
        >
          <div class="approval-review__label">{{ item.label }}</div>
          <div class="approval-review__value">{{ item.value || "N/A" }}</div>
        </div>
      </div>

      <div v-if="files.length" class="approval-review__files">
        <div class="approval-review__label q-mb-sm">Attached Images</div>

        <div class="approval-review__image-grid">
          <q-img
            v-for="file in files"
            :key="file.file_name"
            :src="file.docs"
            :alt="file.file_name"
            class="approval-review__image"
            fit="cover"
            @click="handleViewImage(file)"
          >
            <div class="absolute-bottom approval-review__image-caption">
              {{ file.file_name }}
            </div>
          </q-img>
        </div>
      </div>
    </div>
  </FormDialog>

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

        <!-- <BaseIconButton icon="pending" :onClick="() => handleShowDialog(row)" /> -->
        <BaseIconButton icon="pending" :onClick="() => handleApproval(row)" />
      </template>
    </BaseTable>
  </PageContainer>
</template>

<style scoped>
.approval-review {
  color: #263238;
}

.approval-review__hero {
  align-items: flex-start;
  background: #f7f9fc;
  border: 1px solid #e5ebf3;
  border-radius: 8px;
  display: flex;
  gap: 16px;
  justify-content: space-between;
  padding: 18px;
}

.approval-review__eyebrow,
.approval-review__label {
  color: #607d8b;
  font-size: 12px;
  font-weight: 600;
  text-transform: uppercase;
}

.approval-review__amount-input {
  margin-top: 6px;
  max-width: 260px;
}

.approval-review__amount-input :deep(.q-field__native),
.approval-review__amount-input :deep(.q-field__prefix) {
  color: #1565c0;
  font-size: 22px;
  font-weight: 700;
}

.approval-review__status {
  font-weight: 700;
  padding: 6px 10px;
}

.approval-review__grid {
  display: grid;
  gap: 12px;
  grid-template-columns: repeat(2, minmax(0, 1fr));
}

.approval-review__item {
  border-bottom: 1px solid #edf1f5;
  min-width: 0;
  padding-bottom: 10px;
}

.approval-review__item--full {
  grid-column: 1 / -1;
}

.approval-review__value {
  font-size: 14px;
  font-weight: 500;
  margin-top: 3px;
  overflow-wrap: anywhere;
}

.approval-review__files {
  margin-top: 18px;
}

.approval-review__image-grid {
  display: grid;
  gap: 10px;
  grid-template-columns: repeat(3, minmax(0, 1fr));
}

.approval-review__image {
  border: 1px solid #e5ebf3;
  border-radius: 8px;
  cursor: pointer;
  height: 120px;
  overflow: hidden;
}

.approval-review__image-caption {
  background: rgba(38, 50, 56, 0.74);
  font-size: 11px;
  font-weight: 600;
  line-height: 1.3;
  overflow: hidden;
  padding: 6px 8px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

@media (max-width: 599px) {
  .approval-review__hero {
    display: block;
  }

  .approval-review__status {
    margin-top: 12px;
  }

  .approval-review__grid {
    grid-template-columns: 1fr;
  }

  .approval-review__image-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
</style>
