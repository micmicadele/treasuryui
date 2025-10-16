<script setup>
import CardContainer from "src/components/CardContainer.vue";
import { onMounted, ref, toRefs, watch } from "vue";
import { reactive } from "vue";
import { form_columns } from "./constants/columns";
import { useNotify } from "src/hooks/useNotify";
import useAuthStore from "src/stores/auth-user/auth-store";
import LoadingComponent from "src/components/LoadingComponent.vue";
import { useQuasar } from "quasar";
import { useBranchORStore } from "src/stores/Receivables/branch-or-store/official-receipt";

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
const authStore = useAuthStore();
const { fetchData } = useBranchORStore();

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
        v.acctname.toString().toLocaleLowerCase().indexOf(needle) > -1 ||
        v.acctcode.toString().toLocaleLowerCase().indexOf(needle) > -1
    );
  });
};

const getBranchUtils = async () => {
  try {
    const res = await fetchData({ brcode: details.value.BrCode }, "branch-coa");
    const { data: coa } = res;
    initValues["coa"].main = initValues["coa"].dump = coa;
  } catch (error) {
    warning(
      error?.response?.data?.message ||
        "Failed to fetch Chart of Accounts, Could not establish connection to branch."
    );
  }
};

const accountDetails = reactive({
  selectedAcct: null,
  acctcode: "",
  acctname: "",
  debit: "",
  credit: "",
});

