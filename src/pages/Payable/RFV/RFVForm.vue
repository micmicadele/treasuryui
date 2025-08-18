<script setup>
import CardContainer from "src/components/CardContainer.vue";
import { onMounted, ref, toRefs, watch, reactive, computed } from "vue";
import { useNotify } from "src/hooks/useNotify";
import useAuthStore from "src/stores/auth-user/auth-store";
import LoadingComponent from "src/components/LoadingComponent.vue";
import { useQuasar } from "quasar";
import { useReportStore } from "src/stores/reports-store/reports-store";
import { addColumns } from "./constants/columns";
const { warning } = useNotify();

const props = defineProps({
  details: { type: Object, default: () => ({}) },
  action: { type: Function, default: () => {} },
  label: { type: String, default: "Save" },
});

const reportStore = useReportStore();
const signatories = [ref];
const { details } = toRefs(props);
const $q = useQuasar();
const loading = ref(false);
const authStore = useAuthStore();
const bankDetails = ref([]);
const payToList = ref([]);
const paidToList = ref([]);
const filteredPayTo = ref([]);
const filteredPaidTo = ref([]);
const acctDetails = ref([]);
const filteredAcctDetails = ref([]);
const tableData = ref([]);

const totalDebit = computed(() =>
  tableData.value.reduce((acc, curr) => acc + Number(curr.Debit || 0), 0)
);

const totalCredit = computed(() =>
  tableData.value.reduce((acc, curr) => acc + Number(curr.Credit || 0), 0)
);

watch(details.value.Accounts, (val) => {
  console.log("val", val);
});

watch(totalDebit, (val) => {
  details.value.totalDebit = val;
});

watch(totalCredit, (val) => {
  details.value.totalCredit = val;
});
///Accounts
const newAccount = reactive({
  Gross: "",
  Debit: "",
  Credit: "",
  PaidTo: "",
  Tax: "",
  AccountCode: "",
  AccountName: "",
  Particulars: "",
});

const taxOption = ["WC158"];
const particularOptions = [
  "CAPITAL GOODS",
  "GOODS OTHER THAN CAPITAL GOODS",
  "SERVICES",
];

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

  ///Account code
  const acctData = await reportStore.getAccountDetials();
  acctDetails.value = acctData;
  filteredAcctDetails.value = acctData;
  loading.value = false;
  return;
};

const addDetails = () => {
  if (newAccount.Debit && newAccount.Credit) {
    $q.notify({
      type: "negative",
      message: `Please specify if entry is in debit or credit!`,
      position: "top",
    });
    return;
  }
  if (
    !newAccount.Gross ||
    (!newAccount.Debit && !newAccount.Credit) ||
    !newAccount.PaidTo ||
    !newAccount.AccountCode ||
    !newAccount.Particulars ||
    !newAccount.Tax
  ) {
    $q.notify({
      type: "negative",
      message: `Please fill in the required details.`,
      position: "top",
    });
    return;
  }

  const accountEntry = {
    id: tableData.value.length,
    AcctCode: newAccount.AccountCode,
    AcctName: newAccount.AccountName,
    Paidto: newAccount.PaidTo,
    Particulars: newAccount.Particulars,
    Tax: newAccount.Tax,
    Gross: Number(newAccount.Gross),
    Debit: Number(newAccount.Debit),
    Credit: Number(newAccount.Credit),
  };

  tableData.value.push(accountEntry);
  details.value.Accounts.push(accountEntry);

  Object.keys(newAccount).forEach((key) => (newAccount[key] = ""));
};

const fillTable = () => {
  if (!details.value.Accounts || !details.value.Accounts.length) return;

  tableData.value = details.value.Accounts.map((acct, index) => ({
    id: index,
    AcctCode: acct.acctcode || "",
    AcctName: acct.acctname || "",
    Paidto: acct.paidto || "",
    Particulars: acct.details || "",
    Tax: acct.atc_code || "",
    Gross: Number(acct.gross) || 0,
    Debit: Number(acct.debit) || 0,
    Credit: Number(acct.credit) || 0,
  }));
};

const confirmAction = async (action, row) => {
  const detail =
    action === "remove"
      ? "delete this row"
      : action === "save"
      ? "save the changes"
      : action;
  $q.dialog({
    title: "Confirm Action",
    message: `Are you sure you want to ${detail}?`,
    cancel: true,
    persistent: true,
    ok: {
      push: true,
      label: "Yes",
      color: "green",
    },
  }).onOk(async () => {
    switch (action) {
      case "remove":
        loading.value = true;
        removeRow(row);

        loading.value = false;
        break;
      case "save":
        loading.value = true;
        props.action();
        loading.value = false;
        break;
    }
  });
};

const removeRow = (row) => {
  const rowIndex = row.rowIndex;
  if (rowIndex !== undefined) {
    tableData.value.splice(rowIndex, 1);

    if (details.value.Accounts && details.value.Accounts.length > rowIndex) {
      details.value.Accounts.splice(rowIndex, 1);
    }
  }
};

