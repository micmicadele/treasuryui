<script setup lang="ts">
import PageTitle from "src/components/PageTitle.vue";
import PageWrapper from "src/components/PageWrapper.vue";
import { onMounted, ref } from "vue";
import { useReportStore } from "src/stores/reports-store/reports-store";
import { useAuthStore } from "src/stores/auth-user/auth-store";
import { useQuasar } from "quasar";
import { columns } from "../Reports/constants/columns";

const $q = useQuasar();
const authStore = useAuthStore();
const brCode = ref("");
const rfvNumber = ref("");
const alNumber = ref("");
const rrfNumber = ref("");
const reportStore = useReportStore();
const branches = ref([]);
const brSelect = ref();
const brCodeError = ref(false);
const loading = ref(true);
const rows = ref([]);
const allData = ref([]);
const filter = ref("");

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
const printRfv = async () => {
  const blob = await reportStore.printRfv(rrfNumber.value, brCode.value);
  const fileURL = URL.createObjectURL(blob);
  window.open(fileURL, "_blank");
};
onMounted(async () => {
  await getBranches();
  rows.value = allData.value = await useReportStore().fetchAllData();
  loading.value = false;
  console.log(allData.value);
});

const handleClick = (nextAction) => {
  if (!brCode.value) {
    brCodeError.value = true;
    brSelect.value && brSelect.value.focus();
    $q.notify({
      message: "Please select a branch",
      type: "negative",
    });
    return;
  }
  if (rrfNumber.value == "") {
    $q.notify({
      message: "Please enter valid RFV number",
      type: "negative",
    });
  }
  brCodeError.value = false;
  if (nextAction == "newRFV" && rfvNumber.value != "") {
    newRFV();
  } else if (nextAction == "printRfv") {
    printRfv();
  }
};
</script>

<template>
  <PageWrapper>
    <PageTitle />
    <q-table
      class="my-sticky-header-column-table"
      style="height: 550px"
      :dense="$q.screen.lt.md"
      :rows="rows"
      :columns="columns"
      row-key="name"
      :filter="filter"
      :loading="loading"
      :rows-per-page-options="[20, 30, 40, 50]"
      no-data-label="No Records Available."
    ></q-table>
    <q-card flat bordered class="q-pa-md q-mb-md">
      <div class="row items-center q-gutter-sm">
        <div class="col-auto">
          <q-select
            dense
            outlined
            clearable
            label="Branch"
            v-model="brCode"
            :options="branches"
            ref="brSelect"
            :error="brCodeError"
            option-value="branch_code"
            option-label="branch_location"
            emit-value
            map-options
            style="min-width: 400px; font-size: 13px"
            @update:model-value="
              (val) => {
                const selected = branches.find((b) => b.branch_code === val);
                brCode = selected?.branch_code || '';
              }
            "
          />
        </div>

        <div class="col-auto">
          <q-input
            readonly
            dense
            outlined
            v-model="brCode"
            label="BrCode"
            style="width: 100px; height: 60px; font-size: 13px"
          />
        </div>
      </div>

      <!-- RFV-->
      <!-- <div class="row items-center q-gutter-sm q-mt-sm">
        <div class="col-auto">
          <q-input
            dense
            outlined
            v-model="rfvNumber"
            label="RFV Number"
            style="width: 300px; font-size: 13px"
          />
        </div>
        <div class="row q-gutter-sm q-mt-md">
          <div class="col-auto">
            <q-btn
              label="NEW RFV"
              color="primary"
              dense
              @click="() => handleClick('newRFV')"
            />
          </div>
          <div class="col-auto">
            <q-btn label="EDIT RFV" color="primary" dense />
          </div>
          <div class="col-auto">
            <q-btn label="EDIT AL" color="primary" dense />
          </div>
        </div>
      </div> -->

      <!-- CEHCK -->
      <!-- <div class="row q-gutter-sm q-mt-md">
        <div class="col-auto">
          <q-btn label="CANCEL CHECH" color="primary" dense />
        </div>
        <div class="col-auto">
          <q-btn label="PRINT CHECK" color="primary" dense />
        </div>
        <div class="col-auto">
          <q-btn label="RELEASE CHECK" color="primary" dense />
        </div>
        <div class="col-auto">
          <q-btn label="NEW CHECK" color="primary" dense />
        </div>
      </div> -->

      <!-- AL-->
      <!-- <div class="row q-gutter-sm q-mt-md">
        <div class="col-auto">
          <q-input
            dense
            outlined
            v-model="alNumber"
            label="RFV/AL Number"
            style="width: 300px; font-size: 13px"
          />
        </div>
        <div class="col-auto">
          <q-btn label="NEW AL" color="primary" dense />
        </div>
        <div class="col-auto">
          <q-btn label="EDIT AL" color="primary" dense />
        </div>
        <div class="col-auto">
          <q-btn label="CANCEL AL" color="primary" dense />
        </div>
      </div> -->
      <!-- RRF-->
      <div class="row q-gutter-sm q-mt-md">
        <div class="col-auto">
          <q-input
            dense
            outlined
            v-model="rrfNumber"
            label="RFV/RRF/AL Number"
            style="width: 300px; font-size: 13px"
          />
        </div>
        <div class="col-auto">
          <q-btn
            label="PRINT RFV"
            color="primary"
            dense
            @click="handleClick('printRfv')"
          />
        </div>
        <div class="col-auto">
          <q-btn label="PRINT RRF" color="primary" dense />
        </div>
        <div class="col-auto">
          <q-btn label="PRINT AL" color="primary" dense />
        </div>
      </div>
    </q-card>
  </PageWrapper>
</template>
