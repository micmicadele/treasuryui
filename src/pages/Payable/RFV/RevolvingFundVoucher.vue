<script setup lang="ts">
import PageTitle from "src/components/PageTitle.vue";
import PageWrapper from "src/components/PageWrapper.vue";
import { computed, onMounted, ref, watch } from "vue";
import { useReportStore } from "src/stores/reports-store/reports-store";
import { useAuthStore } from "src/stores/auth-user/auth-store";
import { useQuasar } from "quasar";
import { columns } from "./constants/columns";
import LoadingComponent from "src/components/LoadingComponent.vue";
import { redirect } from "./constants/route-name";

const $q = useQuasar();
const authStore = useAuthStore();
const brCode = ref(null);
const rfvNumber = ref("");
const alNumber = ref("");
const rrfNumber = ref("");
const reportStore = useReportStore();
const branches = ref([]);
const brSelect = ref();
const brCodeError = ref(false);
const loading = ref(true);
const rows = ref([]);
const filter = ref("");
const loadingPrint = ref(false);
const dateTo = ref("");
const dateFrom = ref("");
const vatable = ref(false);
let initialRows = [];
const routeTo = redirect();

const getBranches = async () => {
  const current_user = await authStore.getSessionStorage();
  const response = await reportStore.getBranches(current_user.EmpId);
  branches.value = response;
  return response;
};

const newRFV = async () => {
  const response = await reportStore.newRfv(brCode.value);
  return response;
};
const updateVat = async (rfvNumber, vatable) => {
  const response = await reportStore.updateVat(rfvNumber, vatable);
  return response;
};
const filteredRows = computed(() => {
  if (!filter.value) return rows.value;
  return rows.value.filter((row) =>
    String(row.rfvnum).toLowerCase().includes(filter.value.toLowerCase())
  );
});
const printRfv = async (row) => {
  $q.dialog({
    title: "Confirm Action",
    message: `Are you sure you want to print this Official Receipt?`,
    cancel: true,
    persistent: true,
    ok: {
      push: true,
      label: "Yes",
      color: "green",
    },
  }).onOk(async () => {
    try {
      loadingPrint.value = true; // start loading

      const blob = await reportStore.printRfv(row.rfvnum, row.brcode);
      const fileURL = URL.createObjectURL(blob);
      window.open(fileURL, "_blank");
    } catch (error) {
      console.error("Error printing RFV:", error);
      $q.notify({
        type: "negative",
        message: "Failed to print RFV",
      });
    } finally {
      loadingPrint.value = false; // stop loading AFTER print
    }
  });
};
watch(
  [brCode, dateFrom, dateTo],
  async ([newBrCode, newDateFrom, newDateTo]) => {
    if (!newBrCode && !newDateFrom && !newDateTo) {
      rows.value = [...initialRows];
      return;
    }

    loading.value = true;
    try {
      console.log(newDateFrom, newDateTo);

      rows.value = await reportStore.fetchAllData(
        newBrCode,
        newDateFrom,
        newDateTo
      );
    } catch (err) {
      console.error("Error fetching filtered data:", err);
      rows.value = [];
    } finally {
      loading.value = false;
    }
  }
);
onMounted(async () => {
  await getBranches();
  initialRows = await reportStore.fetchAllData();
  rows.value = [...initialRows];
  loading.value = false;
});
</script>

<template>
  <PageWrapper>
    <PageTitle />
    <q-table
      class="my-sticky-header-column-table"
      style="height: 550px"
      :dense="$q.screen.lt.md"
      :rows="filteredRows"
      :columns="columns"
      row-key="id"
      :filter="filter"
      :loading="loading"
      :rows-per-page-options="[20, 30, 40, 50]"
      no-data-label="No Records Available."
    >
      <template v-slot:top>
        <div class="row items-center justify-between full-width">
          <!-- Left: New Button -->
          <q-btn
            dense
            flat
            icon="add"
            label="New RFV"
            color="green"
            @click="routeTo.add_page()"
          >
            <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
              New Revolving Fund Voucher
            </q-tooltip>
          </q-btn>

          <!-- Right: Search + Filter -->
          <div class="row items-center q-gutter-sm">
            <!-- Search -->
            <q-input
              dense
              debounce="300"
              placeholder="Search RFV Number"
              outlined
              v-model="filter"
              style="max-width: 250px"
            >
              <template v-slot:append>
                <q-icon name="search" />
              </template>
            </q-input>

            <!-- Filter Button -->
            <q-btn round dense flat icon="filter_list" color="primary">
              <q-menu anchor="bottom right" self="top right">
                <q-card style="min-width: 250px">
                  <q-card-section class="q-gutter-sm">
                    <!-- Branch Code -->
                    <q-select
                      dense
                      outlined
                      clearable
                      v-model="brCode"
                      :options="branches"
                      option-value="branch_code"
                      option-label="branch_location"
                      emit-value
                      map-options
                      label="Select Branch"
                      :null-value="null"
                    />

                    <!-- Date From -->
                    <q-input
                      clearable
                      dense
                      outlined
                      v-model="dateFrom"
                      mask="####-##-##"
                      placeholder="Date From"
                    >
                      <template v-slot:append>
                        <q-icon name="event" class="cursor-pointer">
                          <q-popup-proxy
                            transition-show="scale"
                            transition-hide="scale"
                          >
                            <q-date v-model="dateFrom" mask="YYYY-MM-DD" />
                          </q-popup-proxy>
                        </q-icon>
                      </template>
                    </q-input>

                    <!-- Date To -->
                    <q-input
                      clearable
                      dense
                      outlined
                      v-model="dateTo"
                      mask="####-##-##"
                      placeholder="Date To"
                    >
                      <template v-slot:append>
                        <q-icon name="event" class="cursor-pointer">
                          <q-popup-proxy
                            transition-show="scale"
                            transition-hide="scale"
                          >
                            <q-date v-model="dateTo" mask="YYYY-MM-DD" />
                          </q-popup-proxy>
                        </q-icon>
                      </template>
                    </q-input>
                  </q-card-section>
                  <q-separator />
                </q-card>
              </q-menu>
            </q-btn>
          </div>
        </div>
      </template>

      <template v-slot:body-cell-actions="props">
        <q-td align="left">
          <q-toggle
            color="pink"
            :model-value="!!Number(props.row.vatable)"
            @update:model-value="
              (val) => {
                props.row.vatable = val ? 1 : 0;
                updateVat(props.row.rfvnum, props.row.vatable);
              }
            "
          >
            <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
              Vatable
            </q-tooltip>
          </q-toggle>

          <q-btn
            color="black"
            icon="print"
            dense
            flat
            @click="printRfv(props.row)"
          >
            <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
              Print RFV
            </q-tooltip>
          </q-btn>
        </q-td>
      </template>
    </q-table>
    <LoadingComponent :isSubmitting="loadingPrint" />
  </PageWrapper>
</template>
