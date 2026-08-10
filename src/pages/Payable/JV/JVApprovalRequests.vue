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

const { danger, success, truncateData, warning } = useNotify();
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
const selectedRequests = ref([]);
const disapprovalReason = ref("");
const bulkApproving = ref(false);
const bulkDisapproving = ref(false);
const disapprovalMode = ref("single");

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

const selectedPendingRequests = computed(() =>
  selectedRequests.value.filter((row) => isPending(row) && getRequestId(row))
);

const selectedPendingCount = computed(() => selectedPendingRequests.value.length);

const bulkActionLoading = computed(
  () => bulkApproving.value || bulkDisapproving.value
);

const getRequests = async () => {
  loading.value = true;

  try {
    rows.value = await fetchApprovalRequests({
      status: filters.status,
      approver_id: currentUser?.EmpId,
    });
    selectedRequests.value = [];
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

const approveSelectedRequests = async () => {
  const requests = [...selectedPendingRequests.value];

  if (!requests.length) {
    warning("Select at least one pending JV request to approve.");
    return;
  }

  bulkApproving.value = true;

  const failedRequests = [];

  try {
    for (const row of requests) {
      const id = getRequestId(row);

      try {
        await approveApprovalRequest(id, {
          approved_by: String(currentUser?.EmpId ?? ""),
        });
      } catch (error) {
        console.log(error);
        failedRequests.push({
          row,
          message:
            error?.response?.data?.message || "Failed to approve JV request.",
        });
      }
    }

    const successCount = requests.length - failedRequests.length;

    if (successCount) {
      success(`${successCount} JV request(s) approved successfully.`);
    }

    if (failedRequests.length) {
      const failedJvNumbers = failedRequests
        .map(({ row }) => row.jvnumber)
        .filter(Boolean)
        .join(", ");

      danger(
        failedJvNumbers
          ? `Failed to approve ${failedRequests.length} JV request(s): ${failedJvNumbers}.`
          : `Failed to approve ${failedRequests.length} JV request(s).`
      );
    }

    selectedRequest.value = null;
    await getRequests();
  } finally {
    bulkApproving.value = false;
  }
};

const disapproveSelectedRequests = async () => {
  const requests = [...selectedPendingRequests.value];
  const reason = disapprovalReason.value.trim();

  if (!requests.length) {
    warning("Select at least one pending JV request to disapprove.");
    return;
  }

  if (!reason) {
    danger("Disapproval reason is required.");
    return;
  }

  bulkDisapproving.value = true;

  const failedRequests = [];

  try {
    for (const row of requests) {
      const id = getRequestId(row);

      try {
        await disapproveApprovalRequest(id, {
          disapproved_by: String(currentUser?.EmpId ?? ""),
          reason,
        });
      } catch (error) {
        console.log(error);
        failedRequests.push({
          row,
          message:
            error?.response?.data?.message ||
            "Failed to disapprove JV request.",
        });
      }
    }

    const successCount = requests.length - failedRequests.length;

    if (successCount) {
      success(`${successCount} JV request(s) disapproved successfully.`);
    }

    if (failedRequests.length) {
      const failedJvNumbers = failedRequests
        .map(({ row }) => row.jvnumber)
        .filter(Boolean)
        .join(", ");

      danger(
        failedJvNumbers
          ? `Failed to disapprove ${failedRequests.length} JV request(s): ${failedJvNumbers}.`
          : `Failed to disapprove ${failedRequests.length} JV request(s).`
      );
    }

    disapprovalReason.value = "";
    disapprovalMode.value = "single";
    selectedRequest.value = null;
    await getRequests();
  } finally {
    bulkDisapproving.value = false;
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
    disapprovalMode.value = "single";
    selectedRequest.value = null;
    await getRequests();
  } catch (error) {
    console.log(error);
    danger(
      error?.response?.data?.message || "Failed to disapprove JV request."
    );
  }
};

const handleApproveSelected = () => {
  const count = selectedPendingRequests.value.length;

  if (!count) {
    warning("Select at least one pending JV request to approve.");
    return;
  }

  showConfirmationDialog({
    title: `Approve <b>${count}</b> selected JV request(s)?`,
    body: "Only pending selected requests will be submitted for approval.",
    confirmIcon: "done_all",
    confirmColor: "positive",
    confirmLabel: "Approve Selected",
    closeLabel: "Close",
    confirmAction: approveSelectedRequests,
  });
};

const handleDisapproveSelected = () => {
  const count = selectedPendingRequests.value.length;

  if (!count) {
    warning("Select at least one pending JV request to disapprove.");
    return;
  }

  selectedRequest.value = null;
  disapprovalReason.value = "";
  disapprovalMode.value = "bulk";

  showDisapprovalDialog({
    title: `Disapprove ${count} JV Request(s)`,
    icon: "block",
    confirmLabel: "Disapprove Selected",
    closeLabel: "Close",
    confirmAction: disapproveSelectedRequests,
  });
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
  disapprovalMode.value = "single";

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
    <div
      v-if="selectedRequest || disapprovalMode === 'bulk'"
      class="q-gutter-md"
    >
      <div v-if="disapprovalMode === 'bulk'" class="request-review">
        <div class="request-review__item request-review__item--full">
          <div class="request-review__label">Selected Requests</div>
          <div class="request-review__value">
            {{ selectedPendingCount }} pending JV request(s)
          </div>
        </div>
      </div>

      <div v-else class="request-review">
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
      v-model:selected="selectedRequests"
      selection="multiple"
    >
      <template #top>
        <div class="bulk-actions">
          <div class="bulk-actions__buttons">
            <q-btn
              dense
              unelevated
              class="bulk-action-btn bulk-action-btn--approve"
              color="positive"
              icon="done_all"
              label="Approve"
              :loading="bulkApproving"
              :disable="bulkActionLoading || selectedPendingCount === 0"
              @click="handleApproveSelected"
            />
            <q-btn
              dense
              unelevated
              class="bulk-action-btn bulk-action-btn--disapprove"
              color="negative"
              icon="block"
              label="Disapprove"
              :loading="bulkDisapproving"
              :disable="bulkActionLoading || selectedPendingCount === 0"
              @click="handleDisapproveSelected"
            />
          </div>
        </div>
      </template>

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
        <div class="action-cell">
          <BaseIconButton
            icon="check"
            tooltip="Approve"
            color="positive"
            size="sm"
            :flat="false"
            :disable="bulkActionLoading || !isPending(row)"
            :onClick="() => handleApprove(row)"
          />
          <BaseIconButton
            icon="block"
            tooltip="Disapprove"
            color="negative"
            size="sm"
            :flat="false"
            :disable="bulkActionLoading || !isPending(row)"
            :onClick="() => handleDisapprove(row)"
          />
        </div>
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

.bulk-actions {
  align-items: center;
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.bulk-actions__buttons {
  align-items: center;
  display: flex;
  gap: 6px;
}

.bulk-action-btn {
  border-radius: 4px;
  font-size: 11px;
  font-weight: 700;
  min-height: 28px;
  padding: 0 10px;
}

.bulk-action-btn--approve {
  box-shadow: 0 1px 2px rgba(46, 125, 50, 0.22);
}

.bulk-action-btn--disapprove {
  box-shadow: 0 1px 2px rgba(198, 40, 40, 0.22);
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

  .bulk-actions,
  .bulk-actions__buttons {
    width: 100%;
  }

  .bulk-action-btn {
    flex: 1;
  }
}
</style>
