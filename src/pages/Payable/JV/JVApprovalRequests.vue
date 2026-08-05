<script setup>
import { computed, onMounted, reactive, ref } from "vue";

import BaseIconButton from "src/components/Base/BaseIconButton.vue";
import BaseTable from "src/components/Base/BaseTable.vue";
import PageContainer from "src/components/PageContainer.vue";
import ConfirmationDialog from "src/components/Dialog/ConfirmationDialog.vue";
import FormDialog from "src/components/Dialog/FormDialog.vue";
import { createModalInstance } from "src/composables/dialogs/createModalInstance";
import { useNotify } from "src/hooks/useNotify";
import useAuthStore from "src/stores/auth-user/auth-store";
import { useJVStore } from "src/stores/Payables/JV/jv-store";
import { jvApprovalRequestColumns } from "./constants/jv-approval-requests";

const { danger, success, truncateData } = useNotify();
const { getSessionStorage } = useAuthStore();
const currentUser = getSessionStorage();
const {
  fetchApprovalRequests,
  approveApprovalRequest,
  disapproveApprovalRequest,
} = useJVStore();

const rows = ref([]);
const loading = ref(false);
const selectedRequest = ref(null);
const disapprovalReason = ref("");

const { dialog, showConfirmationDialog } = createModalInstance();
const {
  dialog: disapprovalDialog,
  showConfirmationDialog: showDisapprovalDialog,
} = createModalInstance();

const requestDetails = computed(() => {
  const row = selectedRequest.value || {};

  return [
    { label: "Branch", value: row.branch || row.brcode },
    { label: "JV #", value: row.jvnumber },
    { label: "Reason", value: row.reason, full: true },
    { label: "Requested By", value: row.requested_by },
    { label: "Request Type", value: getRequestTypeLabel(row.requested_action) },
    { label: "Status", value: row.status },
  ];
});

const filters = reactive({
  status: "Pending",
});

const isPending = (row) => String(row.status || "").toLowerCase() === "pending";

const getRequestId = (row) => row?.id ?? row?.raw?.id ?? row?.raw?.request_id;

const getRequestTypeLabel = (action) => action;

const getRequests = async () => {
  loading.value = true;

  try {
    rows.value = await fetchApprovalRequests({
      status: filters.status,
      approver_id: currentUser?.EmpId,
    });
  } catch (error) {
    console.log(error);
    rows.value = [];
    danger(
      error?.response?.data?.message || "Failed to fetch JV approval requests."
    );
  } finally {
    loading.value = false;
  }
};

const approveRequest = async (row) => {
  const id = getRequestId(row);

  if (!id) {
    danger("Unable to approve request. Request ID is missing.");
    return;
  }

  try {
    const response = await approveApprovalRequest(id, {
      approved_by: String(currentUser?.EmpId ?? ""),
    });

    success(response?.data?.message || "JV request approved successfully.");
    selectedRequest.value = null;
    await getRequests();
  } catch (error) {
    console.log(error);
    danger(error?.response?.data?.message || "Failed to approve JV request.");
  }
};

const disapproveRequest = async () => {
  const row = selectedRequest.value;
  const id = getRequestId(row);
  const reason = disapprovalReason.value.trim();

  if (!id) {
    danger("Unable to disapprove request. Request ID is missing.");
    return;
  }

  if (!reason) {
    danger("Disapproval reason is required.");
    return;
  }

  try {
    const response = await disapproveApprovalRequest(id, {
      disapproved_by: String(currentUser?.EmpId ?? ""),
      reason,
    });

    success(response?.data?.message || "JV request disapproved successfully.");
    disapprovalReason.value = "";
    selectedRequest.value = null;
    await getRequests();
  } catch (error) {
    console.log(error);
    danger(
      error?.response?.data?.message || "Failed to disapprove JV request."
    );
  }
};

const handleApprove = (row) => {
  selectedRequest.value = row;

  showConfirmationDialog({
    title: `Approve ${getRequestTypeLabel(row.requested_action)} request for JV# <b>${row.jvnumber}</b>?`,
    icon: "check",
    confirmLabel: "Approve",
    closeLabel: "Close",
    confirmAction: async () => {
      await approveRequest(row);
    },
  });
};

