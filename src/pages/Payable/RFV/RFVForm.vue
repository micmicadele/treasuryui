<script setup>
import CardContainer from "src/components/CardContainer.vue";
import { onMounted, ref, toRefs, watch, reactive } from "vue";
import { useNotify } from "src/hooks/useNotify";
import useAuthStore from "src/stores/auth-user/auth-store";
import LoadingComponent from "src/components/LoadingComponent.vue";
import { useQuasar } from "quasar";
import { useReportStore } from "src/stores/reports-store/reports-store";
const { warning } = useNotify();
const props = defineProps({
  details: {
    type: Object,
    required: true,
  },
  action: {
    type: Function,
    required: true,
  },
});
const reportStore = useReportStore();
const signatories = [ref];
const { details } = toRefs(props);
const $q = useQuasar();
const loading = ref(false);
const authStore = useAuthStore();
const bankDetails = ref([]);
const payToList = ref([]);
const filteredPayTo = ref([]);
const initValues = reactive({
  branches: {
    main: [],
    dump: [],
  },
  coa: {
    main: [],
    dump: [],
  },
});
const getDetails = async () => {
  loading.value = true;
  const branches = await authStore.fetchBranchAccess();
  initValues["branches"].main = initValues["branches"].dump = branches;
  loading.value = false;
  return;
};

const getSignatories = async () => {
  const signatories = await reportStore.getSignatories(details.value.BrCode);
  details.value.preparedby = signatories.data.preparedby || "";
  details.value.checkedby = signatories.data.checkedby || "";
  details.value.auditedby = signatories.data.auditedby || "";
  details.value.approvedby = signatories.data.approvedby || "";
  return signatories;
};
const getBankDetails = async () => {
  const response = await reportStore.getBankDetails(details.value.BrCode);
  bankDetails.value = response;
};
const getPayTo = async () => {
  const response = await reportStore.getPayTo();
  payToList.value = response;
  filteredPayTo.value = response;
  return response;
};
const getCheckNumber = async (BankName, brcode) => {
  const response = await reportStore.getCheckNumber(BankName, brcode);
  return response;
};
const filterPayTo = (val, update) => {
  if (val === "") {
    update(() => {
      filteredPayTo.value = payToList.value;
    });
    return;
  }
  update(() => {
    const needle = val.toLowerCase();
    filteredPayTo.value = payToList.value.filter(
      (option) =>
        option.RegName.toLowerCase().includes(needle) ||
        option.TIN1.toLowerCase().includes(needle)
    );
  });
};

watch(
  () => details.value.PayTo,
  (newVal) => {
    const selected = payToList.value.find((p) => p.TIN === newVal);
    if (selected) {
      details.value.TIN = selected.TIN;
    } else {
      details.value.TIN = "";
    }
  }
);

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

watch(
  () => details.value.BrCode,
  (newVal) => {
    if (!newVal) {
      details.value.Accounts = [];
      details.value.RefDoc = "";
      details.value.BankName = null;
      bankDetails.value = [];
      return;
    }

    getSignatories(details.value.BrCode);
    getBankDetails(details.value.BrCode);
  }
);

