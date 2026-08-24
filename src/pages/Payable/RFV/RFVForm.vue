<script setup>
import CardContainer from "src/components/CardContainer.vue";
import { onMounted, ref, toRefs, watch, reactive, computed } from "vue";
import { useNotify } from "src/hooks/useNotify";
import useAuthStore from "src/stores/auth-user/auth-store";
import { useQuasar } from "quasar";
import { useReportStore } from "src/stores/Payables/rfv-store";
import { addColumns } from "./constants/columns";
import { useLibraryStore } from "src/stores/library-store/library-store";
import { useLibrariesStore } from "src/stores/Utils/libraries/libraries-store";
import { formatNumber } from "src/hooks/useDataManipulation";
import { useDVStore } from "src/stores/Payables/DV/dv-store";
import LoadingComponent from "src/components/LoadingComponent.vue";
import VariousPayeePopup from "./components/VariousPayeePopup.vue";

const { warning, danger } = useNotify();
const Employee = ref([]);
const allEmployees = ref([]);
const { getEmployees } = useLibraryStore();
const { fetchLibrary } = useLibrariesStore();
const { fetchData } = useDVStore();

const props = defineProps({
  details: { type: Object, default: () => ({}) },
  action: { type: Function, default: () => {} },
  label: { type: String, default: "Save" },
});

const reportStore = useReportStore();
const { updateVat } = reportStore;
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
const VARIOUS_PAYEE = "VARIOUS";
const VARIOUS_TIN = "xxx";

const dialog = reactive({
  show: false,
  type: "",
  brcode: details.value.brcode,
  rfvnum: details.value.rfvnum,
  data: { payees: details.value.payees || [] },
});

const totals = computed(() => {
  const debitSum = details.value.Accounts?.reduce(
    (acc, r) => acc + (Number(r.debit) || 0),
    0
  );
  const creditSum = details.value.Accounts?.reduce(
    (acc, r) => acc + (Number(r.credit) || 0),
    0
  );
  const grossSum = details.value.Accounts?.reduce(
    (acc, r) => acc + (Number(r.gross) || 0),
    0
  );

  const rfvAmount = ((debitSum || creditSum) ?? 0).toFixed(2);

  return {
    debit: (debitSum ?? 0).toFixed(2),
    credit: (creditSum ?? 0).toFixed(2),
    gross: (grossSum ?? 0).toFixed(2),
    total: rfvAmount,
  };
});

const isVariousPayee = (value) =>
  String(value || "")
    .trim()
    .toUpperCase() === VARIOUS_PAYEE;

const openVariousPayeePopup = () => {
  dialog.show = true;
  dialog.type = "payee";
};

const toggleVariousPaidTo = () => {
  newAccount.paidto = isVariousPayee(newAccount.paidto) ? "" : VARIOUS_PAYEE;
};

const samePayeeEntries = (left = [], right = []) =>
  JSON.stringify(left || []) === JSON.stringify(right || []);

watch(totals, (val) => {
  details.value.totaldebit = val.debit;
  details.value.totalcredit = val.credit;
  details.value.totalgross = val.gross;
  details.value.total = val.total;

  const with_rfv_entry = details.value.Accounts.find(
    (p) => p.acctname === "REVOLVING FUND"
  );

  if (with_rfv_entry) {
    details.value.rfvamount = Number(
      with_rfv_entry.debit || with_rfv_entry.credit || 0
    ).toFixed(2);
    return;
  }
  details.value.rfvamount = Number(
    String(val?.total || 0).replace(/,/g, "")
  ).toFixed(2);
});

const formatDecimal = (val) => {
  if (val === null || val === undefined || val === "") return null;
  return parseFloat(val).toFixed(2); // always 2 decimal places
};
const autoTax = (val) => {
  const gross = parseFloat(val);
  if (isNaN(gross)) {
    newAccount.gross = 0;
    return;
  }
  newAccount.gross = Number(gross.toFixed(2));
  if (newAccount.accountcode.trim() === "100 500-01") {
    const tax = gross / 1.12;

    newAccount.debit = Number((gross - tax).toFixed(2));
  }
};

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

