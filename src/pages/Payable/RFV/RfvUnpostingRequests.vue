<script setup>
import { ref, onMounted } from "vue";
import PageContainer from "src/components/PageContainer.vue";
import { useQuasar } from "quasar";
import { api } from "src/boot/axios";
import { useAuthStore } from "src/stores/auth-user/auth-store";

const $q = useQuasar();
const auth = useAuthStore();
const allowed = ref(false);
const rows = ref([]);
const selected = ref([]);
const busy = ref(false);
const loading = ref(false);
const filter = ref("");
const employee = () => String(auth.getSessionStorage()?.EmpId ?? "");
const columns = [
  { name: "No", label: "No", field: "No", align: "left", sortable: true },
  { name: "branch_name", label: "Branch", field: "branch_name", align: "left" },
  { name: "rfvnum", label: "RFV #", field: "rfvnum", align: "left" },

  {
    name: "created_at",
    label: "Request Date",
    field: "created_at",
    align: "left",
    format: (value) => (value ? String(value).slice(0, 10) : ""),
  },
  { name: "reason", label: "Reason", field: "reason", align: "left" },
  {
    name: "requested_by_name",
    label: "Requested By",
    field: "requested_by_name",
    align: "left",
  },
  {
    name: "actions",
    label: "Actions",
    field: "id",
    align: "center",
    style: "width: 100px",
    headerStyle: "width: 100px",
  },
];
async function refresh() {
  loading.value = true;
  selected.value = [];
  try {
    const { data } = await api.get("/treasury/rfv/unposting-requests", {
      params: { approver_id: employee() },
    });
    allowed.value = data.can_approve;
    rows.value = data.requests.map((row, index) => ({ ...row, No: index + 1 }));
    selected.value = selected.value.filter((item) =>
      rows.value.some((row) => row.id === item.id)
    );
  } catch (error) {
    rows.value = [];
    $q.notify({
      type: "negative",
      message:
        error.response?.data?.message ||
        "Unable to load RFV unposting requests.",
    });
  } finally {
    loading.value = false;
  }
}
function decide(row, decision) {
  confirmDecision([row], decision);
}
function confirmDecision(requests, decision) {
  if (busy.value || loading.value || !allowed.value || !requests.length) return;
  const targets = requests.filter((row) => row.status === "pending");
  if (!targets.length) return;
  const action = decision === "approved" ? "Approve" : "Disapprove";
  $q.dialog({
    title:
      targets.length === 1
        ? `${action} RFV #${targets[0].rfvnum}`
        : `${action} ${targets.length} requests`,
    message:
      decision === "approved"
        ? `Approve ${targets.length} request(s) and unpost the RFVs?`
        : "Enter the reason for disapproval. This reason will apply to all selected requests.",
    ...(decision === "disapproved"
      ? {
          prompt: {
            model: "",
            type: "textarea",
            rows: 2,
            dense: true,
            isValid: (value) => value.trim().length > 0 && value.length <= 2000,
          },
        }
      : {}),
    cancel: true,
    persistent: true,
  }).onOk(async (reason) => {
    await processRequests(targets, decision, reason);
  });
}
async function processRequests(targets, decision, reason) {
  if (busy.value) return;
  busy.value = true;
  const succeeded = [];
  const failures = [];
  try {
    for (const row of targets) {
      try {
        await api.post(`/treasury/rfv/unposting-requests/${row.id}/decision`, {
          decision,
          processed_by: employee(),
          reason: typeof reason === "string" ? reason.trim() : null,
        });
        succeeded.push(row.id);
      } catch (error) {
        failures.push(
          `RFV #${row.rfvnum} (${row.branch_name}): ${
            error.response?.data?.message || "Unable to process request."
          }`
        );
      }
    }
    selected.value = selected.value.filter(
      (row) => !succeeded.includes(row.id)
    );
    if (succeeded.length)
      $q.notify({
        type: "positive",
        message: `${succeeded.length} request(s) ${decision}.`,
      });
    if (failures.length)
      $q.notify({
        type: "negative",
        message: `${failures.length} request(s) failed. ${failures.join(" ")}`,
        timeout: 0,
        closeBtn: true,
      });
    await refresh();
  } finally {
    busy.value = false;
  }
}
onMounted(refresh);
</script>

<template>
  <PageContainer>
    <q-table
      v-model:selected="selected"
      selection="multiple"
      :rows="rows"
      :columns="columns"
      :filter="filter"
      :dense="$q.screen.lt.md"
      :rows-per-page-options="[10, 20, 30, 40, 50]"
      :pagination="{ rowsPerPage: 10 }"
      row-key="id"
      :loading="busy || loading"
      wrap-cells
      no-data-label="No pending requests for your assigned branches."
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
              :disable="busy || loading || !allowed || !selected.length"
              @click="confirmDecision(selected, 'approved')"
            />
            <q-btn
              dense
              unelevated
              class="bulk-action-btn bulk-action-btn--disapprove"
              color="negative"
              icon="block"
              label="Disapprove"
              :disable="busy || loading || !allowed || !selected.length"
              @click="confirmDecision(selected, 'disapproved')"
            />
          </div>
        </div>
        <q-space />
        <q-input
          v-model="filter"
          dense
          outlined
          class="q-mr-sm"
          debounce="300"
          placeholder="Search"
        >
          <template #append><q-icon name="search" /></template>
        </q-input>
      </template>
      <template #header-selection="props">
        <q-checkbox
          v-model="props.selected"
          :disable="busy || loading || !allowed"
          aria-label="Select all requests"
        />
      </template>
      <template #body-selection="props">
        <q-checkbox
          v-model="props.selected"
          :disable="busy || loading || !allowed"
          :aria-label="`Select RFV ${props.row.rfvnum}`"
        />
      </template>
      <template #body-cell-actions="props">
        <q-td :props="props" class="action-td"
          ><div v-if="props.row.status === 'pending'" class="action-cell">
            <button
              type="button"
              class="row-action-btn row-action-btn--approve"
              aria-label="Approve request"
              :disabled="busy || loading || !allowed"
              @click="decide(props.row, 'approved')"
            >
              <q-icon name="done" /><q-tooltip
                content-class="bg-grey-9 text-white"
                :offset="[5, 5]"
                >Approve</q-tooltip
              >
            </button>
            <button
              type="button"
              class="row-action-btn row-action-btn--disapprove"
              aria-label="Disapprove request"
              :disabled="busy || loading || !allowed"
              @click="decide(props.row, 'disapproved')"
            >
              <q-icon name="close" /><q-tooltip
                content-class="bg-grey-9 text-white"
                :offset="[5, 5]"
                >Disapprove</q-tooltip
              >
            </button>
          </div></q-td
        >
      </template>
    </q-table>
  </PageContainer>
</template>

<style scoped src="../JV/styles/jv-approval-requests.css"></style>
