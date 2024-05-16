<script setup>
import PageTitle from "src/components/PageTitle.vue";
import PageWrapper from "src/components/PageWrapper.vue";
import { useQuasar, QSpinnerFacebook } from "quasar";
import { onMounted, ref, reactive } from "vue";
import { useDepositStore } from "src/stores/deposit-store/deposit-store";
import { useCheckStore } from "src/stores/check-store/check-store";
import { columns } from "./constants/columns";
import DialogForm from "src/components/QForms/DialogForm.vue";
import ModalView from "src/components/QForms/ModalView.vue";
import TabHeader from "./components/TabHeader.vue";
import { useBankProfilingStore } from "src/stores/bank-store/bank-store";
import SelectFilter from "src/components/QForms/SelectFilter.vue";
import InputForm from "src/components/QForms/InputForm.vue";
import { loadingScreen } from "src/hooks/loadingFn";

const rows = ref([]);
const checkRows = ref([]);
const fundTransitRows = ref([]);
const fundReceiptRows = ref([]);
const fundReceivedRows = ref([]);
const screenLoading = loadingScreen();

const branches = ref([]);
const banks = ref([]);
const banksCopy = ref([]);
const $q = useQuasar();
const loading = ref(true);
const filter = ref("");
const disbursementFilter = ref("");
const depositStore = useDepositStore();
const checkStore = useCheckStore();
const bankStore = useBankProfilingStore();
const totalDisbursement = ref(0);

const selectedBank = ref("");
const checkIndex = ref();
const tab = ref("disbursement");

const getBranch = async () => {
  return await bankStore.getBranch();
};

const transferChecks = reactive({
  checkamount: "",
  checkdate: "",
  checknumber: "",
  // dvnumber: "",
});
const branchModel = reactive({
  brcode: "",
  acctcode: "",
  acctnumber: "",
  bankname: "",
  bankbranch: "",
  amount: "",
  branch: "",
  particulars: "",
  brcode_from: "",
  brcode_to: "",
  accountnumber_from: "",
  accountnumber_to: "",
  check_number: "",
  check_date: "",
  check_amount: "",
  bankname_from: "",
  bankname_to: "",
});

const optionBranch = reactive({
  label: "Branch",
  options: [],
  optionClone: [],
  optionLabel: "BrLoc",
  optionValue: "BrCode",
  key: "branch",
  model: branchModel,
});

const optionBanks = reactive({
  label: "Bank Name",
  options: [],
  optionClone: [],
  optionLabel: "acctname",
  optionValue: "acctcode",
  key: "bankname",
  model: branchModel,
});

const handleBranchOnChange = (data) => {
  branchModel.bankname = "";
  branchModel.bankbranch = "";
  branchModel.brcode_to = "";
  branchModel.acctnumber = data.acctnumber;
  const rest = banksCopy.value.filter((bank) => bank.BrCode == data.BrCode);
  console.log(rest);
  optionBanks.options = rest;
  optionBanks.optionClone = rest;
};

const handleBanksOnChange = (data) => {
  console.log(data);
  branchModel.bankbranch = data.bank_branch;
  branchModel.acctnumber = data.acctnumber;
  branchModel.acctcode = data.acctcode;
  branchModel.brcode = data.BrCode;
  branchModel.brcode_to = data.BrCode;
  branchModel.accountnumber_to = data.acctnumber;
  branchModel.bankname_to = data.acctname;
};

const showConfirmation = (id) => {
  confirmationData.show = true;
  confirmationData.selectedCheck = id;
  console.log(id);
};

const showConfirmation1 = (id) => {
  confirmationData1.show = true;
  confirmationData1.selectedCheck = id;
  console.log(id);
};

const showConfirmation2 = (id) => {
  confirmationData2.show = true;
  confirmationData2.selectedCheck = id;
  console.log(id);
};

const showTransferCheckDialog = (data) => {
  Object.assign(transferChecks, data);
  console.log(transferChecks);
  branchModel.check_amount = data.checkamount;
  branchModel.check_date = data.checkdate;
  branchModel.check_number = data.checknumber;
  transferFundsData.show = true;
};

const modal1Data = reactive({
  show: false,
  id: "modal1",
});

const modal2Data = reactive({
  show: false,
  id: "modal2",
});

const modal3Data = reactive({
  show: false,
  id: "modal3",
});

const modal4Data = reactive({
  show: false,
  id: "modal4",
});

const header = reactive({
  total: 0,
  title: "",
  account: "",
});

const check = reactive({
  number: "",
  date: "",
  // dvnumber: "",
  amount: "",
  disable: true,
});

const disbursementColumn = [
  {
    name: "No",
    required: true,
    label: "No",
    align: "left",
    field: "No",
    format: (val) => `${val}`,
    sortable: true,
  },
  {
    name: "checkamount",
    required: true,
    label: "Amount",
    align: "left",
    field: "checkamount",
    format: (val) => val,
    sortable: true,
  },
  {
    name: "checkdate",
    required: true,
    label: "Date",
    align: "left",
    field: "checkdate",
    format: (val) => `${val ?? ""}`,
    sortable: true,
  },
  {
    name: "dvnumber",
    required: true,
    label: "DVNumber",
    align: "left",
    field: "dvnumber",
    format: (val) => `${val ?? ""}`,
    sortable: true,
  },

  {
    name: "checknumber",
    required: true,
    label: "Check Number",
    align: "left",
    field: "checknumber",
    format: (val) => `${val ?? ""}`,
    sortable: true,
  },

  {
    name: "particulars",
    required: true,
    label: "Particulars",
    align: "left",
    field: "particulars",
    format: (val) => `${val ?? ""}`,
    sortable: true,
  },
];
const checksColumns = [
  ...disbursementColumn,
  {
    name: "action",
    required: true,
    label: "Action",
    align: "left",
    field: "checknumber",
  },
];