const validateDetailsBeforeSave = () => {
  // Required fields
  if (!details.value.BrCode) {
    $q.notify({ type: "negative", message: "Branch is required" });
    return false;
  }
  if (!details.value.ChkBookName) {
    $q.notify({ type: "negative", message: "Check Book is required" });
    return false;
  }
  if (!details.value.BankName) {
    $q.notify({ type: "negative", message: "Bank is required" });
    return false;
  }
  if (!details.value.PayTo && details.value.Accounts.length === 0) {
    $q.notify({
      type: "negative",
      message: "You must select a Pay To or add Accounts",
    });
    return false;
  }

  return true;
};

const resetForm = () => {
  const today = new Date().toISOString().split("T")[0];

  Object.assign(details.value, {
    BrCode: "",
    Date: today,
    CheckNumber: "",
    CheckDate: today,
    Total: 0,
    ChkBookCode: "",
    ChkBookName: "",
    BankName: "",
    CvNumber: "",
    TIN: "",
    VAT: 0.12,
    Vatable: 0,
    preparedby: "",
    checkedby: "",
    approvedby: "",
    auditedby: "",
    totalDebit: 0,
    totalCredit: 0,
    Description: "",
    Accounts: [],
    PayTo: "",
  });

  tableData.value = [];
};

const getSignatories = async () => {
  const signatories = await reportStore.getSignatories(details.value.BrCode);
  details.value.preparedby = signatories.data.preparedby || "";
  details.value.checkedby = signatories.data.checkedby || "";
  details.value.auditedby = signatories.data.auditedby || "";
  details.value.approvedby = signatories.data.approvedby || "";
  details.value.preparedbyPos = signatories.data.preparedpos || "";
  details.value.checkedbyPos = signatories.data.checkedpos || "";
  details.value.auditedbyPos = signatories.data.auditedpos || "";
  details.value.approvedbyPos = signatories.data.approvedpos || "";
  return signatories;
};
const getBankDetails = async () => {
  const response = await reportStore.getBankDetails(details.value.BrCode);
  bankDetails.value = response;
};
const getPayTo = async () => {
  const response = await reportStore.getPayTo();
  payToList.value = response;
  paidToList.value = response;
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
const filterPaidTo = (val, update) => {
  if (val === "") {
    update(() => {
      filteredPaidTo.value = paidToList.value;
    });
    return;
  }
  update(() => {
    const needle = val.toLowerCase();
    filteredPaidTo.value = paidToList.value.filter(
      (option) =>
        option.RegName.toLowerCase().includes(needle) ||
        option.TIN1.toLowerCase().includes(needle)
    );
  });
};
watch(
  () => details.value.PayTo,
  (newVal) => {
    const selected = payToList.value.find((p) => p.RegName === newVal);
    if (selected) {
      console.log(selected.TIN);
      console.log(selected.RegName);

      details.value.TIN = selected.TIN;
    } else {
      details.value.TIN = "";
    }
  }
);
watch(
  () => newAccount.AccountCode,
  (newVal) => {
    const selected = acctDetails.value.find(
      (acc) => acc.cde.trim() === newVal?.trim()
    );
    if (selected) {
      newAccount.AccountName = selected.nme.trim();
    } else {
      newAccount.AccountName = "";
    }
  }
);

function filterAcct(val, update) {
  update(() => {
    if (!acctDetails.value) {
      filteredAcctDetails.value = [];
      return;
    }
    if (!val) {
      filteredAcctDetails.value = acctDetails.value;
    } else {
      const needle = val.toLowerCase();
      filteredAcctDetails.value = acctDetails.value.filter(
        (item) =>
          item.cde.toLowerCase().includes(needle) ||
          item.nme.toLowerCase().includes(needle)
      );
    }
  });
}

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

    const selected = initValues.branches.dump.find(
      (b) => b.label === newVal || b.value === newVal
    );

    if (selected) {
      details.value.ChkBookCode = selected.value;
      details.value.ChkBookName = selected.label;
    }
  }
);