const addAccount = () => {
  if (accountDetails.debit > 0 && accountDetails.credit > 0) {
    warning("You cannot have both debit and credit greater than zero.");
    return;
  }

  if (!accountDetails.acctcode || !accountDetails.acctname) {
    warning("Please fill in all account details.");
    return;
  }

  if (
    details.value.entries.some(
      (acc) => acc.acctcode === accountDetails.acctcode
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

  details.value.entries.push({
    acctcode: accountDetails.acctcode,
    acctname: accountDetails.acctname,
    debit: accountDetails.debit ? parseFloat(accountDetails.debit) : 0,
    credit: accountDetails.credit ? parseFloat(accountDetails.credit) : 0,
  });

  accountDetails.acctcode = "";
  accountDetails.acctname = "";
  accountDetails.debit = "";
  accountDetails.credit = "";
  accountDetails.selectedAcct = null;
};

const removeAccount = (account) => {
  const index = details.value.entries.indexOf(account);
  if (index > -1) {
    details.value.entries.splice(index, 1);
  }
};

//get acctname after selecring account code
watch(
  () => accountDetails.selectedAcct,
  (newVal) => {
    if (newVal === null || newVal === undefined || newVal === "") {
      accountDetails.acctname = "";
      accountDetails.acctcode = "";
      return;
    }

    //split custom value using ' | ' and set acctname
    const accountDetailsSplit = newVal.split("|");
    accountDetails.acctcode = accountDetailsSplit[0]?.trim() || "";
    accountDetails.acctname = accountDetailsSplit[1]?.trim() || "NOT DEFINED";
  }
);

onMounted(() => {
  getDetails();
});

watch(
  () => details.value.BrCode,
  (newVal) => {
    if (newVal) {
      getBranchUtils();
    } else {
      initValues.coa.main = initValues.coa.dump = [];
    }
  }
);

const confirmSubmission = () => {
  if (details.value.entries.length === 0) {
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
    //check first if one entry has no acctcode
    if (
      details.value.entries.some((acc) => !acc.acctcode || acc.acctcode === "")
    ) {
      warning("Please fill in all account codes.");
      return;
    }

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
      </div>
      <div class="row">
        <q-select
          class="col-xs-12 col-md-4 q-pa-sm"
          label="Select Branch"
          outlined
          :clearable="true"
          :use-input="true"
          :input-debounce="300"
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
          v-model="details.OrNumber"
        />
        <q-input
          class="col-xs-12 col-md-4 q-pa-sm"
          label="OR Date"
          outlined
          v-model="details.OrDate"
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
          readonly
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
          readonly
          outlined
          v-model="details.RecFromName"
        />
      </div>

      <div class="row">
        <q-input
          class="col-xs-12 col-md-2 q-pa-sm"
          label="Cash"
          outlined
          v-model="details.Amount"
        />
        <q-input
          class="col-xs-12 col-md-2 q-pa-sm"
          label="Card"
          outlined
          v-model="details.CARDAMOUNT"
        />

        <q-input
          class="col-xs-12 col-md-2 q-pa-sm"
          label="Check"
          type="number"
          v-model="details.ChkAmount"
          outlined
        />

        <q-input
          class="col-xs-12 col-md-3 q-pa-sm"
          label="Bank Name"
          v-model="details.BankName"
          outlined
        />

        <q-input
          class="col-xs-12 col-md-1 q-pa-sm"
          label="Check Date"
          outlined
          v-model="details.CheckDate"
        >
        </q-input>
        <q-input
          class="col-xs-12 col-md-1 q-pa-sm"
          label="Check Number"
          outlined
          v-model="details.CheckNumber"
        />

        <q-input
          class="col-xs-12 col-md-1 q-pa-sm"
          label="VAT"
          outlined
          step="0.01"
          v-model="details.VAT"
          type="number"
        />
      </div>
    </q-form>
  </CardContainer>
  <CardContainer>
    <p class="text-subtitle1 text-bold">Accounting Entries</p>
    <div class="row q-gutter-md justify-center">
      <q-select
        class="col-xs-12 col-md-3"
        label="Account Code"
        outlined
        hide-selected
        fill-input
        :clearable="true"
        :use-input="true"
        :input-debounce="300"
        @filter="(val, update, abort) => filterFn(val, update, abort, 'coa')"
        :options="
          initValues.coa.main.map((item) => ({
            label: `${item.acctcode} | ${item.acctname}`,
            value: `${item.acctcode} | ${item.acctname}`,
          }))
        "
        option-value="value"
        option-label="label"
        emit-value
        v-model="accountDetails.selectedAcct"
      />
      <q-input
        class="col-xs-12 col-md-3"
        label="Account Name"
        outlined
        readonly
        v-model="accountDetails.acctname"
      />
      <q-input
        class="col-xs-12 col-md-2"
        label="Debit"
        type="number"
        outlined
        :readonly="accountDetails.credit > 0"
        step="0.01"
        v-model="accountDetails.debit"
      />
      <q-input
        class="col-xs-12 col-md-2"
        label="Credit"
        type="number"
        outlined
        v-model="accountDetails.credit"
        :readonly="accountDetails.debit > 0"
        step="0.01"
      />
      <q-btn
        class="col-xs-12 col-md-1"
        dense
        color="primary"
        icon="add"
        @click="addAccount()"
      />
    </div>

    <q-table
      class="q-mt-md"
      flat
      :dense="$q.screen.lt.md"
      :rows="details.entries"
      :columns="form_columns"
      row-key="acctcode"
      no-data-label="No Accounting Entries"
      :rows-per-page-options="[0]"
    >
      <!-- if isNotChangeable only change entry itself not the values -->
      <template v-slot:body-cell-acctcode="props">
        <q-td :props="props" v-if="props.row.isNotChangeable == 0">
          {{ props.row.acctcode }}
        </q-td>
        <!-- Breath -->
        <q-td :props="props" v-else>
          <q-select
            style="max-width: 50%; min-width: 20%"
            label="Code"
            outlined
            hide-selected
            fill-input
            :clearable="true"
            :use-input="true"
            :input-debounce="300"
            @filter="
              (val, update, abort) => filterFn(val, update, abort, 'coa')
            "
            :options="
              initValues.coa.main.map((item) => ({
                label: `${item.acctcode} | ${item.acctname}`,
                value: `${item.acctcode} | ${item.acctname}`,
              }))
            "
            option-value="value"
            option-label="label"
            emit-value
            v-model="props.row.acctcode"
            @update:model-value="
              (val) => {
                if (val === null || val === undefined || val === '') {
                  props.row.acctcode = '';
                  props.row.acctname = '';
                  return;
                }

                //split custom value using ' | ' and set acctname
                const accountDetails = val.split('|');
                //new acct code must not be equal to existing acct codes
                if (
                  details.entries.some(
                    (acc) => acc.acctcode === accountDetails[0]
                  )
                ) {
                  warning('This account code already exists.');
                  props.row.acctcode = '';
                  props.row.acctname = '';
                  return;
                }

                props.row.acctcode = accountDetails[0] || '';
                props.row.acctname = accountDetails[1] || 'NOT DEFINED';
              }
            "
          />
        </q-td>
      </template>

      <template v-slot:body-cell-debit="props">
        <q-td :props="props">
          {{
            props.row.debit == 0 ? "-" : parseFloat(props.row.debit).toFixed(2)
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
            :disable="props.row.isNotChangeable == 1"
            color="red"
            icon="remove_circle"
            dense
            flat
            @click="removeAccount(props.row)"
          >
            <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
              {{
                props.row.isNotChangeable == 1
                  ? "This entry cannot be removed"
                  : "Remove Entry"
              }}
            </q-tooltip>
          </q-btn>
        </q-td>
      </template>

      <template v-slot:bottom-row>
        <q-tr>
          <q-td key="action"> &nbsp; </q-td>
          <q-td align="right" key="total">
            <strong>Total</strong>
          </q-td>
          <q-td key="debit" width="100px" align="right">
            {{
              details.entries
                .reduce(
                  (sum, acc) => sum + (acc.debit ? parseFloat(acc.debit) : 0),
                  0
                )
                .toFixed(2) > 0
                ? details.entries
                    .reduce(
                      (sum, acc) =>
                        sum + (acc.debit ? parseFloat(acc.debit) : 0),
                      0
                    )
                    .toFixed(2)
                : "-"
            }}
          </q-td>
          <q-td key="credit" width="100px" align="right">
            {{
              details.entries
                .reduce(
                  (sum, acc) => sum + (acc.credit ? parseFloat(acc.credit) : 0),
                  0
                )
                .toFixed(2) > 0
                ? details.entries
                    .reduce(
                      (sum, acc) =>
                        sum + (acc.credit ? parseFloat(acc.credit) : 0),
                      0
                    )
                    .toFixed(2)
                : "-"
            }}
          </q-td>
          <q-td key="action" width="100px"> &nbsp; </q-td>
        </q-tr>
      </template>
    </q-table>

    <div align="right">
      <q-btn
        :disable="details.BrCode === ''"
        class="q-pa-sm"
        type="submit"
        icon="save"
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