const handleDisapprove = (row) => {
  selectedRequest.value = row;
  disapprovalReason.value = "";

  showDisapprovalDialog({
    title: "Disapprove JV Request",
    icon: "block",
    confirmLabel: "Disapprove",
    closeLabel: "Close",
    confirmAction: disapproveRequest,
  });
};

onMounted(getRequests);
</script>

<template>
  <ConfirmationDialog :dialogData="dialog" />
  <FormDialog :dialogData="disapprovalDialog">
    <div v-if="selectedRequest" class="q-gutter-md">
      <div class="request-review">
        <div
          v-for="item in requestDetails"
          :key="item.label"
          class="request-review__item"
          :class="{ 'request-review__item--full': item.full }"
        >
          <div class="request-review__label">{{ item.label }}</div>
          <div class="request-review__value">{{ item.value || "N/A" }}</div>
        </div>
      </div>

      <q-input
        v-model="disapprovalReason"
        dense
        outlined
        autofocus
        autogrow
        type="textarea"
        label="Reason for Disapproval"
      />
    </div>
  </FormDialog>

  <PageContainer>
    <BaseTable
      :rows="rows"
      :columns="jvApprovalRequestColumns"
      :loading="loading"
    >
      <template #reason="{ row }">
        <q-td>
          <span class="reason-cell">
            {{ row.reason ? truncateData(row.reason, 40) : "N/A" }}
          </span>
          <q-tooltip
            v-if="row.reason"
            content-class="bg-grey-9 text-white"
            :offset="[5, 5]"
          >
            {{ row.reason }}
          </q-tooltip>
        </q-td>
      </template>

      <template #status="{ row }">
        <q-td>
          <q-chip
            dense
            square
            size="11px"
            class="status-chip"
            :color="isPending(row) ? 'orange-1' : 'grey-3'"
            :text-color="isPending(row) ? 'orange-10' : 'grey-8'"
            :icon="isPending(row) ? 'schedule' : 'done'"
          >
            {{ row.status }}
          </q-chip>
        </q-td>
      </template>

      <template #requested_action="{ row }">
        <q-td>
          <q-chip
            dense
            square
            size="11px"
            class="request-type-chip"
            color="blue-grey-1"
            text-color="blue-grey-9"
          >
            {{ getRequestTypeLabel(row.requested_action) || "N/A" }}
          </q-chip>
        </q-td>
      </template>

      <template #action="{ row }">
        <q-td class="action-td">
          <div class="action-cell">
            <BaseIconButton
              icon="check"
              tooltip="Approve"
              color="positive"
              size="sm"
              :flat="false"
              :disable="!isPending(row)"
              :onClick="() => handleApprove(row)"
            />
            <BaseIconButton
              icon="block"
              tooltip="Disapprove"
              color="negative"
              size="sm"
              :flat="false"
              :disable="!isPending(row)"
              :onClick="() => handleDisapprove(row)"
            />
          </div>
        </q-td>
      </template>
    </BaseTable>
  </PageContainer>
</template>

<style scoped>
.reason-cell {
  color: #37474f;
  display: inline-block;
  font-size: 12px;
  line-height: 1.35;
  max-width: 360px;
  overflow-wrap: anywhere;
}

.status-chip,
.request-type-chip {
  border-radius: 4px;
  font-weight: 700;
  min-height: 20px;
  text-transform: capitalize;
}

.request-type-chip {
  border: 1px solid #cfd8dc;
}

.action-cell {
  align-items: center;
  display: flex;
  gap: 6px;
  justify-content: center;
  margin: 0 auto;
  width: fit-content;
}

.action-td {
  text-align: center;
  vertical-align: middle;
  width: 78px;
}

.request-review {
  display: grid;
  gap: 8px;
  grid-template-columns: repeat(2, minmax(0, 1fr));
}

.request-review__item {
  background: #f8fafc;
  border: 1px solid #dde6ee;
  border-radius: 4px;
  padding: 7px 9px;
}

.request-review__item--full {
  grid-column: 1 / -1;
}

.request-review__label {
  color: #607d8b;
  font-size: 10px;
  font-weight: 700;
  text-transform: uppercase;
}

.request-review__value {
  color: #263238;
  font-size: 12px;
  line-height: 1.3;
  margin-top: 2px;
  overflow-wrap: anywhere;
}

@media (max-width: 599px) {
  .request-review {
    grid-template-columns: 1fr;
  }
}
</style>
