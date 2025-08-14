<script setup>
import CardContainer from "src/components/CardContainer.vue";
import { onMounted, ref, toRefs, watch } from "vue";
import { reactive } from "vue";
import { form_columns } from "./constants/columns";
import { useNotify } from "src/hooks/useNotify";
import useAuthStore from "src/stores/auth-user/auth-store";
import useOfficialReceiptStore from "src/stores/or-store/official-receipt";
import LoadingComponent from "src/components/LoadingComponent.vue";
import { useQuasar } from "quasar";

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

const { details } = toRefs(props);
const $q = useQuasar();
const loading = ref(false);
const iconColor = ref("red");
const authStore = useAuthStore();
const ORStore = useOfficialReceiptStore();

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

const getBranchUtils = async (BrCode) => {
  if (!BrCode) return;

  try {
    const response = await ORStore.getORNumber(BrCode);
    details.value.OrNumber = response.data?.last_number || "";

    const coa = await ORStore.getCOA(BrCode);
    initValues["coa"].main = initValues["coa"].dump = coa;
  } catch (error) {
    warning("Failed to fetch OR series, please re-select branch to try again.");
  }
};

const accountDetails = reactive({
  accountcode: "",
  accountname: "",
  debit: "",
  credit: "",
});

const addAccount = () => {
  if (accountDetails.debit > 0 && accountDetails.credit > 0) {
    warning("You cannot have both debit and credit greater than zero.");
    return;
  }

  if (!accountDetails.accountcode || !accountDetails.accountname) {
    warning("Please fill in all account details.");
    return;
  }

  if (
    details.value.Accounts.some(
      (acc) => acc.accountcode === accountDetails.accountcode
    )
  ) {
    warning("This account code already exists.");
    return;
  }

  if (
    (accountDetails.debit <= 0 && accountDetails.credit == 0) ||
    (accountDetails.debit == 0 && accountDetails.credit <= 0)
  ) {
    warning("Please enter a valid debit or credit amount.");
    return;
  }

  details.value.Accounts.push({ ...accountDetails });
  accountDetails.accountcode = "";
  accountDetails.accountname = "";
  accountDetails.debit = "";
  accountDetails.credit = "";
};

const removeAccount = (account) => {
  const index = details.value.Accounts.indexOf(account);
  if (index > -1) {
    details.value.Accounts.splice(index, 1);
  }
};

watch(
  () => details.value.BrCode,
  (newVal) => {
    if (!newVal) {
      details.value.OrNumber = "";
      details.value.Accounts = [];
      details.value.RefDoc = "";

      return;
    }

    getBranchUtils(newVal);
    //get or series
  }
);

//get acctname after selecring account code
watch(
  () => accountDetails.accountcode,
  (newVal) => {
    const account = initValues.coa.main.find((acc) => acc.value === newVal);
    if (account) {
      accountDetails.accountname = account.label;
      return;
    }

    accountDetails.accountname = "";
    return;
  }
);

const fetchReference = async () => {
  loading.value = true;

  const formData = {
    type: details.value.RefDoc,
    referenceNumber: details.value.RefNumber,
    brCode: details.value.BrCode,
  };

  try {
    const response = await ORStore.getReferenceDetails(formData);

    details.value.RecFromName = response.data?.payee || "";
  } catch (error) {
    details.value.RecFromName = "";
    warning(
      `${
        error?.response?.data?.message ||
        "Failed to fetch OR series, please re-select branch to try again."
      }`
    );
  }

  loading.value = false;
  return;
};

//check if refnumber is input
watch(
  () => details.value.RefNumber,
  (newVal) => {
    if (newVal && details.value.RefDoc != "" && details.value.BrCode != "") {
      fetchReference();
    }
  }
);

onMounted(() => {
  getDetails();
});

