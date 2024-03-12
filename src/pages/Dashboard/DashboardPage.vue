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

const rows = ref([]);
const checkRows = ref([]);
const $q = useQuasar();
const loading = ref(true);
const filter = ref("");
const disbursementFilter = ref("");
const depositStore = useDepositStore();
const checkStore = useCheckStore();
const fixed = ref(false);
const selectedAccount = ref();
const totalDisbursement = ref(0);
const totalReleasedChecks = ref(0);
const selectedBank = ref("");
const checkIndex = ref();
const tab = ref("disbursement");

const showConfirmation = (id) => {
  confirmationData.show = true;
  confirmationData.selectedCheck = id;
};

const modal1Data = reactive({
  show: false,
  id: "modal1", // Add an identifier here
});

const modal2Data = reactive({
  show: false,
  id: "modal2", // Add an identifier here
});
9;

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

const releasedCheckColumns = [...disbursementColumn];

const disbursementRows = ref([]);

const resetCheck = () => {
  // check.number = "";
  check.date = "";
  check.dvnumber = "";
  check.amount = "";
  check.disable = true;
};

const getReports = async () => {
  return await depositStore.getReports();
};

onMounted(async () => {
  rows.value = await getReports();
  loading.value = false;
});

const showDisbursement = async (data) => {
  checkIndex.value = data.No - 1;

  try {
    const response = await checkStore.getDisbursement(data.AcctNum);
    console.log(checkRows.value);
    disbursementRows.value = response;
  } catch (error) {
    disbursementRows.value = [];
  }

  totalDisbursement.value = data.TotalDV;
  totalReleasedChecks.value = data.TotalReleasedCheck;
  selectedBank.value = data.BankName;
  selectedAccount.value = data;

  const accountNo = selectedAccount.value.AcctNum;
  checkRows.value = await checkStore.getChecks(accountNo);

  // fixed.value = true;
  modal1Data.show = true;
};

const showReleasedChecks = async (data) => {
  console.log(data);
  selectedAccount.value = data;
  totalReleasedChecks.value = data.TotalReleasedCheck;
  selectedBank.value = data.BankName;
  const accountNo = selectedAccount.value.AcctNum;

  checkRows.value = await checkStore.getChecks(accountNo);
  modal2Data.show = true;
};

const addCheck = async () => {
  try {
    const response = await checkStore.updateCheck(
      confirmationData.selectedCheck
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
const confirmationData = reactive({
  show: false,
  action: addCheck,
  icon: "question_mark",
  title: "Add the selected check to disbursement?",
  selectedCheck: "",
});

const clearCheckNumber = () => {
  check.number = "";
  resetCheck();
};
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

      <template v-slot:body-cell-disbursement="props">
        <q-td style="cursor: pointer" @click="showDisbursement(props.row)">
          <q-chip color="purple-7" text-color="white">
            <span v-if="props.row.TotalDV > 0">
              ₱ {{ parseFloat(props.row.TotalDV).toLocaleString() }}</span
            >
            <span v-else> ₱ 0</span>
          </q-chip>
        </q-td>
      </template>
      <template v-slot:body-cell-TotalReleasedCheck="props">
        <q-td style="cursor: pointer" @click="showReleasedChecks(props.row)">
          <q-chip color="purple-7" text-color="white">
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
    </q-table>

    <ModalView :modalData="modal1Data">
      <template v-slot:head>
        <!-- Content for slot1 -->
        <div class="row">
          <span
            class="text-h4 text-white text-weight-bold q-pa-xs col-md-11"
            align="center"
          >
            DISBURSEMENT
          </span>
          <span class="col-md-1" align="right">
            <q-btn
              dense
              rounded
              color="red"
              icon="close"
              @click="() => (modal1Data.show = !modal1Data.show)"
            />
          </span>
        </div>

        <div class="text-body1 text-white">Account For: {{ selectedBank }}</div>
        <div class="text-h6 text-white">
          Total: ₱ {{ parseFloat(totalDisbursement).toLocaleString() }}
        </div>
      </template>
      <template v-slot:body>
        <!-- Content for slot2 -->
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
        <!-- Content for slot1 -->
        <div class="row">
          <span
            class="text-h4 text-white text-weight-bold q-pa-xs col-md-11"
            align="center"
          >
            RELEASED CHECKS
          </span>
          <span class="col-md-1" align="right">
            <q-btn
              dense
              rounded
              color="red"
              icon="close"
              @click="() => (modal2Data.show = !modal2Data.show)"
            />
          </span>
        </div>

        <div class="text-body1 text-white">Account For: {{ selectedBank }}</div>
        <div class="text-h6 text-white">
          Total: ₱ {{ parseFloat(totalReleasedChecks).toLocaleString() }}
        </div>
      </template>
      <template v-slot:body>
        <!-- Content for slot2 -->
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

    <!-- <q-dialog v-model="fixed" persistent full-width full-height>
      <q-card>
        <q-card-section style="background-color: #7b1fa2">

        </q-card-section>

        <q-separator />

        <q-card-section class="scroll">

        </q-card-section>
      </q-card>
    </q-dialog> -->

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
