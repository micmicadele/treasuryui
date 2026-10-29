<script setup>
import PageTitle from "src/components/PageTitle.vue";
import PageWrapper from "src/components/PageWrapper.vue";
import { ref, onMounted, computed } from "vue";
import LoadingComponent from "src/components/LoadingComponent.vue";
import { redirect } from "./constants/route-name";
import { useRoute } from "vue-router";
import { useQuasar } from "quasar";
import CardContainer from "src/components/CardContainer.vue";
import { accountCol, replenishCol } from "./constants/columns";
import { useLibraryStore } from "src/stores/library-store/library-store";
import { useReportStore } from "src/stores/Payables/rfv-store";
import useAuthStore from "src/stores/auth-user/auth-store";

const reportStore = useReportStore();
const authStore = useAuthStore();
const $q = useQuasar();
const { dashboard_page } = redirect();
const route = useRoute();
const routeTo = redirect();
const loading = ref(false);
const rfvs = ref([]);
const selected = ref([]);
const selectedRfvs = ref([]);
const selectedBack = ref([]);

const filterSelected = ref("");
const filterAvailable = ref("");

const accountDetails = ref([]);
const Employee = ref([]);
const allEmployees = ref([]);
const checkedby = ref("");
const preparedby = ref("");
const notedby = ref("");
const brcode = ref("");
const checkedbypos = ref("");
const preparedbypos = ref("");
const notedbypos = ref("");
const accounts = ref({
  rfvNum: "",
  total: "",
  paidTo: "",
  description: "",
});
const { getEmployees } = useLibraryStore();

const fetchDetails = async () => {
  loading.value = true;

  try {
    const response = await reportStore.replenishRFV(brcode.value);

    if (response) {
      rfvs.value = response.rfv;
    }
  } catch (err) {
    console.error("Failed to fetch RFV details:", err);
  } finally {
    loading.value = false;
  }
};

const getSignatories = async () => {
  try {
    Employee.value = await getEmployees();
    allEmployees.value = Employee.value;

    const currentUser = authStore.getSessionStorage();
    preparedby.value = currentUser?.wname || "";
    preparedbypos.value = currentUser?.Positn || "";

    const signatories = await reportStore.getSignatories(brcode.value);
    checkedby.value = signatories.data.checkedby || "";
    notedby.value = signatories.data.approvedby || "";

    checkedbypos.value = signatories.data.checkedpos || "";
    notedbypos.value = signatories.data.approvedpos || "";
  } catch (error) {
    console.error("Error fetching signatories:", error);
    $q.notify({
      type: "negative",
      message: "Failed to fetch signatories.",
    });
  }
};
const handleRFVRequest = async (actionType) => {
  loading.value = true;
  try {
    const formData = {
      type: actionType,
      brcode: brcode.value,

      description: accounts.value.description,
      total: accounts.value.total,
      paidTo: accounts.value.paidTo,
      preparedby: preparedby.value,
      preparedpos: preparedbypos.value,
      checkedby: checkedby.value,
      checkedpos: checkedbypos.value,
      notedby: notedby.value,
      notedpos: notedbypos.value,
      details: accountDetails.value,
      selectedRFV: selected.value,
    };

    const response = await reportStore.handleRFV(formData);
    if (response.status === 200) {
      $q.notify({
        type: "positive",
        message: response.data.message,
      });
    }
  } catch (error) {
  } finally {
    loading.value = false;
  }
};

const editData = async () => {
  loading.value = true;

  const editDetails = { ...props.row, brcode: brcode.value };

  routeTo.edit_page(editDetails);
  loading.value = false;
};

