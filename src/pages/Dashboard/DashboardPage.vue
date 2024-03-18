<script setup>
import PageTitle from "src/components/PageTitle.vue";
import PageWrapper from "src/components/PageWrapper.vue";
import { useQuasar } from "quasar";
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

const rows = ref([]);
const checkRows = ref([]);
const fundTransitRows = ref([]);
const fundReceiptRows = ref([]);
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
const fixed = ref(false);
const selectedAccount = ref();
const totalDisbursement = ref(0);
const totalReleasedChecks = ref(0);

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
  dvnumber: "",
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
  branchModel.brcodesssssss = "";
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
};

const showConfirmation = (id) => {
  confirmationData.show = true;
  confirmationData.selectedCheck = id;
};

const showTransferCheckDialog = (data) => {
  Object.assign(transferChecks, data);
  console.log(transferChecks);
  transferFundsData.show = true;
};

const modal1Data = reactive({
  show: false,
  id: "modal1", // Add an identifier here
});

const modal2Data = reactive({
  show: false,
  id: "modal2", // Add an identifier here
});

const modal3Data = reactive({
  show: false,
  id: "modal3", // Add an identifier here
});

const modal4Data = reactive({
  show: false,
  id: "modal4", // Add an identifier here
});

const header = reactive({
  total: 0,
  title: "",
  account: "",
});