watch(
  () => [details.value.BankName, details.value.BrCode],
  async ([bankName, brCode]) => {
    if (!bankName || !brCode) {
      details.value.CheckNumber = "";
      return;
    }

    try {
      const res = await getCheckNumber(bankName, brCode);
      details.value.CheckNumber = res.checkNum || "";
    } catch (err) {
      console.error("Failed to fetch check number:", err);
      details.value.CheckNumber = "";
    }
  }
);
onMounted(async () => {
  getDetails();
  getPayTo();
  fillTable();
  filteredAcctDetails.value = acctDetails.value || [];
  const today = new Date();
  details.value.Date = today.toISOString().split("T")[0];
  details.value.CheckDate = today.toISOString().split("T")[0];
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
          class="col-xs-4 col-md-4 q-pa-sm"
          label="Choose Check Book"
          outlined
          :clearable="true"
          :use-input="true"
          :input-debounce="300"
          @filter="
            (val, update, abort) => filterFn(val, update, abort, 'branches')
          "
          options-value="label"
          options-label="label"
          emit-value
          map-options
          hide-selected
          fill-input
          :options="initValues.branches.main"
          v-model="details.ChkBookName"
        />
        <q-select
          class="col-xs-4 col-md-2 q-pa-sm"
          label="BrCode"
          outlined
          :options="[details.ChkBookCode]"
          :disable="true"
          v-model="details.ChkBookCode"
        />
        <q-select
          class="col-xs-4 col-md-6 q-pa-sm"
          label="Pay To"
          outlined
          clearable
          use-input
          input-debounce="0"
          option-label="RegName"
          option-value="RegName"
          emit-value
          map-options
          :options="filteredPayTo"
          @filter="filterPayTo"
          v-model="details.PayTo"
        />
      </div>
      <div class="row">
        <q-input
          class="col-xs-2 col-sm-2 q-pa-sm"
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
          class="col-xs-4 col-md-2 q-pa-sm"
          type="date"
          label="Check Date"
          outlined
          v-model="details.CheckDate"
        />
        <q-input
          class="col-xs-4 col-sm-6 q-pa-sm"
          label="Description"
          outlined
          v-model="details.Description"
        />
        <q-input
          class="col-xs-4 col-sm-2 q-pa-sm"
          label="Total"
          outlined
          readonly
          mask="0.00"
          v-model="details.Total"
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
        <q-select
          class="col-xs-6 col-md-6 q-pa-sm"
          label="Paid To"
          outlined
          clearable
          use-input
          input-debounce="0"
          option-label="RegName"
          option-value="RegName"
          emit-value
          map-options
          :options="filteredPaidTo"
          @filter="filterPaidTo"
          v-model="newAccount.PaidTo"
        />

        <q-select
          class="col-xs-6 col-md-6 q-pa-sm"
          label="Account Code"
          outlined
          clearable
          use-input
          input-debounce="0"
          option-label="cde"
          option-value="cde"
          emit-value
          map-options
          @filter="filterAcct"
          :options="filteredAcctDetails"
          v-model="newAccount.AccountCode"
        />
        <q-input
          class="col-xs-6 col-md-6 q-pa-sm"
          outlined
          :key="i"
          readonly=""
          v-model="newAccount.AccountName"
          label="Account Name"
        />

        <q-select
          class="col-xs-6 col-sm-4 q-pa-sm"
          label="Particulars"
          outlined
          use-input
          fill-input
          hide-selected
          :clearable="true"
          input-debounce="0"
          v-model="newAccount.Particulars"
          :options="particularOptions"
        />
        <q-select
          class="col-xs-6 col-sm-2 q-pa-sm"
          label="Tax"
          outlined
          use-input
          fill-input
          hide-selected
          :clearable="true"
          input-debounce="0"
          :options="taxOption"
          v-model="newAccount.Tax"
        />
      </div>
      <div class="row">
        <q-input
          class="col-xs-6 col-sm-4 q-pa-sm"
          label="Gross"
          outlined
          type="number"
          v-model.number="newAccount.Gross"
          @input="
            newAccount.Gross = newAccount.Gross?.toString().replace(
              /[^0-9.]/g,
              ''
            )
          "
        />
        <q-input
          class="col-xs-6 col-sm-4 q-pa-sm"
          label="Debit"
          outlined
          type="number"
          v-model.number="newAccount.Debit"
          @input="
            newAccount.Debit = newAccount.Debit?.toString().replace(
              /[^0-9.]/g,
              ''
            )
          "
        />
        <q-input
          class="col-xs-6 col-sm-4 q-pa-sm"
          label="Credit"
          outlined
          type="number"
          v-model.number="newAccount.Credit"
          @input="
            newAccount.Credit = newAccount.Credit?.toString().replace(
              /[^0-9.]/g,
              ''
            )
          "
        />
      </div>
      <div class="col-xs-12 col-sm-2 q-pa-sm flex justify-end">
        <q-btn color="primary" icon="add" @click="addDetails" />
      </div>

      <q-table
        flat
        bordered
        :columns="addColumns"
        row-key="id"
        :rows="tableData"
        :rows-per-page-options="[5, 10, 20, 50]"
        :rows-per-page="10"
      >
        <template v-slot:body-cell-actions="props">
          <q-td align="left">
            <q-btn
              color="red"
              icon="delete"
              dense
              flat
              @click="confirmAction('remove', props)"
            >
              <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
                delete row
              </q-tooltip>
            </q-btn>
          </q-td>
        </template>

        <template v-slot:bottom>
          <div class="row q-pa-sm items-center justify-end full-width">
            <div class="text-weight-bold q-mr-md">TOTAL</div>
            <q-input
              v-model="totalDebit"
              readonly
              label="Total Debit"
              outlined
              dense
              style="width: 100px; text-align: right"
              class="q-mr-sm text-weight-bold"
            />
            <q-input
              v-model="totalCredit"
              readonly
              label="Total Credit"
              outlined
              dense
              style="width: 100px; text-align: right"
              class="q-mr-sm text-weight-bold"
            />
          </div>
        </template>
      </q-table>
    </q-form>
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
    <div class="col-xs-12 col-sm-2 q-pa-sm flex justify-end">
      <q-btn
        color="primary"
        icon="save"
        label="Save"
        @click="confirmAction('save')"
      />
    </div>
  </CardContainer>
</template>