const confirmAction = async (action, props) => {
  if (
    // accounts.value &&
    // accountDetails.value?.length === 0 &&
    selected.value.length === 0 &&
    action != "EDIT"
  ) {
    $q.notify({ message: "Please select rfv ", type: "negative" });
    return;
  } else {
    $q.dialog({
      title: "Confirm Action",
      message: `Are you sure you want to ${action} this RFV?`,
      cancel: true,
      persistent: true,
      ok: {
        push: true,
        label: "Yes",
        color: "green",
      },
    }).onOk(async () => {
      switch (action) {
        case "POST":
          handleRFVRequest("POST");
          break;
        case "EDIT":
          editData();
        case "VIEW":
          handleRFVRequest("VIEW");
          break;
      }
    });
  }
};
// Filtering for search
const filteredRfvs = computed(() => {
  if (!filterAvailable.value) return rfvs.value;
  return rfvs.value.filter(
    (row) =>
      row.rfvnum
        .toString()
        .toLowerCase()
        .includes(filterAvailable.value.toLowerCase()) ||
      row.rfvdate
        .toString()
        .toLowerCase()
        .includes(filterAvailable.value.toLowerCase())
  );
});
const filterEmpFn = (val, update) => {
  if (val === "") {
    update(() => {
      Employee.value = allEmployees.value;
    });
    return;
  }

  update(() => {
    const needle = val.toLowerCase();
    Employee.value = allEmployees.value.filter((e) =>
      e.wname.toLowerCase().includes(needle)
    );
  });
};
const filteredSelected = computed(() => {
  if (!filterSelected.value) return selected.value;
  return selected.value.filter(
    (row) =>
      row.rfvnum
        .toString()
        .toLowerCase()
        .includes(filterSelected.value.toLowerCase()) ||
      row.rfvdate
        .toString()
        .toLowerCase()
        .includes(filterSelected.value.toLowerCase())
  );
});

// Move functions
const moveSelected = () => {
  selected.value.push(...selectedRfvs.value);

  rfvs.value = rfvs.value.filter(
    (item) => !selectedRfvs.value.some((sel) => sel.rfvnum === item.rfvnum)
  );

  selectedRfvs.value = [];
};

const moveSelectedBack = () => {
  rfvs.value.push(...selectedBack.value);

  selected.value = selected.value.filter(
    (item) => !selectedBack.value.some((sel) => sel.rfvnum === item.rfvnum)
  );

  selectedBack.value = [];
};
const onRowClick = (evt, row, index) => {
  fetchAccounts(row);
};
const onSelectionChange = (selectedRows) => {
  if (selectedRows.length) {
    const latestRow = selectedRows[selectedRows.length - 1];
    fetchAccounts(latestRow);
  } else {
    accounts.value.rfvNum = "";
    accounts.value.description = "";
    accounts.value.total = "";
    accounts.value.paidTo = "";
    accountDetails.value = [];
  }
};

const fetchAccounts = async (row) => {
  const payload = {
    ...row,
    brcode: brcode.value,
  };
  const response = await reportStore.fetchAccount(payload);

  if (response) {
    accounts.value.rfvNum = response.rfvnum || "";
    accounts.value.total = Number(response.total || 0).toFixed(2);
    accounts.value.paidTo = response.paidto || "";
    accounts.value.description = response.descrip || "";
    accountDetails.value = response.body;
  }
};
onMounted(() => {
  brcode.value = route.params.brcode;
  fetchDetails();
  getSignatories();
});
</script>

