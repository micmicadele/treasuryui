<script setup>
import { useQuasar } from "quasar";
import { useNotify } from "src/hooks/useNotify";
import { onMounted, reactive, ref, toRefs } from "vue";
import { useAuthStore } from "src/stores/auth-user/auth-store";
import { printPopUp } from "src/hooks/printUtility";
import { useAOEStore } from "src/stores/Payables/AOE/aoe-store";
import LoadingComponent from "src/components/LoadingComponent.vue";

const { fetchData, submitForm, printReport } = useAOEStore();
const { warning } = useNotify();

const authStore = useAuthStore();

const $q = useQuasar();

const initValues = reactive({
  loading: false,
  branches: {
    main: [],
    dump: [],
  },
  formData: { brcode: "", account: "", cutoff: "" },
});

const print = async (type) => {
  const formData = {
    ...initValues.formData,
  };

  console.log(formData);
  initValues.loading = true;

  try {
    const response = await printReport(formData, type);

    await printPopUp(
      `${formData.brcode}-${formData.account}|${formData.cutoff}`,
      response
    );
  } catch (error) {
    warning(
      error?.response?.data?.message || "No data found, printing was cancelled."
    );
  }

  initValues.loading = false;
  return;
};

const getDetails = async () => {
  initValues.loading = true;
  const branches = await authStore.fetchBranchAccess();
  initValues["branches"].main = initValues["branches"].dump = branches;
  initValues.loading = false;
  return;
};

const filterFn = (val, update, abort, type) => {
  update(() => {
    const needle = val.toLocaleLowerCase();

    initValues[type].main = initValues[type].dump.filter(
      (v) =>
        v.label.toString().toLocaleLowerCase().indexOf(needle) > -1 ||
        v.value.toString().toLocaleLowerCase().indexOf(needle) > -1
    );
  });
};

const confirmAction = (action, type) => {
  $q.dialog({
    title: "Confirm Action",
    message: `Are you sure?`,
    cancel: true,
    persistent: true,
    ok: {
      push: true,
      label: "Yes",
      color: "green",
    },
  }).onOk(async () => {
    switch (action) {
      case "print":
        await print(type);
        break;
    }
  });
};

onMounted(() => {
  getDetails();
});

//print report
</script>

<template>
  <div class="row q-pa-md">
    <q-select
      class="col-xs-12 col-md-4 q-px-sm"
      label="Select Branch"
      outlined
      clearable
      :use-input="true"
      :input-debounce="300"
      v-model="initValues.formData.brcode"
      @filter="(val, update, abort) => filterFn(val, update, abort, 'branches')"
      option-value="value"
      option-label="label"
      emit-value
      map-options
      hide-selected
      fill-input
      :options="initValues.branches.main"
    />
    <q-select
      class="col-xs-12 col-md-4 q-px-sm"
      label="Select Advances Type"
      outlined
      v-model="initValues.formData.account"
      clearable
      :use-input="true"
      :input-debounce="300"
      option-value="value"
      option-label="label"
      emit-value
      map-options
      hide-selected
      fill-input
      :options="[
        { label: 'Advances to Officers and Employees', value: '100 300' },
        { label: 'Advances From Retirement Fund', value: '100 1100-07' },
        { label: 'Other Advances', value: '100 500-09' },
      ]"
    />
    <q-input
      class="col-xs-12 col-md-4 q-px-sm"
      outlined
      v-model="initValues.formData.cutoff"
      label="Cutoff Date"
      readonly
    >
      <template v-slot:append>
        <q-icon name="calendar_month" class="cursor-pointer">
          <q-popup-proxy cover transition-show="scale" transition-hide="scale">
            <q-date v-model="initValues.formData.cutoff" mask="YYYY-MM-DD">
              <div class="row items-center justify-end">
                <q-btn v-close-popup label="Close" color="primary" flat />
              </div>
            </q-date>
          </q-popup-proxy>
        </q-icon>
      </template>
    </q-input>
  </div>
  <div align="right" class="q-mx-md">
    <q-btn
      icon="print"
      label="Print"
      color="primary"
      @click="confirmAction('print', 'working-paper')"
    ></q-btn>
  </div>

  <LoadingComponent :isSubmitting="initValues.loading" />
</template>
