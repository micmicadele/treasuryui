<script setup>
import CardContainer from "src/components/CardContainer.vue";
import { onMounted, ref, toRefs, watch, reactive, computed } from "vue";
import { useNotify } from "src/hooks/useNotify";
import useAuthStore from "src/stores/auth-user/auth-store";
import LoadingComponent from "src/components/LoadingComponent.vue";
import { useQuasar } from "quasar";
import { useReportStore } from "src/stores/rfv-store/rfv-store";
import { addColumns } from "./constants/columns";
import { useLibraryStore } from "src/stores/library-store/library-store";
import SelectFilter from "src/components/QForms/SelectFilter.vue";
const { warning } = useNotify();
const Employee = ref([]);
const allEmployees = ref([]);
const { getEmployees } = useLibraryStore();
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
const totaldebit = computed(() =>
  tableData.value.reduce((acc, curr) => acc + (Number(curr.debit) || 0), 0)
);

const totalcredit = computed(() =>
  tableData.value.reduce((acc, curr) => acc + (Number(curr.credit) || 0), 0)
);
const total = computed(() => totaldebit.value + totalcredit.value);

watch(totaldebit, (val) => {
  details.value.totaldebit = val;
  details.value.total = val;
});

watch(totalcredit, (val) => {
  details.value.totalcredit = val;
  details.value.total = val;
});
watch(total, (val) => {
  details.value.total = val;
});
watch(
  details.value.total,
  (val) => {
    details.value.total = val;
  },
  { immediate: true }
);
const computedTotal = computed(() => {
  return totaldebit.value + totalcredit.value;
});

watch(computedTotal, (val) => {
  details.value.total = val;
});

///Accounts
const newAccount = reactive({
  gross: "",
  debit: "",
  credit: "",
  paidto: "",
  atc_code: "",
  accountcode: "",
  accountname: "",
  particulars: "",
});

const taxOption = ["WC158", "WI160", "WC140", "WI140"];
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
  if (newAccount.debit && newAccount.credit) {
    $q.notify({
      type: "negative",
      message: `Please specify if entry is in debit or credit!`,
      position: "top",
    });
    return;
  }
  if (
    !newAccount.gross ||
    (!newAccount.debit && !newAccount.credit) ||
    !newAccount.paidto ||
    !newAccount.accountcode ||
    !newAccount.particulars ||
    !newAccount.atc_code
  ) {
    $q.notify({
      type: "negative",
      message: `Please fill in the required details.`,
      position: "top",
    });
    return;
  }

  const accountEntry = {
    acctcode: newAccount.accountcode,
    acctname: newAccount.accountname,
    paidto: newAccount.paidto,
    particulars: newAccount.particulars,
    atc_code: newAccount.atc_code,
    gross: Number(newAccount.gross),
    debit: Number(newAccount.debit),
    credit: Number(newAccount.credit),
  };

  tableData.value.push(accountEntry);
  details.value.Accounts.push(accountEntry);

  Object.keys(newAccount).forEach((key) => (newAccount[key] = ""));
};

const fillTable = () => {
  if (!details.value.Accounts || !details.value.Accounts.length) return;

  tableData.value = details.value.Accounts.map((acct, index) => ({
    acctcode: acct.acctcode || "",
    acctname: acct.acctname || "",
    paidto: acct.paidto || "",
    particulars: acct.details || "",
    atc_code: acct.atc_code || "",
    gross: Number(acct.gross) || 0,
    debit: Number(acct.debit) || 0,
    credit: Number(acct.credit) || 0,
  }));

  if (details.value.payto && payToList.value.length) {
    const selected = payToList.value.find(
      (p) => p.RegName === details.value.payto
    );

    if (selected) {
      details.value.tin = selected.TIN || selected.TIN1 || "";
    }
  }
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
        props.action(details);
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
  if (!details.value.brcode) {
    $q.notify({ type: "negative", message: "Branch is required" });
    return false;
  }
  if (!details.value.chkbookname) {
    $q.notify({ type: "negative", message: "Check Book is required" });
    return false;
  }
  if (!details.value.bankname) {
    $q.notify({ type: "negative", message: "Bank is required" });
    return false;
  }
  if (!details.value.payto && details.value.Accounts.length === 0) {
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
    brcode: "",
    rfvdate: today,
    chknumber: "",
    chkdate: today,
    total: 0,
    chkbookcode: "",
    chkbookname: "",
    bankname: "",
    cvnumber: "",
    tin: "",
    vatable: 0,
    preparedby: "",
    preparedbypos: "",
    checkedby: "",
    checkedbypos: "",
    approvedby: "",
    approvedbypos: "",
    auditedby: "",
    auditedbypos: "",
    totaldebit: 0,
    totalcredit: 0,
    description: "",
    Accounts: [],
    payto: "",
  });

  tableData.value = [];
};

