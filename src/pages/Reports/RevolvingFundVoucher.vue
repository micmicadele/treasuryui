<script setup lang="ts">
import PageTitle from "src/components/PageTitle.vue";
import PageWrapper from "src/components/PageWrapper.vue";
import { computed, onMounted, ref, watch } from "vue";
import { useReportStore } from "src/stores/reports-store/reports-store";
import { useAuthStore } from "src/stores/auth-user/auth-store";
import { useQuasar } from "quasar";
import { columns } from "../Reports/constants/columns";
import LoadingComponent from "src/components/LoadingComponent.vue";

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
let initialRows = [];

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
        <div class="row items-center q-gutter-md">
          <!-- Search RFV Number -->
          <q-input
            dense
            debounce="300"
            placeholder="Search RFV Number"
            outlined
            v-model="filter"
          >
            <template v-slot:append>
              <q-icon name="search" />
            </template>
          </q-input>

          <!-- Branch Code Select -->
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
            style="min-width: 200px"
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
                <q-popup-proxy transition-show="scale" transition-hide="scale">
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
                <q-popup-proxy transition-show="scale" transition-hide="scale">
                  <q-date v-model="dateTo" mask="YYYY-MM-DD" />
                </q-popup-proxy>
              </q-icon>
            </template>
          </q-input>
        </div>
      </template>

      <template v-slot:body-cell-actions="props">
        <q-td align="left">
          <q-btn
            color="black"
            icon="print"
            dense
            flat
            no-data-label="No Records Available."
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
<style lang="sass">
.my-sticky-header-column-table
  /* height or max-height is important */
  height: 600px

  /* specifying max-width so the example can
    highlight the sticky column on any browser window */
  max-width: 100%

  tr th
    position: sticky
    /* higher than z-index for td below */
    z-index: 2
    /* bg color is important; just specify one */
    background: white


  /* this will be the loading indicator */
  thead tr:last-child th
    /* height of all previous header rows */
    top: 48px
    /* highest z-index */
    z-index: 3
  thead tr:first-child th
    top: 0
    z-index: 1
  tr:first-child th:first-child
    /* highest z-index */
    z-index: 3

  td:first-child
    z-index: 1

  td:first-child, th:first-child
    position: sticky
    left: 0

  /* prevent scrolling behind sticky top row on focus */
  tbody
    /* height of all previous header rows */
    scroll-margin-top: 48px
</style>