// const taxOption = ["WC158", "WI160", "WC140", "WI140"];
let taxOption = [];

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

const withLoading = async (fn) => {
  loading.value = true;
  try {
    return await fn();
  } finally {
    loading.value = false;
  }
};

const getDetails = async () => {
  const branches = await authStore.fetchBranchAccess();
  initValues["branches"].main = initValues["branches"].dump = branches;
  loading.value = false;

  ///Account code
  // const acctData = await reportStore.getAccountDetials();
  // acctDetails.value = acctData;
  // filteredAcctDetails.value = acctData;
  return;
};

// accounts
const getAccounts = async () => {
  try {
    console.log(details.value);
    if (details.value.brcode) {
      const res = await fetchLibrary(
        { brcode: details.value.brcode },
        "accounts"
      );

      const { data: FetchedData } = res;

      acctDetails.value = FetchedData;
      filteredAcctDetails.value = FetchedData;
    }
  } catch (e) {
    acctDetails.value = filteredAcctDetails.value = [];
  }

  loading.value = false;
};

const addDetails = () => {
  if (newAccount.debit && newAccount.credit) {
    $q.notify({
      type: "negative",
      message: `Please specify if entry is in debit or credit!`,
      position: "bottom",
    });
    return;
  }
  if ((!newAccount.debit && !newAccount.credit) || !newAccount.accountcode) {
    $q.notify({
      type: "negative",
      message: `Please fill in the required details.`,
      position: "bottom",
    });
    return;
  }

  if (!details.value.tableData) details.value.tableData = [];
  if (!details.value.Accounts) details.value.Accounts = [];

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

  details.value.tableData.push(accountEntry);
  details.value.Accounts.push(accountEntry);

  Object.keys(newAccount).forEach((key) => (newAccount[key] = ""));
};

const fillTable = async () => {
  if (!details.value.Accounts || !details.value.Accounts.length) return;

  details.value.tableData = details.value.Accounts.map((acct, index) => ({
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
    } else if (isVariousPayee(details.value.payto)) {
      details.value.tin = VARIOUS_TIN;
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
        if (validateDetailsBeforeSave()) {
          await withLoading(async () => {
            await props.action(details);
          });
        }
        break;
    }
  });
};

const removeRow = (row) => {
  const rowIndex = row.rowIndex;
  const tableData = details.value.tableData || [];
  const accounts = details.value.Accounts || [];

  if (rowIndex !== undefined) {
    tableData.splice(rowIndex, 1);
    accounts.splice(rowIndex, 1);

    details.value.tableData = [...tableData];
    details.value.Accounts = [...accounts];
  }
};

