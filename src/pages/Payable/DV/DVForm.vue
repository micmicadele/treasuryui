<script setup>
import CardContainer from "src/components/CardContainer.vue";
import { formatNumber } from "src/hooks/useDataManipulation";
import { onMounted, reactive, toRefs, watch } from "vue";
import { dv_account_columns } from "./constants/columns";
import LoadingComponent from "src/components/LoadingComponent.vue";
import { useLibrariesStore } from "src/stores/Utils/libraries/libraries-store";
import { data } from "autoprefixer";
import { useQuasar } from "quasar";

const props = defineProps({
  details: Object,
  action: Function,
});

const { details: formData, action } = toRefs(props);

const { fetchLibrary } = useLibrariesStore();
const $q = useQuasar();
const options = reactive({
  branch: { main: [], dump: [] },
  taxpayers: { main: [], dump: [] },
  accounts: { main: [], dump: [] },
});

const utility = reactive({
  loading: false,
  showOptionalInfo: false,
  showInputDetails: false,
  showVariousPayee: false,
  datePeriod: {
    from: "",
    to: "",
  },
  entry: {
    acctcode: "",
    acctname: "",
    debit: "",
    credit: "",
  },
});

//for select filter
const filterFn = (val, update, abort, type, key, secondaryKey) => {
  update(() => {
    const needle = val.toLocaleLowerCase();
    const normalizedNeedle = String(needle).toLowerCase();

    options[type].main = options[type].dump.filter((v) => {
      const primaryVal = v[key] ? String(v[key]).toLowerCase() : "";
      const secondaryVal =
        secondaryKey && v[secondaryKey]
          ? String(v[secondaryKey]).toLowerCase()
          : "";

      return (
        primaryVal.includes(normalizedNeedle) ||
        (secondaryKey && secondaryVal.includes(normalizedNeedle))
      );
    });
  });
};

const fetch = async () => {
  utility.loading = true;

  const dataToFetch = [
    { route: "all-branches", key: "branch" },
    { route: "taxpayers", key: "taxpayers" },
    { route: "accounts", key: "accounts" },
  ];

  await dataToFetch.forEach(async (item) => {
    try {
      const res = await fetchLibrary(
        { brcode: formData.value.brcode },
        item.route
      );

      const { data } = res;

      options[item.key].main = options[item.key].dump = data;
    } catch (e) {
      options[item.key].main = options[item.key].dump = [];
    }
  });

  utility.loading = false;
};

//check pay to and tag tin if selected and put xxx if not existing
watch(
  () => [formData.value.payto],
  () => {
    if (formData.value.payto) {
      const selected = options.taxpayers.main.find(
        (item) => item.TIN === formData.value.payto
      );
      formData.value.tin = selected ? selected.TIN : "xxx";
      return;
    }

    formData.value.tin = "";
    return;
  }
);

//watch acctcode and put acctname
watch(
  () => [utility.entry.acctcode],
  () => {
    if (utility.entry.acctcode) {
      const selected = options.accounts.main.find(
        (item) => item.acctcode === utility.entry.acctcode
      );
      utility.entry.acctname = selected ? selected.acctname : "";
      return;
    }
    utility.entry.acctname = "";
    return;
  }
);

const manipulateEntry = async (accountCode, action) => {
  //remove entry
  if (action === "remove") {
    formData.value.entries = formData.value.entries.filter(
      (item) => item.acctcode !== accountCode
    );
    return;
  }

  if (utility.entry.debit <= 0) {
    utility.entry.debit = 0;
  } else {
    utility.entry.debit = parseFloat(utility.entry.debit);
  }

  if (utility.entry.credit <= 0) {
    utility.entry.credit = 0;
  } else {
    utility.entry.credit = parseFloat(utility.entry.credit);
  }

  if (utility.entry.acctname == "") {
    danger("Please provide the proper account code!");
    return;
  }

  if (utility.entry.debit > 0 && utility.entry.credit > 0) {
    danger("Do not enter values for both debit and credit in one record!");
    return;
  }

  if (utility.entry.debit <= 0 && utility.entry.credit <= 0) {
    danger("Please enter a value for either debit or credit!");
    return;
  }

  //add entry (check if exists first then add amounts)
  const exists = formData.value.entries.find(
    (item) => item.acctcode === accountCode
  );

  if (exists) {
    const index = formData.value.entries.indexOf(exists);

    if (index === -1) {
      return;
    }

    formData.value.entries[index].debit += utility.entry.debit;
    formData.value.entries[index].credit += utility.entry.credit;
  } else {
    formData.value.entries.push({ ...utility.entry, acctcode: accountCode });

    Object.keys(utility.entry).forEach((key) => {
      utility.entry[key] = "";
    });
  }

  return;
};

const confirmAction = (params, action) => {
  $q.dialog({
    title: "Confirm Action",
    message: `Are you sure?`,
    cancel: true,
    persistent: true,
    ok: {
      push: true,
      label: "Yes",
      color: "green",
    },
  }).onOk(() => {
    switch (action) {
      case "remove":
        manipulateEntry(params, "remove");
        break;
      case "add":
        manipulateEntry(params, "add");
        break;
    }
  });
};