const getSignatories = async () => {
  if (props.label != "Update") {
    const current_user = await authStore.getSessionStorage();
    details.value.preparedby = current_user.wname;
    details.value.preparedbypos = current_user.Positn;
    Employee.value = await getEmployees();
    allEmployees.value = Employee.value;
  }

  const signatories = await reportStore.getSignatories(details.value.brcode);
  if (props.label === "Update") {
    details.value.preparedby = signatories.data.preparedby || "";
    details.value.preparedbypos = signatories.data.preparedpos || "";
  }

  details.value.checkedby = signatories.data.checkedby || "";
  details.value.auditedby = signatories.data.auditedby || "";
  details.value.approvedby = signatories.data.approvedby || "";

  details.value.checkedbypos = signatories.data.checkedpos || "";
  details.value.auditedbypos = signatories.data.auditedpos || "";
  details.value.approvedbypos = signatories.data.approvedpos || "";
  return signatories;
};
const getBankDetails = async () => {
  const response = await reportStore.getBankDetails(details.value.brcode);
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
  () => details.value.payto,
  (newVal) => {
    const selected = payToList.value.find((p) => p.RegName === newVal);
    if (selected) {
      details.value.tin = selected.TIN;
    } else {
      details.value.tin = "";
    }
  }
);
watch(
  () => newAccount.accountcode,
  (newVal) => {
    console.log("newval", newVal);

    const selected = acctDetails.value.find(
      (acc) => acc.cde.trim() === newVal?.trim()
    );
    if (selected) {
      newAccount.accountname = selected.nme.trim();
    } else {
      newAccount.accountname = "";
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

watch(
  () => details.value.brcode,
  (newVal) => {
    if (!newVal) {
      details.value.Accounts = [];
      details.value.bankname = null;
      bankDetails.value = [];
      return;
    }

    getSignatories(details.value.brcode);
    getBankDetails(details.value.brcode);
  }
);

watch(
  () => details.value.chkbookname,
  (newVal) => {
    if (!newVal) {
      details.value.chkbookcode = "";
      return;
    }

    const selected = initValues.branches.dump.find(
      (b) => b.label === newVal || b.value === newVal
    );

    if (selected) {
      details.value.chkbookcode = selected.value;
      details.value.chkbookname = selected.label;
    }
  }
);

watch(
  () => [details.value.bankname, details.value.brcode],
  async ([bankName, brCode]) => {
    if (!bankName || !brCode) {
      details.value.chknumber = "";
      return;
    }

    try {
      const res = await getCheckNumber(bankName, brCode);
      details.value.chknumber = res.checkNum || "";
    } catch (err) {
      console.error("Failed to fetch check number:", err);
      details.value.chknumber = "";
    }
  }
);
onMounted(async () => {
  getDetails();
  getPayTo();
  fillTable();
  filteredAcctDetails.value = acctDetails.value || [];
  const today = new Date();
  if (!details.value.rfvdate) {
    details.value.rfvdate = today.toISOString().split("T")[0];
  } else if (!details.value.chkdate) {
    details.value.chkdate = today.toISOString().split("T")[0];
  } else if (details.value.idnum) {
    details.value.tin = details.value.idnum;
  }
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
          v-model="details.brcode"
        />
        <q-select
          class="col-xs-6 col-md-4 q-pa-sm"
          label="Branch Code"
          outlined
          :options="[details.brcode]"
          :disable="true"
          v-model="details.brcode"
        />
        <q-input
          class="col-xs-12 col-md-4 q-pa-sm"
          type="date"
          label="Date"
          outlined
          v-model="details.rfvdate"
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
          v-model="details.chkbookname"
        />
        <q-select
          class="col-xs-4 col-md-2 q-pa-sm"
          label="BrCode"
          outlined
          :options="[details.chkbookname]"
          :disable="true"
          v-model="details.chkbookcode"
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
          v-model="details.payto"
        />
      </div>
      <div class="row">
        <q-input
          class="col-xs-2 col-sm-2 q-pa-sm"
          label="TIN"
          outlined
          readonly
          v-model="details.tin"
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
          v-model="details.bankname"
        />
        <q-input
          class="col-xs-4 col-md-2 q-pa-sm"
          label="CV Number"
          placeholder="###-######"
          outlined
          v-model="details.cvnumber"
        />

        <q-input
          class="col-xs-4 col-sm- q-pa-sm"
          label="CheckNumber"
          outlined
          readonly
          v-model="details.chknumber"
        />
      </div>
      <div class="row">
        <q-input
          class="col-xs-4 col-md-2 q-pa-sm"
          type="date"
          label="Check Date"
          outlined
          v-model="details.chkdate"
        />
        <q-input
          class="col-xs-4 col-sm-6 q-pa-sm"
          label="Description"
          outlined
          v-model="details.description"
        />
        <q-input
          class="col-xs-4 col-sm-2 q-pa-sm"
          label="Total"
          outlined
          readonly
          v-model="total"
        />
        <q-toggle
          class="col-xs-4 col-sm-2 q-pa-sm"
          label="Vatable"
          v-model="details.vatable"
          :true-value="1"
          :false-value="0"
          color="primary"
          @update:model-value="
            (val) => {
              details.vatable = val ? 1 : 0;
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
          v-model="newAccount.paidto"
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
          v-model="newAccount.accountcode"
        />
        <q-input
          class="col-xs-6 col-md-6 q-pa-sm"
          outlined
          readonly=""
          v-model="newAccount.accountname"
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
          v-model="newAccount.particulars"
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
          v-model="newAccount.atc_code"
        />
      </div>
      <div class="row">
        <q-input
          class="col-xs-6 col-sm-4 q-pa-sm"
          label="Gross"
          outlined
          type="number"
          v-model.number="newAccount.gross"
          @input="
            newAccount.gross = newAccount.gross
              ?.toString()
              .replace(/[^0-9.]/g, '')
          "
        />
        <q-input
          class="col-xs-6 col-sm-4 q-pa-sm"
          label="Debit"
          outlined
          type="number"
          v-model.number="newAccount.debit"
          @input="
            newAccount.debit = newAccount.debit
              ?.toString()
              .replace(/[^0-9.]/g, '')
          "
        />
        <q-input
          class="col-xs-6 col-sm-4 q-pa-sm"
          label="Credit"
          outlined
          type="number"
          v-model.number="newAccount.credit"
          @input="
            newAccount.credit = newAccount.credit
              ?.toString()
              .replace(/[^0-9.]/g, '')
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
              v-model="totaldebit"
              readonly
              label="Total Debit"
              outlined
              dense
              style="width: 100px; text-align: right"
              class="q-mr-sm text-weight-bold"
            />
            <q-input
              v-model="totalcredit"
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

      <q-select
        class="col-xs-6 col-sm-6 q-pa-sm"
        label="Checked By"
        outlined
        v-model="details.checkedby"
        :options="Employee"
        option-label="wname"
        option-value="wname"
        use-input
        hide-selected
        fill-input
        input-debounce="200"
        @filter="filterEmpFn"
        emit-value
        map-options
      />

      <q-select
        class="col-xs-6 col-sm-6 q-pa-sm"
        label="Approved By"
        outlined
        hide-selected
        v-model="details.approvedby"
        :options="Employee"
        option-label="wname"
        option-value="wname"
        use-input
        fill-input
        input-debounce="200"
        @filter="filterEmpFn"
        emit-value
        map-options
      />

      <q-select
        class="col-xs-6 col-sm-6 q-pa-sm"
        label="Audited By"
        outlined
        hide-selected
        v-model="details.auditedby"
        :options="Employee"
        option-label="wname"
        option-value="wname"
        use-input
        fill-input
        input-debounce="200"
        @filter="filterEmpFn"
        emit-value
        map-options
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