const confirmSubmission = () => {
  if (details.value.Accounts.length === 0) {
    warning("Please add at least one accounting entry before saving.");
    return;
  }

  $q.dialog({
    title: "Confirm Action",
    message: `Are you sure you want to save this Official Receipt?`,
    cancel: true,
    persistent: true,
    ok: {
      push: true,
      label: "Yes",
      color: "green",
    },
  }).onOk(() => {
    props.action();
  });
};
</script>
<template>
  <CardContainer>
    <q-form class="q-gutter-md" @submit.prevent>
      <div class="flex justify-between items-center">
        <div class="flex items-center">
          <p class="text-subtitle1 text-bold">Official Receipt Form</p>
        </div>
        <div class="flex items-center">
          <div class="icon-wrapper">
            <q-icon
              class="breathing-icon"
              size="24px"
              :color="iconColor"
              name="circle"
            />
          </div>
        </div>
      </div>

      <div class="row">
        <q-select
          class="col-xs-12 col-md-4 q-pa-sm"
          label="Select Branch"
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
          v-model="details.BrCode"
        />
        <q-input
          class="col-xs-12 col-md-4 q-pa-sm"
          label="OR Number"
          outlined
          readonly
          v-model="details.OrNumber"
        />
        <q-input
          class="col-xs-12 col-md-4 q-pa-sm"
          type="date"
          label="OR Date"
          outlined
          v-model="details.OrDate"
          readonly
        />
      </div>
      <div class="row">
        <q-select
          class="col-xs-12 col-md-4 q-pa-sm"
          label="Select Reference Doc"
          outlined
          emit-value
          map-options
          fill-input
          :options="[
            { label: 'OTHERS', value: 7 },
            { label: 'CONTRACT', value: 4 },
          ]"
          v-model="details.RefDoc"
        />
        <q-input
          class="col-xs-12 col-md-4 q-pa-sm"
          label="Reference Number"
          debounce="800"
          outlined
          v-model="details.RefNumber"
        />

        <q-input
          class="col-xs-12 col-md-4 q-pa-sm"
          label="Client Name"
          outlined
          v-model="details.RecFromName"
        />
      </div>

      <div class="row">
        <q-input
          class="col-xs-12 col-md-4 q-pa-sm"
          label="Check Number"
          outlined
          v-model="details.CheckNumber"
        />
        <q-input
          class="col-xs-12 col-md-3 q-pa-sm"
          label="Bank Name"
          v-model="details.BankName"
          outlined
        />

        <q-input
          class="col-xs-12 col-md-2 q-pa-sm"
          label="Check Amount"
          type="number"
          step="0.01"
          v-model="details.ChkAmount"
          outlined
        />

        <q-input
          class="col-xs-12 col-md-2 q-pa-sm"
          type="date"
          label="Check Date"
          outlined
          v-model="details.CheckDate"
          readonly
        >
          <template v-slot:append>
            <q-icon name="event" class="cursor-pointer">
              <q-popup-proxy
                cover
                transition-show="scale"
                transition-hide="scale"
              >
                <q-date mask="YYYY-MM-DD" v-model="details.CheckDate">
                  <div class="row items-center justify-end">
                    <q-btn v-close-popup label="Close" color="primary" flat />
                  </div>
                </q-date>
              </q-popup-proxy>
            </q-icon>
          </template>
        </q-input>
        <q-input
          class="col-xs-12 col-md-1 q-pa-sm"
          label="VAT"
          outlined
          step="0.01"
          v-model="details.VAT"
          type="number"
        />
      </div>

      <div class="row">
        <q-select
          class="col-xs-12 col-md-4 q-pa-sm"
          label="Account Code"
          outlined
          :clearable="true"
          :use-input="true"
          :input-debounce="300"
          @filter="(val, update, abort) => filterFn(val, update, abort, 'coa')"
          option-value="value"
          option-label="label"
          emit-value
          :options="initValues.coa.main"
          v-model="accountDetails.accountcode"
        />
        <q-input
          class="col-xs-12 col-md-3 q-pa-sm"
          label="Account Name"
          outlined
          readonly
          v-model="accountDetails.accountname"
        />
        <q-input
          class="col-xs-12 col-md-2 q-pa-sm"
          label="Debit"
          type="number"
          outlined
          :readonly="accountDetails.credit > 0"
          step="0.01"
          v-model="accountDetails.debit"
        />
        <q-input
          class="col-xs-12 col-md-2 q-pa-sm"
          label="Credit"
          type="number"
          outlined
          v-model="accountDetails.credit"
          :readonly="accountDetails.debit > 0"
          step="0.01"
        />
        <q-btn
          class="col-xs-12 col-md-1 q-pa-sm"
          color="secondary"
          icon="add"
          flat
          @click="addAccount()"
        >
          <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
            Add Account
          </q-tooltip>
        </q-btn>
      </div>

      <q-separator />

      <q-table
        :dense="$q.screen.lt.md"
        :rows="details.Accounts"
        :columns="form_columns"
        row-key="accountcode"
        no-data-label="No Accounting Entries"
        :rows-per-page-options="[0]"
      >
        <template v-slot:body-cell-debit="props">
          <q-td :props="props">
            {{
              props.row.debit == 0
                ? "-"
                : parseFloat(props.row.debit).toFixed(2)
            }}
          </q-td>
        </template>

        <template v-slot:body-cell-credit="props">
          <q-td :props="props">
            {{
              props.row.credit == 0
                ? "-"
                : parseFloat(props.row.credit).toFixed(2)
            }}
          </q-td>
        </template>

        <template v-slot:body-cell-action="props">
          <q-td :props="props" align="center">
            <q-btn
              color="red"
              icon="remove_circle"
              dense
              flat
              @click="removeAccount(props.row)"
            >
              <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
                Remove Account
              </q-tooltip>
            </q-btn>
          </q-td>
        </template>

        <template v-slot:bottom-row>
          <q-tr>
            <q-td key="action"> &nbsp; </q-td>
            <q-td align="left" key="total">
              <strong>Total</strong>
            </q-td>
            <q-td key="debit" align="right">
              {{
                details.Accounts.reduce(
                  (sum, acc) => sum + (acc.debit ? parseFloat(acc.debit) : 0),
                  0
                ).toFixed(2) > 0
                  ? details.Accounts.reduce(
                      (sum, acc) =>
                        sum + (acc.debit ? parseFloat(acc.debit) : 0),
                      0
                    ).toFixed(2)
                  : "-"
              }}
            </q-td>
            <q-td key="credit" align="right">
              {{
                details.Accounts.reduce(
                  (sum, acc) => sum + (acc.credit ? parseFloat(acc.credit) : 0),
                  0
                ).toFixed(2) > 0
                  ? details.Accounts.reduce(
                      (sum, acc) =>
                        sum + (acc.credit ? parseFloat(acc.credit) : 0),
                      0
                    ).toFixed(2)
                  : "-"
              }}
            </q-td>
            <q-td key="action"> &nbsp; </q-td>
          </q-tr>
        </template>
      </q-table>

      <div align="right">
        <q-btn
          :disable="details.BrCode === ''"
          class="q-pa-sm"
          type="submit"
          color="primary"
          label="Save"
          @click="confirmSubmission()"
          :loading="loading"
        >
          <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
            {{
              details.BrCode === "" ? "Please select a branch first" : "Save OR"
            }}
          </q-tooltip>
        </q-btn>
      </div>
    </q-form>
  </CardContainer>

  <LoadingComponent :isSubmitting="loading" />
</template>
<style scoped>
@keyframes breathe {
  0%,
  100% {
    transform: scale(1);
  }
  50% {
    transform: scale(1.4);
  }
}

.icon-wrapper {
  display: inline-flex;
  justify-content: center;
  align-items: center;
  padding: 4px;
  border: 1px solid black;
  border-radius: 50%;
  width: fit-content;
  height: fit-content;
}

.breathing-icon {
  animation: breathe 3s ease-in-out infinite;
  display: inline-block;
}
</style>