const fundsColumns = [
  {
    name: "No",
    required: true,
    label: "No",
    align: "left",
    field: "No",
    format: (val) => `${val}`,
    sortable: true,
  },

  {
    name: "dvnumber",
    required: true,
    label: "DVNumber",
    align: "left",
    field: "dvnumber",
    format: (val) => `${val ?? ""}`,
    sortable: true,
  },

  {
    name: "dvdate",
    required: true,
    label: "DVDate",
    align: "left",
    field: "dvdate",
    format: (val) => `${val ?? ""}`,
    sortable: true,
  },

  {
    name: "debit",
    required: true,
    label: "Debit",
    align: "left",
    field: "debit",
    format: (val) => `${val ?? ""}`,
    sortable: true,
  },

  {
    name: "particulars",
    required: true,
    label: "Particulars",
    align: "left",
    field: "particulars",
    format: (val) => `${val ?? ""}`,
    sortable: true,
  },
];

const fundTransitColumns = [
  ...disbursementColumn,
  {
    name: "toacctname",
    required: true,
    label: "Forward To",
    align: "left",
    field: "to_acctname",
  },

  {
    name: "action",
    required: true,
    label: "Action",
    align: "left",
    field: "checknumber",
  },
  // {
  //   name: "No",
  //   required: true,
  //   label: "No",
  //   align: "left",
  //   field: "No",
  //   format: (val) => `${val}`,
  //   sortable: true,
  // },

  // {
  //   name: "checknumber",
  //   required: true,
  //   label: "Check Number",
  //   align: "left",
  //   field: "checknumber",
  //   format: (val) => `${val ?? ""}`,
  //   sortable: true,
  // },
  // {
  //   name: "checkamount",
  //   required: true,
  //   label: "Amount",
  //   align: "left",
  //   field: "checkamount",
  //   format: (val) => val,
  //   sortable: true,
  // },

  // {
  //   name: "particulars",
  //   required: true,
  //   label: "Particulars",
  //   align: "left",
  //   field: "particulars",
  //   format: (val) => val,
  //   sortable: true,
  // },
  // {
  //   name: "checkdate",
  //   required: true,
  //   label: "Date",
  //   align: "left",
  //   field: "checkdate",
  //   format: (val) => `${val ?? ""}`,
  //   sortable: true,
  // },

  // {
  //   name: "bankname_from",
  //   required: true,
  //   label: "Account Name From",
  //   align: "left",
  //   field: "bankname_from",
  //   format: (val) => `${val ?? ""}`,
  //   sortable: true,
  // },

  // {
  //   name: "accountnumber_from",
  //   required: true,
  //   label: "Check From",
  //   align: "left",
  //   field: "accountnumber_from",
  //   format: (val) => `${val ?? ""}`,
  //   sortable: true,
  // },

  // {
  //   name: "bankname_to",
  //   required: true,
  //   label: "Account Name To",
  //   align: "left",
  //   field: "bankname_to",
  //   format: (val) => `${val ?? ""}`,
  //   sortable: true,
  // },
  // {
  //   name: "accountnumber_to",
  //   required: true,
  //   label: "Check To",
  //   align: "left",
  //   field: "accountnumber_to",
  //   format: (val) => `${val ?? ""}`,
  //   sortable: true,
  // },
];

const fundReceiptColumns = [
  ...disbursementColumn,
  {
    name: "from_acctname",
    required: true,
    label: "From",
    align: "left",
    field: "from_acctname",
  },
];

const releasedCheckColumns = [
  ...disbursementColumn,

  {
    name: "action",
    required: true,
    label: "Action",
    align: "left",
    field: "checknumber",
  },
];

const disbursementRows = ref([]);

const fillHeader = (title, account, total) => {
  header.title = title;
  header.account = `Account For: ${account}`;
  header.total = `Total: ₱ ${parseFloat(total).toLocaleString()}`;

  return total;
};

const getReports = async () => {
  return await depositStore.getReports();
};

onMounted(async () => {
  branches.value = await getBranch();
  optionBranch.options = branches.value;
  optionBranch.optionClone = branches;

  banks.value = await bankStore.getBankAccounts();
  console.log(banks);
  banksCopy.value = banks.value;
  optionBanks.options = banks.value;
  optionBanks.optionClone = banks;

  rows.value = await getReports();
  loading.value = false;
});