const check = reactive({
  number: "",
  date: "",
  dvnumber: "",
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

const fundTransitColumns = [...disbursementColumn];

const releasedCheckColumns = [...disbursementColumn];

const disbursementRows = ref([]);

const fillHeader = (title, account, total) => {
  header.title = title;
  header.account = `Account For: ${account}`;
  header.total = `Total: ₱ ${parseFloat(total).toLocaleString()}`;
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

const showDisbursement = async (data) => {
  checkIndex.value = data.No - 1;

  try {
    const response = await checkStore.getDisbursement(data.AcctNum);
    disbursementRows.value = response;
  } catch (error) {
    disbursementRows.value = [];
  }

  fillHeader("DISBURSEMENT", data.BankName, data.TotalDV);
  checkRows.value = await checkStore.getChecks(data.AcctNum);
  modal1Data.show = true;
};

const showReleasedChecks = async (data) => {
  console.log(data);
  fillHeader("RELEASED CHECKS", data.BankName, data.TotalReleasedCheck);
  checkRows.value = await checkStore.getChecks(data.AcctNum);
  modal2Data.show = true;
};

const showIntransitChecks = async (data) => {
  console.log(data);
  fillHeader(
    "FUNDS TRANSFER IN TRANSIT",
    data.BankName,
    data.TotalIntransitFunds
  );
  const formData = {
    accountnumber: data.AcctNum,
    brcode: data.brcode,
    checkStatus: 6,
  };
  console.log(formData);
  fundTransitRows.value = await checkStore.getTransferChecks(formData);
  checkRows.value = await checkStore.getChecks(data.AcctNum);
  modal3Data.show = true;
  console.log(fundTransitRows.value);
};

const addCheck = async () => {
  const checkStatus = 2; //meaning cleared check
  try {
    const response = await checkStore.updateCheck(
      confirmationData.selectedCheck,
      checkStatus
    );

    const checkAmount = response.data.check.checkamount;

    const newTotal =
      parseFloat(totalDisbursement.value) + parseFloat(checkAmount);
    console.log(newTotal);

    //update the total
    totalDisbursement.value = newTotal;

    //update the table value
    rows.value[checkIndex.value].TotalDV = newTotal;

    const remap = disbursementRows.value.map((data) => ({
      ...data,
      No: data.No + 1,
    }));

    disbursementRows.value = remap;
    disbursementRows.value.unshift({
      No: 1,
      ...response.data.check,
    });

    if (response.status === 200) {
      //to remove the selected check on array
      const index = checkRows.value.findIndex(
        (check) => check.checknumber == confirmationData.selectedCheck
      );

      checkRows.value.splice(index, 1);

      const remapChecks = checkRows.value.map((check, index) => ({
        ...check,
        No: ++index,
      }));

      checkRows.value = remapChecks;

      $q.notify({
        message: `Check Added to Disbursement Successfuly`,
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

const transferFunds = async () => {
  const checkStatus = 6; //intransit

  fundTransitRows;

  //to remove the selected check on array
  const index = checkRows.value.findIndex(
    (check) => check.checknumber == confirmationData.selectedCheck
  );

  checkRows.value.splice(index, 1);

  const checkAmount = response.data.check.checkamount;

  const newTotal = parseFloat(header.total) + parseFloat(checkAmount);
  console.log(newTotal);

  //update the total
  header.total = newTotal;

  //update the table value
  rows.value[checkIndex.value].TotalDV = newTotal;

  const remap = disbursementRows.value.map((data) => ({
    ...data,
    No: data.No + 1,
  }));

  disbursementRows.value = remap;
  disbursementRows.value.unshift({
    No: 1,
    ...response.data.check,
  });

  return;
  try {
    const response = await checkStore.updateCheck(
      confirmationData.selectedCheck,
      checkStatus
    );

    if (response.status === 200) {
      //to remove the selected check on array
      const index = checkRows.value.findIndex(
        (check) => check.checknumber == confirmationData.selectedCheck
      );

      checkRows.value.splice(index, 1);

      const checkAmount = response.data.check.checkamount;

      const newTotal = parseFloat(header.total) + parseFloat(checkAmount);
      console.log(newTotal);

      //update the total
      header.total = newTotal;

      //update the table value
      rows.value[checkIndex.value].TotalDV = newTotal;

      const remap = disbursementRows.value.map((data) => ({
        ...data,
        No: data.No + 1,
      }));

      disbursementRows.value = remap;
      disbursementRows.value.unshift({
        No: 1,
        ...response.data.check,
      });

      $q.notify({
        message: `Check Added to In-transit Funds`,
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

const showReceivedChecks = async (data) => {
  console.log(data);

  fillHeader(
    "FUNDS TRANSFER RECEIPTS",
    data.BankName,
    data.TotalIntransitReceivedFunds
  );

  const response = await checkStore.getFundReceipt(data.AcctCode, data.brcode);
  fundReceiptRows.value = response;
  modal4Data.show = true;
};
const confirmationData = reactive({
  show: false,
  action: addCheck,
  icon: "question_mark",
  title: "Add the selected check to disbursement?",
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
            <span v-if="props.row.TotalDV > 0">
              ₱ {{ parseFloat(props.row.TotalDV).toLocaleString() }}</span
            >
            <span v-else> ₱ 0</span>
          </q-chip>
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
              <q-tab name="checks" label="checks" />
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

              <q-tab-panel name="checks" class="bg-grey-9 text-white">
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
                          @click="showConfirmation(props.row.checknumber)"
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
              </q-tab-panel>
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
                      icon="add"
                      align="center"
                      @click="showConfirmation(props.row.checknumber)"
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
          </q-card>
        </div>
      </template>
    </ModalView>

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
              <q-tab name="checks" label="checks" />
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

                    <template v-slot:body-cell-checkamount="props">
                      <q-td>
                        ₱
                        {{ parseFloat(props.row.checkamount).toLocaleString() }}
                      </q-td>
                    </template>
                  </q-table>
                </div>
              </q-tab-panel>

              <q-tab-panel name="checks" class="bg-grey-9 text-white">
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
                          icon="arrow_outward"
                          align="center"
                          @click="showTransferCheckDialog(props.row)"
                        >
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
              </q-tab-panel>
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
              <q-tab name="disbursement" label="TRANSFERED FUNDS" />
              <q-tab name="checks" label="checks" />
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
                    :columns="fundsColumns"
                    :rows="fundReceiptRows"
                    no-data-label="No Records Available."
                    :rows-per-page-options="[100, 200]"
                  >
                    <template v-slot:top>
                      <span>DEBIT</span>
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

              <q-tab-panel name="checks" class="bg-grey-9 text-white">
                <!-- <div class="col-xs-12 col-md-12">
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
                          icon="arrow_outward"
                          align="center"
                          @click="showTransferCheckDialog(props.row)"
                        >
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
                </div> -->
              </q-tab-panel>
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

    <DialogForm :dialogData="confirmationData" />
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