watch(
  () => details.value.ChkBookName,
  (newVal) => {
    if (!newVal) {
      details.value.ChkBookCode = "";
      return;
    }

    // Find the branch/checkbook object that matches the selected name
    const selected = initValues.branches.dump.find(
      (b) => b.label === newVal || b.value === newVal
    );

    if (selected) {
      details.value.ChkBookCode = selected.value; // or selected.code if you have a different property
    }
  }
);
watch(
  () => details.value.BankName,
  (newVal) => {
    getCheckNumber(newVal, details.value.BrCode);
    console.log(newVal);
  }
);
onMounted(async () => {
  getDetails();
  getPayTo();
  const today = new Date();
  details.value.Date = today.toISOString().split("T")[0];
});
</script>
<template>
  <CardContainer>
    <q-form class="q-gutter-md" @submit.prevent>
      <div class="flex justify-between items-center">
        <div class="flex items-center">
          <p class="text-subtitle1 text-bold">Revolving Fund Voucher</p>
        </div>
      </div>
      <div class="row">
        <q-select
          class="col-xs-6 col-md-4 q-pa-sm"
          label="Branch Name"
          outlined
          :clearable="true"
          :use-input="true"
          :input-debounce="300"
          @filter="
            (val, update, abort) => filterFn(val, update, abort, 'branches')
          "
          options-value="value"
          options-label="label"
          emit-value
          map-options
          hide-selected
          fill-input
          :options="initValues.branches.main"
          v-model="details.BrCode"
        />
        <q-select
          class="col-xs-6 col-md-4 q-pa-sm"
          label="Branch Code"
          outlined
          :options="[details.BrCode]"
          :disable="true"
          v-model="details.BrCode"
        />
        <q-input
          class="col-xs-12 col-md-4 q-pa-sm"
          type="date"
          label="Date"
          outlined
          v-model="details.Date"
          readonly
        />
      </div>
      <div class="row">
        <q-select
          class="col-xs-6 col-md-6 q-pa-sm"
          label="Choose Check Book"
          outlined
          :clearable="true"
          :use-input="true"
          :input-debounce="300"
          @filter="
            (val, update, abort) => filterFn(val, update, abort, 'branches')
          "
          options-value="value"
          options-label="label"
          emit-value
          map-options
          hide-selected
          fill-input
          :options="initValues.branches.main"
          v-model="details.ChkBookName"
        />
        <q-select
          class="col-xs-6 col-sm-2 q-pa-sm"
          label="BrCode"
          outlined
          :options="[details.ChkBookCode]"
          :disable="true"
          v-model="details.ChkBookCode"
        />
        <q-select
          class="col-xs-4 col-md-4 q-pa-sm"
          label="Pay To"
          outlined
          clearable
          use-input
          input-debounce="0"
          option-label="RegName"
          option-value="TIN"
          emit-value
          map-options
          :options="filteredPayTo"
          @filter="filterPayTo"
          v-model="details.PayTo"
        />
      </div>
      <div class="row">
        <q-input
          class="col-xs-4 col-sm-2 q-pa-sm"
          label="TIN"
          outlined
          readonly
          v-model="details.TIN"
        />
        <q-select
          class="col-xs-6 col-md-4 q-pa-sm"
          label="Bank Information"
          outlined
          :clearable="true"
          :use-input="true"
          :input-debounce="300"
          options-value="value"
          options-label="label"
          emit-value
          map-options
          hide-selected
          :rules="[
            (val) => !!details.BrCode || 'Please select a branch first',
            (val) => !!val || 'Bank selection is required',
          ]"
          fill-input
          :options="bankDetails"
          v-model="details.BankName"
        />
        <q-input
          class="col-xs-4 col-md-2 q-pa-sm"
          label="CV Number"
          placeholder="###-######"
          outlined
          v-model="details.CvNumber"
        />

        <q-input
          class="col-xs-4 col-sm- q-pa-sm"
          label="CheckNumber"
          outlined
          readonly
          v-model="details.CheckNumber"
        />
      </div>
      <div class="row">
        <q-input
          class="col-xs-6 col-md-4 q-pa-sm"
          type="date"
          label="Check Date"
          outlined
          v-model="details.Date"
        />
        <q-input
          class="col-xs-4 col-sm-4 q-pa-sm"
          label="Description"
          outlined
          v-model="details.description"
        />
        <q-input
          class="col-xs-4 col-sm-2 q-pa-sm"
          label="Total"
          outlined
          readonly
          v-model="details.total"
        />
        <q-toggle
          class="col-xs-4 col-sm-2 q-pa-sm"
          label="Vatable"
          v-model="details.Vatable"
          :true-value="1"
          :false-value="0"
          color="primary"
          @update:model-value="
            (val) => {
              details.Vatable = val ? 1 : 0;
              updateVat(props.row.rfvnum, props.row.vatable);
            }
          "
        />
      </div>
    </q-form>
  </CardContainer>
  <CardContainer>
    <q-form class="q-gutter-md" @submit.prevent>
      <div class="row">
        <q-input
          class="col-xs-4 col-md-4 q-pa-sm"
          label="Paid To"
          outlined
          v-model="details.PaidTo"
          readonly
        />
        <q-input
          class="col-xs-4 col-md-4 q-pa-sm"
          label="Account Code"
          outlined
          v-model="details.CheckNumber"
        />
        <q-input
          class="col-xs-4 col-md-4 q-pa-sm"
          label="Account Name"
          outlined
          v-model="details.CheckNumber"
        />
      </div>
      <div class="row">
        <q-input
          class="col-xs-6 col-sm-4 q-pa-sm"
          label="Particulars"
          outlined
          v-model="details.CheckNumber"
        />
        <q-input
          class="col-xs-6 col-sm-2 q-pa-sm"
          label="Tax"
          outlined
          v-model="details.CheckNumber"
        />
        <q-input
          class="col-xs-6 col-sm-2 q-pa-sm"
          label="Gross"
          outlined
          v-model="details.PaidTo"
          readonly
        />
        <q-input
          class="col-xs-6 col-sm-2 q-pa-sm"
          label="Debit"
          outlined
          v-model="details.CheckNumber"
        />
        <q-input
          class="col-xs-6 col-sm-2 q-pa-sm"
          label="Credit"
          outlined
          v-model="details.CheckNumber"
        /></div
    ></q-form>
  </CardContainer>
  <CardContainer>
    <div class="row">
      <q-input
        class="col-xs-6 col-sm-6 q-pa-sm"
        label="Prepared By"
        outlined
        v-model="details.preparedby"
        readonly
      />

      <q-input
        class="col-xs-6 col-sm-6 q-pa-sm"
        label="Checked By"
        outlined
        v-model="details.checkedby"
        readonly
      />

      <q-input
        class="col-xs-6 col-sm-6 q-pa-sm"
        label="Approved By"
        outlined
        v-model="details.approvedby"
        readonly
      />

      <q-input
        class="col-xs-6 col-sm-6 q-pa-sm"
        label="Audited By"
        outlined
        v-model="details.auditedby"
        readonly
      />
    </div>
  </CardContainer>
</template>