// Function to update the amount of a specific data
const updateAmount = (
  dataArray,
  idToUpdate,
  newAmount,
  column,
  operation = "add"
) => {
  const data = dataArray.find((data) => data.AcctNum == idToUpdate);
  console.log(data);

  const prevAmount = data[column];
  console.log(prevAmount);

  let newTotal = 0;
  if (operation == "add") {
    newTotal = parseFloat(newAmount) + parseFloat(prevAmount);
  } else {
    newTotal = parseFloat(newAmount) - parseFloat(prevAmount);
  }

  console.log(newTotal);

  // Find the index of the object with the given id
  const index = dataArray.findIndex((item) => item.AcctNum === idToUpdate);

  // If the object with the given id is found
  if (index !== -1) {
    // Update the amount property of the found object
    dataArray[index][column] = newTotal;
    console.log(`Amount updated for ${dataArray[index].name} to ${newTotal}`);
  } else {
    console.log(`Item with id ${idToUpdate} not found`);
  }
};

const showDisbursement = async (data) => {
  screenLoading.show();
  console.log(data);
  checkIndex.value = data.No - 1;

  try {
    const response = await checkStore.getDisbursement(
      data.AcctNum,
      data.brcode
    );
    disbursementRows.value = response;
  } catch (error) {
    disbursementRows.value = [];
  }

  fillHeader("DISBURSEMENT", data.BankName, data.TotalDV);
  checkRows.value = await checkStore.getChecks(data.AcctNum);
  modal1Data.show = true;

  screenLoading.hide();
};

const showReleasedChecks = async (data) => {
  screenLoading.show();
  console.log(data);
  checkIndex.value = data.No - 1;

  fillHeader("RELEASED CHECKS", data.BankName, data.TotalReleasedCheck);
  checkRows.value = await checkStore.getChecks(data.AcctNum, data.brcode);
  modal2Data.show = true;
  screenLoading.hide();
};

const showIntransitChecks = async (data) => {
  screenLoading.show();
  console.log(data);
  checkIndex.value = data.No - 1;
  branchModel.bankname_from = data.BankName;
  branchModel.brcode_from = data.brcode;
  branchModel.accountnumber_from = data.AcctNum;

  fillHeader(
    "FUND TRANSFER IN TRANSIT",
    data.BankName,
    data.TotalIntransitFunds
  );
  const formData = {
    accountnumber: data.AcctNum,
    brcode: data.brcode,
    accountcode: data.AcctCode,
  };
  console.log(formData);
  fundTransitRows.value = await checkStore.getTransferChecks(formData);
  // checkRows.value = await checkStore.getChecks(data.AcctNum);
  modal3Data.show = true;
  console.log(fundTransitRows.value);
  screenLoading.hide();
};

const transferToReceipts = async () => {
  const checkStatus = 5; //meaning transfered check
  console.log(confirmationData1.selectedCheck);

  try {
    const response = await checkStore.updateCheck(
      confirmationData1.selectedCheck.checknumber,
      checkStatus
    );

    if (response.status === 200) {
      //to remove the selected check on array
      const index = fundTransitRows.value.findIndex(
        (check) =>
          check.checknumber == confirmationData1.selectedCheck.checknumber
      );

      fundTransitRows.value.splice(index, 1);

      const remap = fundTransitRows.value.map((data, index) => ({
        ...data,
        No: ++index,
      }));

      fundTransitRows.value = remap;

      const checkAmount = response.data.check.checkamount;

      const newTotalIntransitFunds =
        parseFloat(rows.value[checkIndex.value].TotalIntransitFunds) -
        parseFloat(checkAmount);
      console.log(newTotalIntransitFunds);

      //update the table value
      rows.value[checkIndex.value].TotalIntransitFunds = newTotalIntransitFunds;

      //to alert bank
      const bankIndex = rows.value.findIndex(
        (data) =>
          data.AcctNum == confirmationData1.selectedCheck.to_accountnumber
      );
      console.log(bankIndex);
      if (bankIndex !== -1) {
        console.log(bankIndex);
        const alterInital = rows.value[bankIndex].alert_received;
        rows.value[bankIndex].alert_received = alterInital + 1;

        const newTotalReceipt =
          parseFloat(rows.value[bankIndex].TotalIntransitReceivedFunds) +
          parseFloat(checkAmount);
        console.log(newTotalReceipt);

        //update the table value
        rows.value[bankIndex].TotalIntransitReceivedFunds = newTotalReceipt;
      }

      $q.notify({
        message: `Check Forwarded to Fundtrasfer Receipts Successfuly`,
        type: "positive",
      });
    }
  } catch (error) {
    console.log(error);
    $q.notify({
      message: `${error.response.data.message}`,
      type: "negative",
    });
  }
};