onMounted(() => {
  fetch();
});
</script>

<template>
  <CardContainer>
    <div class="row">
      <div class="col-12 q-ml-md flex items-center">
        <p class="text-bold q-mt-md">Disbursement Voucher Entry Form</p>
        <q-checkbox
          v-model="formData.vatable"
          :true-value="1"
          :false-value="0"
          label="VATABLE"
          color="primary"
          class="q-ml-lg"
          size="lg"
        />
      </div>
    </div>

    <div class="row">
      <q-select
        outlined
        clearable
        fill-input
        hide-selected
        class="col-xs-12 col-md-4 q-pa-md"
        v-model="formData.dvtransmital"
        use-input
        @filter="
          (val, update, abort) =>
            filterFn(val, update, abort, 'branch', 'BrLoc', 'BrCode')
        "
        :options="options.branch['main']"
        option-label="BrLoc"
        option-value="BrCode"
        emit-value
        map-options
        label="Transmit DV"
        :null-value="null"
      />

      <q-input
        outlined
        class="col-xs-12 col-md-4 q-pa-md"
        label="DV Number"
        v-model="formData.dvnumber"
        readonly
      />

      <q-input
        outlined
        class="col-xs-12 col-md-4 q-pa-md"
        label="DV Date"
        v-model="formData.dvdate"
        readonly
      />
    </div>

    <div class="row">
      <q-select
        outlined
        clearable
        fill-input
        hide-selected
        class="col-xs-12 col-md-4 q-pa-md"
        v-model="formData.payto"
        use-input
        @filter="
          (val, update, abort) =>
            filterFn(val, update, abort, 'taxpayers', 'RegName', 'TIN')
        "
        :options="options.taxpayers['main']"
        option-label="RegName"
        option-value="TIN"
        emit-value
        map-options
        label="Pay To"
        :null-value="null"
      >
        <template v-slot:append>
          <q-btn
            flat
            dense
            :icon="
              utility.showVariousPayee ? 'check_box' : 'check_box_outline_blank'
            "
            size="16px"
            @click="utility.showVariousPayee = !utility.showVariousPayee"
            color="blue"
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
      </q-select>
      <q-input
        outlined
        class="col-xs-12 col-md-4 q-pa-md"
        label="TIN"
        v-model="formData.tin"
      >
        <template v-slot:append>
          <q-btn flat dense round icon="info" size="16px" color="red">
            <q-tooltip
              anchor="top middle"
              self="bottom middle"
              class="bg-white text-red text-caption shadow-2"
            >
              Note: Replace with xxx if the payee does not have TIN
            </q-tooltip>
          </q-btn>
        </template>
      </q-input>

      <q-input
        outlined
        class="col-xs-12 col-md-4 q-pa-md"
        label="Terms"
        v-model="formData.terms"
      />
    </div>

    <div class="row">
      <q-input
        outlined
        class="col-xs-12 col-md-4 q-pa-md"
        label="Due Date"
        v-model="formData.duedate"
      />

      <q-input
        outlined
        class="col-xs-12 col-md-4 q-pa-md"
        label="Reference No."
        v-model="formData.referenceNo"
      />
      <q-input
        outlined
        class="col-xs-12 col-md-4 q-pa-md"
        label="Reference Document"
        v-model="formData.referenceDoc"
      />
    </div>

    <div class="row">
      <q-input
        type="textarea"
        outlined
        class="col-12 q-pa-md"
        label="Particulars"
        v-model="formData.particulars"
      />
    </div>

    <!-- Show Option Icon -->
    <p
      v-bind:class="utility.showOptionalInfo ? 'text-red' : 'text-blue'"
      class="cursor-pointer q-ma-md"
      style="text-decoration: underline; width: 250px"
      @click="utility.showOptionalInfo = !utility.showOptionalInfo"
    >
      <q-icon
        :name="utility.showOptionalInfo ? 'visibility_off' : 'visibility'"
        class="q-mr-sm"
        size="24px"
      />
      {{
        utility.showOptionalInfo
          ? "Hide Optional Information"
          : "Show Optional Information"
      }}
    </p>
  </CardContainer>

  <CardContainer v-if="utility.showOptionalInfo" title="Optional Information">
    <div class="row q-gutter-md justify-center">
      <q-input
        outlined
        class="col-xs-12 col-md-5"
        label="Date Period"
        v-model="utility.datePeriod.from"
        readonly
      >
        <template v-slot:append>
          <q-btn flat dense round icon="date_range" size="16px"> </q-btn>
        </template>
      </q-input>

      <!-- Payroll, Consolidated, KTF Buttons -->
      <q-btn
        push
        dense
        class="col-xs-12 col-md-2"
        label="Payroll"
        color="primary"
        icon="payments"
      />
      <q-btn
        push
        dense
        class="col-xs-12 col-md-2"
        label="Consolidated"
        icon="list"
        color="secondary"
      />
      <q-btn
        push
        dense
        class="col-xs-12 col-md-2"
        icon="handshake"
        label="KTF"
        color="teal"
      />

      <!-- no -->
      <q-input
        outlined
        class="col-12 q-px-md"
        label="RPCF No."
        v-model="formData.rpcfnumber"
        readonly
        hint="For multiple PCV replenishment, please separate by comma."
      />
      <q-input
        outlined
        class="col-12 q-px-md"
        label="RRF No."
        v-model="formData.rrfnumber"
        readonly
        hint="For multiple RFV replenishment, please separate by comma."
      />
      <q-input
        outlined
        class="col-12 q-px-md"
        label="Certification No."
        v-model="formData.certno"
        readonly
        hint="For multiple certifications, please separate by comma."
      />
    </div>
  </CardContainer>

  <CardContainer title="Account Entries">
    <!-- Show Option Icon -->
    <p
      v-bind:class="utility.showInputDetails ? 'text-red' : 'text-blue'"
      class="cursor-pointer q-ma-md"
      style="text-decoration: underline; width: 300px"
      @click="utility.showInputDetails = !utility.showInputDetails"
    >
      <q-icon name="input" class="q-mr-sm" size="24px" />
      Click here to input complete details
    </p>
    <div class="row q-gutter-md justify-center">
      <q-select
        dense
        outlined
        clearable
        fill-input
        hide-selected
        class="col-xs-12 col-md-3"
        v-model="utility.entry.acctcode"
        use-input
        @filter="
          (val, update, abort) =>
            filterFn(val, update, abort, 'accounts', 'acctname', 'acctcode')
        "
        :options="options.accounts['main']"
        option-label="custom_value"
        option-value="acctcode"
        emit-value
        map-options
        label="Account Code"
        :null-value="null"
      />

      <q-input
        outlined
        dense
        class="col-xs-12 col-md-3"
        label="Account Name"
        v-model="utility.entry.acctname"
        readonly
      />
      <q-input
        :disable="utility.entry.credit > 0"
        outlined
        dense
        class="col-xs-12 col-md-2"
        label="Debit"
        v-model="utility.entry.debit"
      />
      <q-input
        :disable="utility.entry.debit > 0"
        outlined
        dense
        class="col-xs-12 col-md-2"
        label="Credit"
        v-model="utility.entry.credit"
      />
      <q-btn
        class="col-xs-12 col-md-1"
        dense
        color="primary"
        icon="add"
        @click="confirmAction(utility.entry.acctcode, 'add')"
      />
    </div>

    <q-table
      title="Account Entries"
      flat
      :dense="$q.screen.lt.md"
      :rows="formData.entries"
      class="q-mt-md q-mb-xl"
      :columns="dv_account_columns"
      row-key="acctcode"
      :loading="utility.loading"
      :rows-per-page-options="[0]"
      :pagination="{ rowsPerPage: 0 }"
      hide-bottom
    >
      <template v-slot:body-cell-action="props">
        <q-td :props="props" align="center">
          <q-btn
            color="red"
            icon="remove_circle"
            dense
            flat
            @click="confirmAction(props.row.acctcode, 'remove')"
          >
            <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
              Remove Account
            </q-tooltip>
          </q-btn>
        </q-td>
      </template>

      <template v-slot:bottom-row>
        <q-tr>
          <q-td colspan="2" class="text-bold text-right">TOTAL: </q-td>

          <q-td width="100px" class="text-right text-bold">
            {{
              formatNumber(
                formData.entries?.reduce(
                  (a, b) => parseFloat(a) + parseFloat(b.debit),
                  0
                )
              )
            }}</q-td
          >

          <q-td width="100px" class="text-right text-bold">
            {{
              formatNumber(
                formData.entries?.reduce(
                  (a, b) => parseFloat(a) + parseFloat(b.credit),
                  0
                )
              )
            }}</q-td
          >
          <q-td width="100px" class="text-bold text-right">&nbsp; </q-td>
        </q-tr>
      </template>
    </q-table>
  </CardContainer>

  <CardContainer title="Signatories">
    <div class="row">
      <q-input
        dense
        readonly
        outlined
        class="col-xs-12 col-md-4 q-pa-md"
        label="Prepared By"
        v-model="formData.preparedby"
      />
      <q-input
        dense
        readonly
        outlined
        class="col-xs-12 col-md-4 q-pa-md"
        label="Checked By"
        v-model="formData.checkedby"
      /><q-input
        dense
        readonly
        outlined
        class="col-xs-12 col-md-4 q-pa-md"
        label="Audited By"
        v-model="formData.auditedby"
      />
      <q-input
        dense
        readonly
        outlined
        class="col-xs-12 col-md-6 q-pa-md"
        label="Recommending Approval"
        v-model="formData.recommendapp"
      />
      <q-input
        dense
        readonly
        outlined
        class="col-xs-12 col-md-6 q-pa-md"
        label="Approved By"
        v-model="formData.approvedby"
      />
    </div>
    <div align="right">
      <q-btn
        label="Save"
        icon="save"
        color="primary"
        @click="() => console.log(formData)"
      />
    </div>
  </CardContainer>
  <LoadingComponent :isSubmitting="utility.loading" />
</template>