const validateDetailsBeforeSave = () => {
  if (details.value.Accounts.length <= 0) {
    $q.notify({
      type: "negative",
      message: "Please enter account details",
    });
    return false;
  }
  if (details.value.totaldebit != details.value.totalcredit) {
    $q.notify({
      type: "negative",
      message:
        "The total Debit and Credit amounts must be equal. Please review your entries.",
    });
    return false;
  }
  // Required fields
  if (!details.value.brcode) {
    $q.notify({ type: "negative", message: "Branch is required" });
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

const getSignatories = async () => {
  Employee.value = await getEmployees();
  allEmployees.value = Employee.value;
  var current_user = "";
  if (props.label != "Update") {
    current_user = await authStore.getSessionStorage();
    details.value.preparedby = current_user.wname;
    details.value.preparedbypos = current_user.Positn;
  }
  const signatories = await reportStore.getSignatories(
    details.value.brcode != "" ? details.value.brcode : current_user.brcode
  );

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
const getBankDetails = async (brcode) => {
  const response = await reportStore.getBankDetails(brcode);
  bankDetails.value = response;
};
const getPayTo = async () => {
  const response = await reportStore.getPayTo();
  payToList.value = response;
  paidToList.value = response;
  filteredPayTo.value = response.slice(0, 20);
  return response;
};
const getCheckNumber = async (BankName, brcode) => {
  if (details.value.type === "Edit") {
    const response = await reportStore.fetchRowData({
      rfvnum: details.value.rfvnum,
      rfvdate: details.value.rfvdate,
      brcode: details.value.brcode,
    });
    ///Use the current Check Number for same bank
    if (response.bankname === details.value.bankname) {
      return response;
    }
  }
  const response = await reportStore.getCheckNumber(BankName, brcode);

  if (response.error) {
    $q.notify({
      type: "warning",
      message: response.error,
    });
  }

  return response;
};
const filterPayTo = (val, update) => {
  if (val === "") {
    update(() => {
      filteredPayTo.value = payToList.value.slice(0, 20);
    });
    return;
  }
  update(() => {
    const needle = val.toLowerCase();
    filteredPayTo.value = payToList.value
      .filter(
        (item) =>
          item.RegName.toLowerCase().includes(needle) ||
          item.TIN.toString().toLowerCase().includes(needle)
      )
      .slice(0, 20);
  });
};
const filterPaidTo = (val, update) => {
  if (val === "") {
    update(() => {
      filteredPaidTo.value = paidToList.value.slice(0, 20);
    });
    return;
  }
  update(() => {
    const needle = val.toLowerCase();
    filteredPaidTo.value = paidToList.value
      .filter(
        (option) =>
          option.RegName.toLowerCase().includes(needle) ||
          option.TIN.toString().toLowerCase().includes(needle)
      )
      .slice(0, 20);
  });
};

watch(
  () => details.value.Accounts,
  (accounts) => {
    const hasTaxAccount = (accounts || []).some((item) =>
      (item?.acctname || "").toUpperCase().includes("WITHHOLDING TAX")
    );

    details.value.vatable = hasTaxAccount ? 1 : 0;
  },
  { deep: true, immediate: true }
);

watch(
  () => details.value.payto,
  (newVal) => {
    const selected = payToList.value.find((p) => p.RegName === newVal);
    if (selected) {
      details.value.tin = selected.TIN || selected.TIN1 || "";
    } else if (isVariousPayee(newVal)) {
      details.value.tin = VARIOUS_TIN;
    } else {
      details.value.tin = "";
    }
  }
);

watch(
  () => dialog.data.payees,
  (newVal) => {
    const normalized = Array.isArray(newVal) ? [...newVal] : [];

    if (!samePayeeEntries(details.value.payees, normalized)) {
      details.value.payees = normalized;
    }

    if (normalized.length > 0) {
      details.value.payto = VARIOUS_PAYEE;
      details.value.tin = VARIOUS_TIN;
    } else if (isVariousPayee(details.value.payto)) {
      details.value.payto = "";
      details.value.tin = "";
    }
  },
  { deep: true, immediate: true }
);

watch(
  () => details.value.payees,
  (newVal) => {
    const normalized = Array.isArray(newVal) ? [...newVal] : [];

    if (!samePayeeEntries(dialog.data.payees, normalized)) {
      dialog.data.payees = normalized;
    }
  },
  { deep: true, immediate: true }
);

watch(
  () => [details.value.brcode, details.value.rfvnum],
  ([brcode, rfvnum]) => {
    dialog.brcode = brcode;
    dialog.rfvnum = rfvnum;
  },
  { immediate: true }
);

watch(
  () => newAccount.paidto,
  (newVal) => {
    const selected = payToList.value.find((p) => p.RegName === newVal);
    if (selected) {
      taxOption = selected.atc_codes;
    } else {
      taxOption = [];
    }
  }
);

watch(
  () => newAccount.accountcode,
  (newVal) => {
    const selected = acctDetails.value.find(
      (acc) => acc.acctcode.trim() === newVal?.trim()
    );
    if (selected) {
      newAccount.accountname = selected.acctname.trim();

      const totalDebit = details.value.tableData?.reduce(
        (a, b) => parseFloat(a) + parseFloat(b.debit),
        0
      );

      const totalCredit = details.value.tableData?.reduce(
        (a, b) => parseFloat(a) + parseFloat(b.credit),
        0
      );

      const acct = selected.acctname.trim();
      if (
        acct.includes("REVOLVING FUND") ||
        acct.includes("VOUCHERS PAYABLE")
      ) {
        newAccount.credit = totalDebit - totalCredit;
        newAccount.debit = 0;
      }
    } else {
      newAccount.accountname = "";
    }
  }
);

const filterAcct = (val, update, abort) => {
  update(() => {
    const needle = val.toLocaleLowerCase();
    filteredAcctDetails.value = acctDetails.value.filter(
      (v) =>
        v.custom_value.toString().toLocaleLowerCase().indexOf(needle) > -1 ||
        v.acctcode.toString().toLocaleLowerCase().indexOf(needle) > -1
    );
  });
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
  async (newVal) => {
    if (newVal) {
      details.value.chkbookname = details.value.brcode;
      await getBankDetails(newVal);
    }
  }
);

watch(
  () => details.value.chkbookname,
  async (newVal) => {
    if (newVal) {
      details.value.chknumber = "";
      details.value.bankname = "";
      await getBankDetails(newVal);
    }
  }
);
watch(
  async () => details.value.brcode,
  async (newVal) => {
    getSignatories();
    if (newVal) {
      ///RFV number
      details.value.rfvnum = await reportStore.latestRfvNum(
        details.value.brcode
      );

      return;
    } else {
      details.value.Accounts = [];
      // details.value.bankname = "";
      // bankDetails.value = [];
    }
  }
);

// watch(
//   () => details.value.chkbookname,
//   async (newVal) => {
//     if (!newVal) {
//       details.value.chkbookcode = "";
//       return;
//     }

//     const selected = initValues.branches.dump.find(
//       (b) => b.label === newVal || b.value === newVal
//     );

//     if (selected) {
//       details.value.chkbookcode = selected.value;
//       details.value.chkbookname = selected.label;
//     }
//   }
// );

watch(
  () => [details.value.bankname, details.value.chkbookname],
  async ([bankName, brCode]) => {
    if (!bankName || !brCode) {
      details.value.chknumber = "";
      return;
    }
    try {
      const res = await getCheckNumber(bankName, brCode);
      details.value.chknumber = res.checkNum || res.chknumber || "";
    } catch (error) {
      details.value.chknumber = "";
    }
  }
);

watch(
  () => newAccount.gross,
  (newVal) => {
    if (newAccount.accountcode == "100 500-01") {
      if (newAccount.atc_code == "") {
        return;
      }

      var lef = newAccount.atc_code.substring(0, 1);
      if (lef.toUpperCase() == "W") {
        danger("You may have selected the wrong tax code!");
        return;
      }
    }

    if (newVal > 0 && newAccount.atc_code != "") {
      //compute tax
      autoComputeTax(newAccount.atc_code);
    }
  }
);

const autoComputeTax = async (atc) => {
  if (
    newAccount.accountcode == "200 500-03" ||
    newAccount.accountcode == "200 500-04"
  ) {
    var gross = parseFloat(newAccount.gross);
    var rate = 0;

    //fetch rate
    try {
      const res = await fetchData(
        { atc_code: atc, tin: newAccount.paidto },
        "tax-compute"
      );

      const { rate: atcRate } = res?.data;
      rate = atcRate || 0;
    } catch (e) {
      danger("No tax rate found for the selected ATC.");
      rate = 0;
    }

    newAccount.credit = "";
    newAccount.credit = (gross * (parseFloat(rate) / 100)).toFixed(2);
  }
};

onMounted(async () => {
  await withLoading(async () => {
    await Promise.all([getDetails(), getPayTo(), getSignatories()]);

    await fillTable();
    await getAccounts();

    if (props.label === "Update" && details.value.brcode) {
      await getBankDetails(details.value.brcode);
    }

    filteredAcctDetails.value = acctDetails.value || [];

    const today = new Date().toISOString().split("T")[0];

    if (!details.value.rfvdate) {
      details.value.rfvdate = today;
    }

    if (!details.value.chkdate) {
      details.value.chkdate = today;
    }

    if (details.value.idnum && !isVariousPayee(details.value.payto)) {
      details.value.tin = details.value.idnum;
    }
  });
});
</script>
<template>
  <CardContainer>
    <q-form class="q-gutter-md" @submit.prevent>
      <div class="row items-center q-gutter-md q-pa-sm">
        <!-- Title -->
        <p class="text-subtitle1 text-bold q-mb-none">Revolving Fund Voucher</p>

        <!-- Toggle -->
        <q-checkbox
          label="Vatable"
          v-model="details.vatable"
          :true-value="1"
          :false-value="0"
          color="primary"
          @update:model-value="
            (val) => {
              details.vatable = val ? 1 : 0;
              updateVat(details.rfvnum, details.vatable);
            }
          "
        />
      </div>

      <div class="row">
        <q-select
          class="col-xs-6 col-md-4 q-pa-sm"
          label="Branch Name"
          outlined
          :disable="true"
          :use-input="true"
          :input-debounce="300"
          @filter="
            (val, update, abort) => filterFn(val, update, abort, 'branches')
          "
          option-value="value"
          option-label="label"
          emit-value
          map-options
          hide-selected
          fill-input
          :options="initValues.branches.main"
          v-model="details.brcode"
        />
        <q-input
          class="col-xs-3 col-md-4 q-pa-sm"
          label="RFV Number"
          outlined
          :disable="true"
          v-model="details.rfvnum"
        />

        <q-input
          class="col-xs-3 col-md-4 q-pa-sm"
          type="date"
          label="Date"
          outlined
          v-model="details.rfvdate"
          readonly
        />
      </div>

      <div class="row">
        <q-select
          class="col-xs-6 col-md-3 q-pa-sm"
          label="Choose Check Book"
          outlined
          :clearable="true"
          :use-input="true"
          :input-debounce="300"
          @filter="
            (val, update, abort) => filterFn(val, update, abort, 'branches')
          "
          option-value="value"
          option-label="label"
          emit-value
          map-options
          hide-selected
          fill-input
          :options="initValues.branches.main"
          v-model="details.chkbookname"
        />
        <q-select
          class="col-xs-6 col-md-3 q-pa-sm"
          label="Bank Information"
          outlined
          :clearable="true"
          :use-input="true"
          :input-debounce="300"
          option-value="value"
          option-label="label"
          emit-value
          map-options
          popup-content-class="text-h6"
          hide-selected
          fill-input
          :options="bankDetails"
          v-model="details.bankname"
        />
        <q-input
          class="col-xs-6 col-md-3 q-pa-sm"
          label="Check Number"
          outlined
          :readonly="details.chkbookname != '005'"
          v-model="details.chknumber"
        />
        <q-input
          class="col-xs-6 col-md-3 q-pa-sm"
          type="date"
          label="Check Date"
          outlined
          v-model="details.chkdate"
        />
        <!-- <q-select
          :hint="details.payto ? `TIN #: ${details.tin}` : ''"
          class="col-xs-4 col-md-4 q-pa-sm"
          label="Pay To"
          outlined
          clearable
          use-input
          fill-input
          hide-selected
          input-debounce="0"
          option-label="RegName"
          option-value="RegName"
          popup-content-class="text-h6"
          emit-value
          map-options
          :options="filteredPayTo"
          @filter="filterPayTo"
          v-model="details.payto"
        >
          <template v-slot:append>
            <q-btn
              flat
              dense
              :icon="
                dialog.show == true || dialog.data.payees?.length > 0
                  ? 'check_box'
                  : 'check_box_outline_blank'
              "
              size="16px"
              color="blue"
              @click.stop="openVariousPayeePopup"
            >
              VARIOUS
              <q-tooltip
                anchor="top middle"
                self="bottom middle"
                class="bg-white text-black text-caption shadow-2"
              >
                Encode various payees
              </q-tooltip>
            </q-btn>
          </template>
        </q-select> -->
        <datalist id="payees">
          <option v-for="payees in filteredPayTo" :key="payees">
            {{ payees.RegName }}
          </option>
        </datalist>
        <q-input
          :hint="details.payto ? `TIN #: ${details.tin}` : ''"
          class="col-xs-4 col-md-3 q-pa-sm"
          label="Pay To"
          outlined
          clearable
          list="payees"
          input-debounce="0"
          popup-content-class="text-h6"
          v-model="details.payto"
        >
          <template v-slot:append>
            <q-btn
              flat
              dense
              :icon="
                dialog.show == true || dialog.data.payees?.length > 0
                  ? 'check_box'
                  : 'check_box_outline_blank'
              "
              size="16px"
              color="blue"
              @click.stop="openVariousPayeePopup"
            >
              VARIOUS
              <q-tooltip
                anchor="top middle"
                self="bottom middle"
                class="bg-white text-black text-caption shadow-2"
              >
                Encode various payees
              </q-tooltip>
            </q-btn>
          </template>
        </q-input>
        <q-input
          class="col-xs-4 col-md-3 q-pa-sm"
          label="TIN Number"
          outlined
          v-model="details.tin"
        />

        <q-input
          class="col-xs-4 col-md-3 q-pa-sm"
          label="CV Number"
          placeholder="###-######"
          outlined
          v-model="details.cvnumber"
        />

        <q-input
          class="col-xs-4 col-sm-3 q-pa-sm"
          label="Total"
          outlined
          readonly
          :model-value="details.rfvamount"
        />
      </div>

      <div class="row">
        <q-input
          class="col-12 q-pa-sm"
          label="Description"
          outlined
          type="textarea"
          v-model="details.particular"
        />
      </div>
    </q-form>
  </CardContainer>
  <CardContainer>
    <!-- Accounts Section -->
    <p class="col-sm-12 col-md-4 q-ml-md text-bold">Account Details</p>

    <div class="row justify-center q-gutter-md">
      <q-select
        class="col-3 col-md-2"
        label="Account Code"
        outlined
        clearable
        use-input
        input-debounce="0"
        hide-selected
        fill-input
        option-label="custom_value"
        option-value="acctcode"
        popup-content-class="text-h6"
        emit-value
        map-options
        @filter="filterAcct"
        :options="filteredAcctDetails"
        v-model="newAccount.accountcode"
      />

      <q-select
        class="col-3 col-md-2"
        label="Paid To"
        outlined
        clearable
        hide-selected
        fill-input
        use-input
        input-debounce="0"
        option-label="RegName"
        option-value="RegName"
        popup-content-class="text-h6"
        emit-value
        map-options
        :options="filteredPaidTo"
        @filter="filterPaidTo"
        v-model="newAccount.paidto"
      />

      <q-select
        class="col-3 col-md-1"
        label="Particulars"
        outlined
        use-input
        fill-input
        hide-selected
        clearable
        input-debounce="0"
        popup-content-class="text-h6"
        v-model="newAccount.particulars"
        :options="particularOptions"
      />

      <q-input
        outlined
        list="atc_codes"
        v-model="newAccount.atc_code"
        class="col-xs-12 col-md-1 text-h6"
        label="Tax"
      />

      <datalist id="atc_codes">
        <option v-for="item in taxOption" :key="item" :value="item">
          {{ item }}
        </option>
      </datalist>

      <q-input
        class="col-3 col-md-1"
        label="Gross"
        outlined
        type="number"
        step="0.01"
        v-model.number="newAccount.gross"
        @blur="autoTax(newAccount.gross)"
      />

      <q-input
        class="col-3 col-md-1"
        label="Debit"
        outlined
        :disable="newAccount.credit > 0"
        type="number"
        step="0.01"
        v-model.number="newAccount.debit"
        @blur="newAccount.debit = formatDecimal(newAccount.debit)"
      />

      <q-input
        class="col-3 col-md-1"
        :disable="newAccount.debit > 0"
        label="Credit"
        outlined
        type="number"
        step="0.01"
        v-model.number="newAccount.credit"
        @blur="newAccount.credit = formatDecimal(newAccount.credit)"
      />

      <q-btn
        color="primary"
        class="col-xs-12 col-md-1 flex items-center"
        icon="add"
        @click="addDetails"
      >
        <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
          Add account details
        </q-tooltip>
      </q-btn>
    </div>

    <!-- Table -->
    <q-table
      flat
      hide-bottom
      bordered
      :columns="addColumns"
      row-key="id"
      :rows="details.tableData"
      :loading="loading"
      :rows-per-page-options="[0]"
      :pagination="{ rowsPerPage: 0 }"
      class="q-mt-md q-mb-xl"
    >
      <template v-slot:body-cell-actions="props">
        <q-td align="center">
          <q-btn
            color="red"
            icon="remove_circle"
            dense
            flat
            @click="confirmAction('remove', props)"
          >
            <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
              Remove account
            </q-tooltip>
          </q-btn>
        </q-td>
      </template>

      <template v-slot:bottom-row>
        <q-tr>
          <q-td colspan="6" class="text-bold text-right">TOTAL: </q-td>
          <q-td width="100px" class="text-right text-bold">
            {{
              formatNumber(
                details.tableData?.reduce(
                  (a, b) => parseFloat(a) + parseFloat(b.debit),
                  0
                )
              )
            }}</q-td
          >
          <q-td width="100px" class="text-right text-bold">
            {{
              formatNumber(
                details.tableData?.reduce(
                  (a, b) => parseFloat(a) + parseFloat(b.credit),
                  0
                )
              )
            }}</q-td
          >
          <q-td>&nbsp;</q-td>
        </q-tr>
      </template>
    </q-table>

    <!-- Signatories Section -->
    <p class="col-12 q-ml-md q-pt-md text-bold">Signatories</p>
    <div class="row q-col-gutter-md q-px-md">
      <q-select
        class="col-12 col-md-3"
        label="Prepared By"
        outlined
        v-model="details.preparedby"
        :options="Employee"
        :hint="details.preparedbypos"
        option-label="wname"
        option-value="wname"
        popup-content-class="text-h6"
        use-input
        hide-selected
        fill-input
        input-debounce="200"
        @filter="filterEmpFn"
        emit-value
        map-options
        @update:model-value="
          (val) => {
            if (!val) {
              details.preparedbypos = '';
            } else {
              const emp = Employee.find((e) => e.wname === val);
              details.preparedbypos = emp?.Positn ?? '';
            }
          }
        "
      />

      <q-select
        class="col-12 col-md-3"
        label="Checked By"
        outlined
        v-model="details.checkedby"
        :options="Employee"
        :hint="details.checkedbypos"
        option-label="wname"
        option-value="wname"
        popup-content-class="text-h6"
        use-input
        hide-selected
        fill-input
        input-debounce="200"
        @filter="filterEmpFn"
        emit-value
        clearable
        map-options
        @update:model-value="
          (val) => {
            if (!val) {
              details.checkedbypos = '';
            } else {
              const emp = Employee.find((e) => e.wname === val);
              details.checkedbypos = emp?.Positn ?? '';
            }
          }
        "
      />

      <q-select
        class="col-12 col-md-3"
        label="Approved By"
        outlined
        hide-selected
        v-model="details.approvedby"
        :options="Employee"
        clearable
        :hint="details.approvedbypos"
        option-label="wname"
        option-value="wname"
        popup-content-class="text-h6"
        use-input
        fill-input
        input-debounce="200"
        @filter="filterEmpFn"
        @update:model-value="
          (val) => {
            if (!val) {
              details.approvedbypos = '';
            } else {
              const emp = Employee.find((e) => e.wname === val);
              details.approvedbypos = emp?.Positn ?? '';
            }
          }
        "
        emit-value
        map-options
      />

      <q-select
        class="col-12 col-md-3"
        label="Audited By"
        outlined
        clearable
        hide-selected
        v-model="details.auditedby"
        :hint="details.auditedbypos"
        :options="Employee"
        option-label="wname"
        option-value="wname"
        popup-content-class="text-h6"
        use-input
        fill-input
        input-debounce="200"
        @filter="filterEmpFn"
        @update:model-value="
          (val) => {
            if (!val) {
              details.auditedbypos = '';
            } else {
              const emp = Employee.find((e) => e.wname === val);
              details.auditedbypos = emp?.Positn ?? '';
            }
          }
        "
        emit-value
        map-options
      />
    </div>

    <!-- Save Button -->
    <div class="row justify-end q-pa-md">
      <q-btn
        color="primary"
        icon="save"
        label="Save"
        @click="confirmAction('save')"
      />
    </div>
  </CardContainer>
  <VariousPayeePopup
    v-if="dialog.type == 'payee'"
    :dialog="dialog"
    :payees="payToList"
  />
  <LoadingComponent :isSubmitting="loading" />
</template>
