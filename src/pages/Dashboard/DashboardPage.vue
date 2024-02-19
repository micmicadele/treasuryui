<script setup>
import PageTitle from "src/components/PageTitle.vue";
import PageWrapper from "src/components/PageWrapper.vue";
import { useQuasar } from "quasar";
import { onMounted, ref, reactive } from "vue";
import { useDepositStore } from "src/stores/deposit-store/deposit-store";
import { useCheckStore } from "src/stores/check-store/check-store";
import { columns } from "./constants/columns";
import InputForm from "src/components/QForms/InputForm.vue";
import DatePicker from "src/components/QForms/DatePicker.vue";

const rows = ref([]);
const $q = useQuasar();
const loading = ref(true);
const filter = ref("");
const disbursementFilter = ref("");
const depositStore = useDepositStore();
const checkStore = useCheckStore();
const fixed = ref(false);
const selectedAccount = ref();
const totalDisbursement = ref(0);
const checkIndex = ref();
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
  console.log(data);
  checkIndex.value = data.No - 1;
  const response = await checkStore.getDisbursement(data.AcctNum);
  disbursementRows.value = response;

  // totalDisbursement.value = response
  //   .reduce(
  //     (accumulator, currentValue) =>
  //       parseFloat(accumulator) + parseFloat(currentValue.checkamount),
  //     0
  //   )
  //   .toLocaleString();

  totalDisbursement.value = data.Total;

  selectedAccount.value = data;
  fixed.value = true;
};

const verifyCheck = async () => {
  resetCheck();

  try {
    const response = await checkStore.getCheck(check.number);
    console.log(response);
    console.log(check.number);
    console.log(selectedAccount.value.AcctNum);

    if (selectedAccount.value.AcctNum == response.accountnumber) {
      console.log("true");

      check.amount = `₱ ` + parseFloat(response.checkamount).toLocaleString();
      check.date = response.checkdate;
      check.dvnumber = response.dvnumber;

      if (response.checkstatus == 1) {
        console.log("update to checkstatus 2");
        check.disable = false;

        $q.notify({
          message: `Record Found!`,
          type: "positive",
        });
      } else {
        $q.notify({
          message: `Check Status Is Already Cleared`,
          type: "negative",
        });
      }
    } else {
      $q.notify({
        message: `Check Doesn't Belong To  The Account Number Selected`,
        type: "negative",
      });
    }
  } catch (error) {
    $q.notify({
      message: `No Record Found!`,
      type: "negative",
    });
    console.log(error);
  }
};
const addCheck = async () => {
  console.log();

  try {
    const response = await checkStore.updateCheck(check.number);

    const checkAmount = response.data.check.checkamount;

    const newTotal =
      parseFloat(totalDisbursement.value) + parseFloat(checkAmount);
    console.log(newTotal);

    //update the total
    totalDisbursement.value = newTotal;

    //update the table value
    rows.value[checkIndex.value].Total = newTotal;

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
      // fixed.value = false;
      check.disable = true;
      $q.notify({
        message: `Check Status Is Already Cleared`,
        type: "positive",
      });
    }
  } catch (error) {
    $q.notify({
      message: `${error.response.data.message}`,
      type: "negative",
    });
  }
};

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
            ₱ {{ parseFloat(props.row.Total).toLocaleString() }}
          </q-chip>
        </q-td>
      </template>
    </q-table>

    <q-dialog v-model="fixed" persistent>
      <q-card>
        <q-card-section style="background-color: #7b1fa2">
          <div
            class="text-h4 text-white text-weight-bold q-pa-xs"
            align="center"
          >
            DISBURSEMENT
          </div>
          <div class="text-body1 text-white">
            Account For: BDO - Eternal Crematory - Binan
          </div>
          <div class="text-h6 text-white">
            Total: ₱ {{ parseFloat(totalDisbursement).toLocaleString() }}
          </div>
        </q-card-section>

        <q-separator />

        <q-card-section style="max-height: 50vh" class="scroll">
          <div class="row">
            <!-- <div class="col-xs-12 col-md-2 q-pb-md q-pl-sm text-subtitle1">
              ₱ 400.00
            </div> -->

            <InputForm
              design="col-xs-12 col-md-12 q-px-sm"
              label="Check Number"
              :model="check"
              id="number"
              :required="true"
            />
            <InputForm
              design="col-xs-12 col-md-12 q-pb-sm q-px-sm"
              label="DVNumber"
              :model="check"
              id="dvnumber"
              :readonly="true"
              icon="tag"
            />

            <InputForm
              design="col-xs-12 col-md-6 q-px-sm"
              label="Check Amount"
              :model="check"
              id="amount"
              :readonly="true"
              icon="payments"
            />

            <DatePicker
              design="col-xs-12 col-md-6 q-px-sm"
              :model="check"
              id="date"
              label="Check Date"
            />

            <q-btn
              label="Check"
              color="purple-9"
              icon="search"
              class="col-xs-12 col-md-12 q-ma-sm"
              @click="verifyCheck"
            />
            <!-- <div class="col-xs-12 col-md-12">

            </div> -->

            <q-btn
              dense
              label="Add"
              color="purple-9"
              class="col-xs-12 col-md-12 q-ma-sm"
              icon="add"
              :disable="check.disable"
              @click="addCheck"
            />

            <q-table
              bordered
              flat
              class="col-xs-12 col-md-12"
              dense
              :filter="disbursementFilter"
              :columns="disbursementColumn"
              :rows="disbursementRows"
              no-data-label="No Records Available."
              :rows-per-page-options="[100, 200]"
            >
              <template v-slot:top>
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
                  ₱ {{ parseFloat(props.row.checkamount).toLocaleString() }}
                </q-td>
              </template>
            </q-table>
          </div>
        </q-card-section>

        <q-separator />

        <q-card-actions align="right">
          <q-btn
            flat
            label="Close"
            color="red"
            v-close-popup
            @click="clearCheckNumber"
          />
          <!-- <q-btn flat label="Accept" color="primary" v-close-popup /> -->
        </q-card-actions>
      </q-card>
    </q-dialog>
  </PageWrapper>
</template>