const addCheck = async () => {
  const checkStatus = 2; //meaning cleared check
  // console.log(rows.value[checkIndex.value].TotalDV);
  console.log(confirmationData.selectedCheck);

  try {
    const response = await checkStore.updateCheck(
      confirmationData.selectedCheck.checknumber,
      checkStatus
    );

    const checkAmount = response.data.check.checkamount;

    if (confirmationData.selectedCheck.particulars.includes("FUND TRANSFER")) {
      const formData = {
        dvnumber: confirmationData.selectedCheck.dvnumber,
        brcode: confirmationData.selectedCheck.brcode,
      };
      const result = await checkStore.getCheckReceiver(formData);
      console.log(result);
      if (result.status === 200) {
        const bankIndex = rows.value.findIndex(
          (data) => data.AcctNum == result.data.to_accountnumber
        );

        console.log(bankIndex);
        if (bankIndex !== -1) {
          console.log(bankIndex);
          const alterInital = rows.value[bankIndex].alert_intransit
            ? rows.value[bankIndex].alert_intransit
            : 0;
          rows.value[bankIndex].alert_intransit = alterInital + 1;

          const newIntransitTotal =
            parseFloat(rows.value[bankIndex].TotalIntransitFunds) +
            parseFloat(checkAmount);
          console.log(newIntransitTotal);

          //update the table value
          rows.value[bankIndex].TotalIntransitFunds = newIntransitTotal;
        }
      }
    } else {
      const bankIndex = rows.value.findIndex(
        (data) => data.AcctNum == confirmationData.selectedCheck.accountnumber
      );
      console.log(bankIndex);

      if (bankIndex !== -1) {
        console.log(bankIndex);
        const alterInital = rows.value[bankIndex].alert_dv
          ? rows.value[bankIndex].alert_dv
          : 0;
        rows.value[bankIndex].alert_dv = alterInital + 1;

        const newDVTotal =
          parseFloat(rows.value[bankIndex].TotalDV) + parseFloat(checkAmount);
        console.log(newDVTotal);

        //update the table value
        rows.value[bankIndex].TotalDV = newDVTotal;
      }
    }

    const newTotalReleasedCheck =
      parseFloat(rows.value[checkIndex.value].TotalReleasedCheck) -
      parseFloat(checkAmount);
    console.log(newTotalReleasedCheck);

    rows.value[checkIndex.value].TotalReleasedCheck = newTotalReleasedCheck;

    if (response.status === 200) {
      //to remove the selected check on array
      const index = checkRows.value.findIndex(
        (check) =>
          check.checknumber == confirmationData.selectedCheck.checknumber
      );

      checkRows.value.splice(index, 1);

      const remapChecks = checkRows.value.map((check, index) => ({
        ...check,
        No: ++index,
      }));

      checkRows.value = remapChecks;

      $q.notify({
        message: `Check Forwarded Successfuly`,
        type: "positive",
      });
    }
  } catch (error) {
    console.log(error);
    $q.notify({
      message: `${error.response.data.message}`,
      type: "negative",
    });
  }
};

const acceptTransferedFund = async () => {
  const checkStatus = 5;

  try {
    const response = await checkStore.updateCheck(
      confirmationData1.selectedCheck,
      checkStatus
    );
    console.log(response);
    if (response.status === 200) {
      try {
        const index = fundReceiptRows.value.findIndex(
          (check) => check.check_number == confirmationData1.selectedCheck
        );

        const removedCheck = fundReceiptRows.value.splice(index, 1);
        console.log(removedCheck);

        fundReceivedRows.value.unshift(removedCheck[0]);

        const remap = fundReceivedRows.value.map((data, index) => ({
          ...data,
          No: index + 1,
        }));

        fundReceivedRows.value = remap;

        updateAmount(
          rows.value,
          removedCheck[0].accountnumber_to,
          removedCheck[0].checkamount,
          "TotalIntransitReceivedFunds",
          "subtract"
        );

        updateAmount(
          rows.value,
          removedCheck[0].accountnumber_from,
          removedCheck[0].checkamount,
          "TotalIntransitFunds",
          "subtract"
        );

        const formData = {
          check_number: confirmationData1.selectedCheck,
          checkstatus: 2,
          accountnumber_to: removedCheck[0].accountnumber_to,
        };

        console.log(formData);
        const update = await checkStore.updateFunds(formData);
        console.log(update);
        if (update.status === 200) {
          $q.notify({
            type: "positive",
            message: `Check Successfully Accepted!`,
          });
          // confirmationData1.show = !confirmationData1.show;
        }
      } catch (error) {
        console.log(error);
      }
    }
  } catch (error) {
    console.log(error);
  }
};

const transferFunds = async () => {
  console.log(branchModel);

  const formData = {
    accountnumber_from: branchModel.accountnumber_from,
    accountnumber_to: branchModel.accountnumber_to,
    brcode_from: branchModel.brcode_from,
    brcode_to: branchModel.brcode_to,
    check_amount: branchModel.check_amount,
    check_date: branchModel.check_date,
    check_number: branchModel.check_number,
    particulars: branchModel.particulars,
    status: "1",
    bankname_from: branchModel.bankname_from,
    bankname_to: branchModel.bankname_to,
  };
  console.log(formData);

  if (
    formData.accountnumber_to == "" ||
    formData.brcode_to ||
    formData.accountnumber_to == ""
  ) {
    $q.notify({
      message: `Please fillout the reqired information`,
      type: "negative",
    });

    return;
  }

  //to remove the selected check on array
  const index = checkRows.value.findIndex(
    (check) => check.checknumber == branchModel.check_number
  );
  const removedCheck = checkRows.value.splice(index, 1);
  console.log(removedCheck);

  //re arrange the array
  const remap = checkRows.value.map((data, index) => ({
    ...data,
    No: index + 1,
  }));
  console.log(remap);
  checkRows.value = remap;

  fundTransitRows.value.unshift({
    ...formData,
    checkamount: formData.check_amount,
    checknumber: formData.check_number,
    checkdate: formData.check_date,
  });

  const remapFunds = fundTransitRows.value.map((data, index) => ({
    ...data,
    No: index + 1,
  }));

  fundTransitRows.value = remapFunds;

  //
  // updateAmount(
  //   rows.value,
  //   formData.accountnumber_to,
  //   formData.check_amount,
  //   "TotalIntransitReceivedFunds"
  // );

  updateAmount(
    rows.value,
    formData.accountnumber_from,
    formData.check_amount,
    "TotalReleasedCheck"
  );

  updateAmount(
    rows.value,
    formData.accountnumber_from,
    formData.check_amount,
    "TotalDV"
  );

  updateAmount(
    rows.value,
    formData.accountnumber_from,
    formData.check_amount,
    "TotalIntransitFunds"
  );

  // checkRows.value.unshift({
  //   No: 1,
  //   ...response.data.check,
  // });

  try {
    const response = await checkStore.storeFundTransfer(formData);

    if (response.status === 200) {
      $q.notify({
        type: "positive",
        message: `${response.data.message}`,
      });
      transferFundsData.show = !transferFundsData.show;
    }
  } catch (error) {
    console.log(error);
  }
};