<template>
  <PageWrapper>
    <div class="flex justify-between items-center q-mb-md">
      <div class="flex items-center">
        <q-btn
          dense
          flat
          round
          color="green"
          icon="arrow_back"
          class="q-pa-sm q-mr-sm"
          @click="dashboard_page()"
        />
        <PageTitle />
      </div>
    </div>

    <CardContainer>
      <div style="display: flex; gap: 16px; height: 400px; overflow-x: auto">
        <!-- Left Table -->
        <div
          style="
            flex: 1;
            display: flex;
            flex-direction: column;
            border: 1px solid #e0e0e0;
            border-radius: 4px;
          "
        >
          <!-- Sticky Title -->
          <div
            class="q-pa-sm bg-grey-3"
            style="
              position: sticky;
              top: 0;
              z-index: 10;
              display: flex;
              align-items: center;
              justify-content: space-between;
              gap: 8px;
            "
          >
            <q-input
              dense
              outlined
              debounce="300"
              v-model="filterAvailable"
              placeholder="Search"
              clearable
              style="width: 150px"
            >
              <template v-slot:append>
                <q-icon name="search" />
              </template>
            </q-input>

            <div
              class="text-center text-weight-bold q-pa-sm bg-grey-3"
              style="position: sticky; top: 0; z-index: 10"
            >
              TO BE REPLENISHED
            </div>
            <q-btn
              icon="arrow_forward"
              color="primary"
              :disable="selectedRfvs.length === 0"
              @click="moveSelected"
              dense
            >
              <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
                Move All to Selected
              </q-tooltip>
            </q-btn>
          </div>
          <!-- Scrollable Table -->
          <div style="flex: 1; overflow-y: auto">
            <q-table
              :rows="filteredRfvs"
              :columns="replenishCol"
              row-key="rfvnum"
              flat
              bordered
              square
              hide-bottom
              v-model:selected="selectedRfvs"
              selection="multiple"
              no-data-label="No RFVs found"
              :pagination="{ rowsPerPage: 0 }"
              @update:selected="onSelectionChange"
              class="q-mb-md"
              virtual-scroll
            >
              <template v-slot:body-cell-actions="props">
                <q-td>
                  <div class="flex items-center gap-1">
                    <!-- Edit Button -->
                    <q-btn
                      color="black"
                      icon="edit"
                      dense
                      flat
                      @click="confirmAction('EDIT', props)"
                    >
                      <q-tooltip
                        content-class="bg-grey-9 text-white"
                        :offset="[5, 5]"
                      >
                        Add check to RFV
                      </q-tooltip>
                    </q-btn>

                    <!-- Yellow Info Icon (only if missing chknumber) -->
                    <q-icon
                      v-if="!props.row.chknumber"
                      name="warning"
                      color="yellow"
                      size="sm"
                      class="cursor-pointer"
                    >
                      <q-tooltip
                        content-class="bg-yellow-8 text-black"
                        :offset="[5, 5]"
                      >
                        RFV does not have a check. Edit this RFV first before
                        posting.
                      </q-tooltip>
                    </q-icon>
                  </div>
                </q-td>
              </template>
              <template v-slot:top>
                <div
                  class="row items-center justify-between q-pa-sm"
                  style="width: 100%"
                ></div>
              </template>
            </q-table>
          </div>
        </div>

        <!-- Right Table -->
        <div
          style="
            flex: 1;
            display: flex;
            flex-direction: column;
            border: 1px solid #e0e0e0;
            border-radius: 4px;
          "
        >
          <!-- Sticky Title -->
          <div
            class="q-pa-sm bg-grey-3"
            style="
              position: sticky;
              top: 0;
              z-index: 10;
              display: flex;
              align-items: center;
              justify-content: space-between;
              gap: 8px;
            "
          >
            <q-btn
              icon="arrow_back"
              color="primary"
              :disable="selectedBack.length === 0"
              @click="moveSelectedBack"
              dense
            >
              <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
                Move All Back
              </q-tooltip>
            </q-btn>
            <!-- Title -->
            <div
              class="text-center text-weight-bold q-pa-sm bg-grey-3"
              style="position: sticky; top: 0; z-index: 10"
            >
              SELECTED
            </div>

            <!-- Move Back Button -->

            <!-- Search Input -->
            <q-input
              dense
              outlined
              debounce="300"
              v-model="filterSelected"
              placeholder="Search"
              clearable
              style="width: 150px"
            >
              <template v-slot:append>
                <q-icon name="search" />
              </template>
            </q-input>
          </div>

          <!-- Scrollable Table -->
          <div style="flex: 1; overflow-y: auto">
            <q-table
              :rows="filteredSelected"
              :columns="replenishCol"
              row-key="rfvnum"
              flat
              bordered
              square
              hide-bottom
              v-model:selected="selectedBack"
              selection="multiple"
              no-data-label="No RFVs selected"
              :pagination="{ rowsPerPage: 0 }"
              @row-click="onRowClick"
              @update:selected="onSelectionChange"
            >
              <template v-slot:body-cell-actions="props">
                <q-td>
                  <div class="flex items-center gap-1">
                    <!-- Edit Button -->
                    <q-btn
                      color="black"
                      icon="edit"
                      dense
                      flat
                      @click="confirmAction('EDIT', props)"
                    >
                      <q-tooltip
                        content-class="bg-grey-9 text-white"
                        :offset="[5, 5]"
                      >
                        Add check to RFV
                      </q-tooltip>
                    </q-btn>

                    <!-- Yellow Info Icon (only if missing chknumber) -->
                    <q-icon
                      v-if="!props.row.chknumber"
                      name="warning"
                      color="yellow"
                      size="sm"
                      class="cursor-pointer"
                    >
                      <q-tooltip
                        content-class="bg-yellow-8 text-black"
                        :offset="[5, 5]"
                      >
                        RFV does not have a check. Edit this RFV first before
                        posting.
                      </q-tooltip>
                    </q-icon>
                  </div>
                </q-td>
              </template>

              <template v-slot:top>
                <div
                  class="row items-center justify-between q-pa-sm"
                  style="width: 100%"
                ></div>
              </template>
            </q-table>
          </div>
        </div>
      </div>
    </CardContainer>
    <CardContainer>
      <p class="col-sm-12 col-md-12 q-ml-md q-pt-md text-bold">Accounts</p>
      <div class="row">
        <q-input
          class="col-xs-4 col-sm-2 q-pa-sm"
          label="RFV Number"
          outlined
          v-model="accounts.rfvNum"
          readonly
        />
        <q-input
          class="col-xs-4 col-sm-2 q-pa-sm"
          label="Total"
          step="0.01"
          type="number"
          v-model="accounts.total"
          readonly
          outlined
        />
        <q-input
          class="col-xs-4 col-sm-3 q-pa-sm"
          label="Paid To"
          v-model="accounts.paidTo"
          outlined
          readonly
        />
        <q-input
          class="col-xs-4 col-sm-5 q-pa-sm"
          label="Description"
          outlined
          v-model="accounts.description"
          readonly
          input-style="white-space: nowrap; overflow-x: auto;"
        >
          <q-tooltip max-width="300px">
            {{ accounts.description }}
          </q-tooltip>
        </q-input>
      </div>

      <q-table
        flat
        hide-bottom
        bordered
        :columns="accountCol"
        :rows="accountDetails"
        :loading="loading"
        :rows-per-page-options="[0]"
        :pagination="{ rowsPerPage: 0 }"
        class="q-mt-md q-mb-xl"
      >
      </q-table>
      <div class="row justify-end q-gutter-sm q-mt-md">
        <q-btn color="primary" label="VIEW" @click="confirmAction('VIEW')">
          <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
            View
          </q-tooltip>
        </q-btn>

        <q-btn color="primary" label="POST" @click="confirmAction('POST')">
          <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
            Post
          </q-tooltip>
        </q-btn>
      </div>

      <p class="col-sm-12 col-md-12 q-ml-md q-pt-md text-bold">Signatories</p>
      <div class="row">
        <q-select
          class="col-xs-12 col-md-4 q-px-sm q-py-md"
          label="Prepared By"
          outlined
          use-input
          hide-selected
          fill-input
          :options="Employee"
          option-label="wname"
          option-value="wname"
          emit-value
          v-model="preparedby"
          @filter="filterEmpFn"
          :hint="preparedbypos"
          @update:model-value="
            (val) => {
              if (!val) {
                preparedbypos = '';
              } else {
                const emp = Employee.find((e) => e.wname === val);
                preparedbypos = emp?.Positn ?? '';
              }
            }
          "
        />
        <q-select
          class="col-xs-12 col-md-4 q-px-sm q-py-md"
          label="Checked By"
          :options="Employee"
          v-model="checkedby"
          option-label="wname"
          option-value="wname"
          :hint="checkedbypos"
          @filter="filterEmpFn"
          outlined
          use-input
          hide-selected
          fill-input
          emit-value
          @update:model-value="
            (val) => {
              if (!val) {
                checkedbypos = '';
              } else {
                const emp = Employee.find((e) => e.wname === val);
                checkedbypos = emp?.Positn ?? '';
              }
            }
          "
        />
        <q-select
          class="col-xs-12 col-md-4 q-px-sm q-py-md"
          label="Noted By"
          v-model="notedby"
          :options="Employee"
          option-label="wname"
          option-value="wname"
          :hint="notedbypos"
          @filter="filterEmpFn"
          outlined
          use-input
          emit-value
          hide-selected
          fill-input
          @update:model-value="
            (val) => {
              if (!val) {
                notedbypos = '';
              } else {
                const emp = Employee.find((e) => e.wname === val);
                notedbypos = emp?.Positn ?? '';
              }
            }
          "
        />
      </div>
    </CardContainer>
    <LoadingComponent v-if="loading" :isSubmitting="loading" />
  </PageWrapper>
</template>