const showReceivedChecks = async (data) => {
  console.log(data);
  screenLoading.show();
  fillHeader(
    "FUNDS TRANSFER RECEIPTS",
    data.BankName,
    data.TotalIntransitReceivedFunds
  );

  const formData = {
    accountnumber: data.AcctNum,
    brcode: data.brcode,
    accountcode: data.AcctCode,
  };

  const response = await checkStore.getFundReceipt(formData);
  fundReceivedRows.value = response;
  console.log(response);
  modal4Data.show = true;
  screenLoading.hide();
};

const confirmationData = reactive({
  show: false,
  action: addCheck,
  icon: "question_mark",
  title: "Forward Check?",
  selectedCheck: "",
});

const confirmationData1 = reactive({
  show: false,
  action: transferToReceipts,
  icon: "question_mark",
  title: "Transfer Check To Fund Transfer Receipts?",
  selectedCheck: "",
});

const confirmationData2 = reactive({
  show: false,
  action: () => {},
  icon: "question_mark",
  title: "Transfer Check",
  selectedCheck: "",
});

const transferFundsData = reactive({
  show: false,
  action: () => {},
});
</script>

<template>
  <PageWrapper>
    <PageTitle />

    <q-table
      :dense="$q.screen.lt.md"
      :rows="rows"
      :columns="columns"
      row-key="name"
      :filter="filter"
      :loading="loading"
      :rows-per-page-options="[20, 30, 40, 50]"
      no-data-label="No Records Available."
    >
      <template v-slot:top>
        <q-space />
        <q-input
          borderless
          dense
          debounce="300"
          v-model="filter"
          placeholder="Search"
        >
          <template v-slot:append>
            <q-icon name="search" />
          </template>
        </q-input>
      </template>

      <template v-slot:body-cell-intransitFundsReceived="props">
        <q-td style="cursor: pointer" @click="showReceivedChecks(props.row)">
          <q-chip color="purple-5" text-color="white" style="min-width: 100%">
            <q-badge
              floating
              color="red"
              rounded
              v-if="props.row.alert_received"
              >{{ props.row.alert_received }}</q-badge
            >
            <span v-if="props.row.TotalIntransitReceivedFunds > 0">
              ₱
              {{
                parseFloat(
                  props.row.TotalIntransitReceivedFunds
                ).toLocaleString()
              }}</span
            >
            <span v-else> ₱ 0</span>
          </q-chip>
        </q-td>
      </template>

      <template v-slot:body-cell-disbursement="props">
        <q-td style="cursor: pointer" @click="showDisbursement(props.row)">
          <q-chip color="purple-5" text-color="white" style="min-width: 100%">
            <q-badge floating color="red" rounded v-if="props.row.alert_dv">{{
              props.row.alert_dv
            }}</q-badge>
            <span v-if="props.row.TotalDV > 0">
              ₱ {{ parseFloat(props.row.TotalDV).toLocaleString() }}</span
            >
            <span v-else> ₱ 0</span>
          </q-chip>
        </q-td>
      </template>

      <template v-slot:body-cell-BankBalance="props">
        <q-td>
          <span v-if="props.row.BankBalance > 0">
            ₱ {{ parseFloat(props.row.BankBalance).toLocaleString() }}</span
          >
          <!-- <span v-else> ₱ 0</span> -->
          <span v-else>
            ₱ {{ parseFloat(props.row.BankBalance).toLocaleString() }}</span
          >
        </q-td>
      </template>

      <template v-slot:body-cell-TotalReleasedCheck="props">
        <q-td style="cursor: pointer" @click="showReleasedChecks(props.row)">
          <q-chip color="purple-5" text-color="white" style="min-width: 100%">
            <span v-if="props.row.TotalReleasedCheck > 0">
              ₱
              {{
                parseFloat(props.row.TotalReleasedCheck).toLocaleString()
              }}</span
            >
            <span v-else> ₱ 0</span>
          </q-chip>
        </q-td>
      </template>

      <template v-slot:body-cell-intransitFunds="props">
        <q-td style="cursor: pointer" @click="showIntransitChecks(props.row)">
          <q-chip color="purple-5" text-color="white" style="min-width: 100%">
            <q-badge
              floating
              color="red"
              rounded
              v-if="props.row.alert_intransit"
              >{{ props.row.alert_intransit }}</q-badge
            >
            <span v-if="props.row.TotalIntransitFunds > 0">
              ₱
              {{
                parseFloat(props.row.TotalIntransitFunds).toLocaleString()
              }}</span
            >
            <span v-else> ₱ 0</span>
          </q-chip>
        </q-td>
      </template>

      <template v-slot:body-cell-BegBal="props">
        <q-td>
          <span v-if="props.row.BegBal > 0">
            ₱
            {{ parseFloat(props.row.BegBal).toLocaleString() }}</span
          >
          <span v-else> ₱ 0</span>
        </q-td>
      </template>
    </q-table>

    <ModalView :modalData="modal1Data">
      <template v-slot:head>
        <TabHeader :header="header" :modal="modal1Data" />
      </template>
      <template v-slot:body>
        <div class="row">
          <q-card class="col-xs-12 col-md-12">
            <q-tabs
              v-model="tab"
              class="bg-purple text-white"
              align="justify"
              narrow-indicator
            >
              <q-tab name="disbursement" label="Disbursement" />
              <!-- <q-tab name="checks" label="checks" /> -->
            </q-tabs>

            <q-separator />

            <q-tab-panels v-model="tab" animated class="text-dark">
              <q-tab-panel name="disbursement" class="bg-grey-9 text-white">
                <div class="col-xs-12 col-md-12">
                  <q-table
                    bordered
                    flat
                    class="col-xs-12 col-md-12 text-h6 my-sticky-header-column-table"
                    dense
                    :filter="disbursementFilter"
                    :columns="disbursementColumn"
                    :rows="disbursementRows"
                    no-data-label="No Records Available."
                    :rows-per-page-options="[100, 200]"
                  >
                    <template v-slot:top>
                      <span>DISBURSEMENT</span>
                      <q-space />
                      <q-input
                        borderless
                        dense
                        debounce="300"
                        v-model="disbursementFilter"
                        placeholder="Search"
                      >
                        <template v-slot:append>
                          <q-icon name="search" />
                        </template>
                      </q-input>
                    </template>

                    <template v-slot:body-cell-checkamount="props">
                      <q-td>
                        ₱
                        {{ parseFloat(props.row.checkamount).toLocaleString() }}
                      </q-td>
                    </template>
                  </q-table>
                </div>
              </q-tab-panel>

              <!-- <q-tab-panel name="checks" class="bg-grey-9 text-white">
                <div class="col-xs-12 col-md-12">
                  <q-table
                    bordered
                    flat
                    class="col-xs-12 col-md-12 text-h6 my-sticky-header-column-table"
                    dense
                    :filter="disbursementFilter"
                    :columns="checksColumns"
                    :rows="checkRows"
                    no-data-label="No Records Available."
                    :rows-per-page-options="[100, 200]"
                  >
                    <template v-slot:top>
                      <span>CHECKS</span>
                      <q-space />
                      <q-input
                        borderless
                        dense
                        debounce="300"
                        v-model="disbursementFilter"
                        placeholder="Search"
                      >
                        <template v-slot:append>
                          <q-icon name="search" />
                        </template>
                      </q-input>
                    </template>
                    <template v-slot:body-cell-action="props">
                      <q-td>
                        <q-btn
                          dense
                          round
                          flat
                          icon="add"
                          align="center"
                          @click="showConfirmation2(props.row.checknumber)"
                        >
                          <q-tooltip
                            content-class="bg-grey-9 text-white"
                            :offset="[5, 5]"
                          >
                            Add to Disbursement
                          </q-tooltip>
                        </q-btn>
                      </q-td>
                    </template>
                    <template v-slot:body-cell-checkamount="props">
                      <q-td>
                        ₱
                        {{ parseFloat(props.row.checkamount).toLocaleString() }}
                      </q-td>
                    </template>
                  </q-table>
                </div>
              </q-tab-panel> -->
            </q-tab-panels>
          </q-card>
        </div>
      </template>
    </ModalView>

    <ModalView :modalData="modal2Data">
      <template v-slot:head>
        <TabHeader :header="header" :modal="modal2Data" />
      </template>
      <template v-slot:body>
        <div class="row">
          <q-card class="col-xs-12 col-md-12">
            <div class="col-xs-12 col-md-12">
              <q-table
                bordered
                flat
                class="col-xs-12 col-md-12 text-h6 my-sticky-header-column-table"
                dense
                :filter="disbursementFilter"
                :columns="releasedCheckColumns"
                :rows="checkRows"
                no-data-label="No Records Available."
                :rows-per-page-options="[100, 200]"
              >
                <template v-slot:top>
                  <span>CHECKS</span>
                  <q-space />
                  <q-input
                    borderless
                    dense
                    debounce="300"
                    v-model="disbursementFilter"
                    placeholder="Search"
                  >
                    <template v-slot:append>
                      <q-icon name="search" />
                    </template>
                  </q-input>
                </template>
                <template v-slot:body-cell-action="props">
                  <q-td>
                    <q-btn
                      dense
                      round
                      flat
                      icon="arrow_outward"
                      align="center"
                      @click="showConfirmation(props.row)"
                    >
                      <q-tooltip
                        content-class="bg-grey-9 text-white"
                        :offset="[5, 5]"
                      >
                        Forward Checks?
                      </q-tooltip>
                    </q-btn>
                  </q-td>
                </template>
                <template v-slot:body-cell-checkamount="props">
                  <q-td>
                    ₱
                    {{ parseFloat(props.row.checkamount).toLocaleString() }}
                  </q-td>
                </template>
              </q-table>
            </div>
          </q-card>
        </div>
      </template>
    </ModalView>

    <!-- DIALOG FOR  FUND TRANSIT CHECKS -->
    <ModalView :modalData="modal3Data">
      <template v-slot:head>
        <TabHeader :header="header" :modal="modal3Data" />
      </template>
      <template v-slot:body>
        <div class="row">
          <q-card class="col-xs-12 col-md-12">
            <q-tabs
              v-model="tab"
              class="bg-purple text-white"
              align="justify"
              narrow-indicator
            >
              <q-tab name="disbursement" label="IN TRANSIT CHECKS" />
              <!-- <q-tab name="checks" label="checks" /> -->
            </q-tabs>

            <q-separator />

            <q-tab-panels v-model="tab" animated class="text-dark">
              <q-tab-panel name="disbursement" class="bg-grey-9 text-white">
                <div class="col-xs-12 col-md-12">
                  <q-table
                    bordered
                    flat
                    class="col-xs-12 col-md-12 text-h6 my-sticky-header-column-table"
                    dense
                    :filter="disbursementFilter"
                    :columns="fundTransitColumns"
                    :rows="fundTransitRows"
                    no-data-label="No Records Available."
                    :rows-per-page-options="[100, 200]"
                  >
                    <template v-slot:top>
                      <span>CHECKS</span>
                      <q-space />
                      <q-input
                        borderless
                        dense
                        debounce="300"
                        v-model="disbursementFilter"
                        placeholder="Search"
                      >
                        <template v-slot:append>
                          <q-icon name="search" />
                        </template>
                      </q-input>
                    </template>

                    <template v-slot:body-cell-action="props">
                      <q-td>
                        <q-btn
                          dense
                          round
                          flat
                          icon="arrow_outward"
                          align="center"
                          @click="showConfirmation1(props.row)"
                        >
                          <q-tooltip
                            content-class="bg-grey-9 text-white"
                            :offset="[5, 5]"
                          >
                            Forward to Fund Transfer Receipt?
                          </q-tooltip>
                        </q-btn>
                      </q-td>
                    </template>

                    <template v-slot:body-cell-checkamount="props">
                      <q-td>
                        ₱
                        {{ parseFloat(props.row.checkamount).toLocaleString() }}
                      </q-td>
                    </template>
                  </q-table>
                </div>
              </q-tab-panel>

              <!-- <q-tab-panel name="checks" class="bg-grey-9 text-white">
                <div class="col-xs-12 col-md-12">
                  <q-table
                    bordered
                    flat
                    class="col-xs-12 col-md-12 text-h6 my-sticky-header-column-table"
                    dense
                    :filter="disbursementFilter"
                    :columns="checksColumns"
                    :rows="checkRows"
                    no-data-label="No Records Available."
                    :rows-per-page-options="[100, 200]"
                  >
                    <template v-slot:top>
                      <span>CHECKS</span>
                      <q-space />
                      <q-input
                        borderless
                        dense
                        debounce="300"
                        v-model="disbursementFilter"
                        placeholder="Search"
                      >
                        <template v-slot:append>
                          <q-icon name="search" />
                        </template>
                      </q-input>
                    </template>
                    <template v-slot:body-cell-action="props">
                      <q-td>
                        <q-btn
                          dense
                          round
                          flat                >
                          <q-tooltip
                            content-class="bg-grey-9 text-white"
                            :offset="[5, 5]"
                          >
                            Transfer Check
                          </q-tooltip>
                        </q-btn>
                      </q-td>
                    </template>
                    <template v-slot:body-cell-checkamount="props">
                      <q-td>
                        ₱
                        {{ parseFloat(props.row.checkamount).toLocaleString() }}
                      </q-td>
                    </template>
                  </q-table>
                </div>
              </q-tab-panel> -->
            </q-tab-panels>
          </q-card>
        </div>

        <!-- <div class="row">
          <q-card class="col-xs-12 col-md-12">
            <div class="col-xs-12 col-md-12">


            </div>
          </q-card>
        </div> -->
      </template>
    </ModalView>

    <!-- MODAL FOR  FUND TRANSFERED -->
    <ModalView :modalData="modal4Data">
      <template v-slot:head>
        <TabHeader :header="header" :modal="modal4Data" />
      </template>
      <template v-slot:body>
        <div class="row">
          <q-card class="col-xs-12 col-md-12">
            <q-tabs
              v-model="tab"
              class="bg-purple text-white"
              align="justify"
              narrow-indicator
            >
              <q-tab name="disbursement" label="Fund Transfer Receipts" />
              <!-- <q-tab name="checks" label="IN TRANSIT FUNDS" /> -->
            </q-tabs>

            <q-separator />

            <q-tab-panels v-model="tab" animated class="text-dark">
              <q-tab-panel name="disbursement" class="bg-grey-9 text-white">
                <div class="col-xs-12 col-md-12">
                  <q-table
                    bordered
                    flat
                    class="col-xs-12 col-md-12 text-h6 my-sticky-header-column-table"
                    dense
                    :filter="disbursementFilter"
                    :columns="fundReceiptColumns"
                    :rows="fundReceivedRows"
                    no-data-label="No Records Available."
                    :rows-per-page-options="[100, 200]"
                  >
                    <template v-slot:top>
                      <span>CHECKS</span>
                      <q-space />
                      <q-input
                        borderless
                        dense
                        debounce="300"
                        v-model="disbursementFilter"
                        placeholder="Search"
                      >
                        <template v-slot:append>
                          <q-icon name="search" />
                        </template>
                      </q-input>
                    </template>

                    <template v-slot:body-cell-checkamount="props">
                      <q-td>
                        ₱
                        {{ parseFloat(props.row.checkamount).toLocaleString() }}
                      </q-td>
                    </template>

                    <template v-slot:body-cell-debit="props">
                      <q-td>
                        ₱
                        {{ parseFloat(props.row.debit).toLocaleString() }}
                      </q-td>
                    </template>
                  </q-table>
                </div>
              </q-tab-panel>

              <!-- <q-tab-panel name="checks" class="bg-grey-9 text-white">
                <div class="col-xs-12 col-md-12">
                  <q-table
                    bordered
                    flat
                    class="col-xs-12 col-md-12 text-h6 my-sticky-header-column-table"
                    dense
                    :filter="disbursementFilter"
                    :columns="fundReceiptColumns"
                    :rows="fundReceiptRows"
                    no-data-label="No Records Available."
                    :rows-per-page-options="[100, 200]"
                  >
                    <template v-slot:top>
                      <span>CHECKS</span>
                      <q-space />
                      <q-input
                        borderless
                        dense
                        debounce="300"
                        v-model="disbursementFilter"
                        placeholder="Search"
                      >
                        <template v-slot:append>
                          <q-icon name="search" />
                        </template>
                      </q-input>
                    </template>

                    <template v-slot:body-cell-checkamount="props">
                      <q-td>
                        ₱
                        {{ parseFloat(props.row.checkamount).toLocaleString() }}
                      </q-td>
                    </template>

                    <template v-slot:body-cell-debit="props">
                      <q-td>
                        ₱
                        {{ parseFloat(props.row.debit).toLocaleString() }}
                      </q-td>
                    </template>

                    <template v-slot:body-cell-action="props">
                      <q-td>
                        <q-btn
                          dense
                          round
                          flat
                          icon="pending"
                          color="purple-8"
                          align="center"
                          @click="showConfirmation1(props.row.checknumber)"
                        >
                          <q-tooltip
                            content-class="bg-grey-9 text-white"
                            :offset="[5, 5]"
                          >
                            Accept Check?
                          </q-tooltip>
                        </q-btn>
                      </q-td>
                    </template>
                  </q-table>
                </div>
              </q-tab-panel> -->
            </q-tab-panels>
          </q-card>
        </div>
      </template>
    </ModalView>

    <!-- DIALOG FOR  FUND TRANSFER -->
    <q-dialog v-model="transferFundsData.show" persistent>
      <q-card style="width: 700px; max-width: 80vw">
        <q-card-section style="background-color: #7b1fa2">
          <div class="text-white text-h6">
            <p class="row">
              <span class="col-xs-12 col-md-6">
                Check Number: {{ transferChecks.checknumber }}</span
              >

              <span class="col-xs-12 col-md-6"
                >Check Date: {{ transferChecks.checkdate }}</span
              >
            </p>
            <p class="row">
              <!-- <span class="col-xs-12 col-md-6">
                Check Amount: {{ transferChecks.checkamount }}</span
              > -->

              <span
                class="col-xs-12 col-md-6"
                v-if="transferChecks.checkamount > 0"
              >
                Check Amount ₱
                {{
                  parseFloat(transferChecks.checkamount).toLocaleString()
                }}</span
              >
              <span class="col-xs-12 col-md-6" v-else> ₱ 0</span>

              <span class="col-xs-12 col-md-6"
                >DV Number: {{ transferChecks.dvnumber }}</span
              >
            </p>
          </div>
        </q-card-section>

        <q-card-section class="row">
          <SelectFilter
            design="col-xs-12 col-md-12 q-px-sm text-h1"
            :optionProps="optionBranch"
            :action="handleBranchOnChange"
            icon="location_on"
            :single="false"
            :loading="loading"
          />
          <SelectFilter
            design="col-xs-12 col-md-12 q-px-sm"
            :optionProps="optionBanks"
            :action="handleBanksOnChange"
            icon="account_balance"
            :single="false"
            :loading="loading"
          />

          <InputForm
            design="col-xs-12 col-md-12 q-px-sm"
            label="Particulars"
            :model="branchModel"
            id="particulars"
            :required="false"
            icon="description"
          />
        </q-card-section>

        <q-card-actions align="right" class="bg-white text-teal">
          <q-btn
            flat
            label="Close"
            color="red"
            @click="() => (transferFundsData.show = !transferFundsData.show)"
          />
          <q-btn color="purple" flat label="Confirm" @click="transferFunds" />
        </q-card-actions>
      </q-card>
    </q-dialog>

    <!--Disbursement-->
    <DialogForm :dialogData="confirmationData" />
    <!--Transfer Receipts-->
    <DialogForm :dialogData="confirmationData1" />
  </PageWrapper>
</template>
<style lang="sass">
.my-sticky-header-column-table
  /* height or max-height is important */
  height: 600px

  /* specifying max-width so the example can
    highlight the sticky column on any browser window */
  max-width: 100%

  td:first-child
    /* bg color is important for td; just specify one */
    background-color: white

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
