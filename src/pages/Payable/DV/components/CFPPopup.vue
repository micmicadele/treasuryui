<script setup>
import { useQuasar } from "quasar";
import CardContainer from "src/components/CardContainer.vue";
import { useNotify } from "src/hooks/useNotify";
import { useDVStore } from "src/stores/Payables/DV/dv-store";
import { useLibrariesStore } from "src/stores/Utils/libraries/libraries-store";
import { onMounted, reactive, toRefs, watch } from "vue";
import { cfp_columns } from "../constants/columns";
import { formatNumber } from "src/hooks/useDataManipulation";
import LoadingComponent from "src/components/LoadingComponent.vue";
import FilterTaxPayer from "src/components/Selector/FilterTaxPayer.vue";

const props = defineProps({
  dialog: Object,
});

const { fetchData, submitForm } = useDVStore();
const { success, danger } = useNotify();
const { fetchLibrary } = useLibrariesStore();
const { dialog } = toRefs(props);
const $q = useQuasar();

const utility = reactive({
  brcode: "",
  cfpnum: "",
  taxpayer: "",
  isEditing: false,
  loading: false,
});

const formData = reactive({
  AcctCode: "",
  AcctName: "",
  taxpayer: "",
  tin: "",
  details: "",
  atc_code: "",
  gross: "",
  Debit: "",
  Credit: "",
});

const optionTaxPayers = reactive({
  label: "Taxpayer",
  filter_by: "name",
  optionLabel: "custom_value",
  optionValue: "custom_value",
  key: "taxpayer",
  model: utility,
});

const data = reactive({
  rows: [],
  branches: {
    main: [],
    dump: [],
  },
  accounts: {
    main: [],
    dump: [],
  },
  atc_codes: {
    main: [],
  },
  cfpDetails: [],
});

//for select filter
const filterFn = (val, update, abort, type, key, secondaryKey) => {
  update(() => {
    const needle = val.toLocaleLowerCase();
    const normalizedNeedle = String(needle).toLowerCase();

    data[type].main = data[type].dump.filter((v) => {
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

const getDetails = async (type) => {
  utility.loading = true;
  try {
    const res = await fetchLibrary({ brcode: utility?.brcode }, type);

    const { data: FetchedData } = res;

    data[type].main = data[type].dump = FetchedData;
  } catch (e) {
    data[type].main = data[type].dump = [];
  }

  utility.loading = false;
};

const findCFP = async () => {
  if (!utility.brcode || !utility.cfpnum) {
    danger("Please fill up all required fields.");
    return;
  }

  utility.loading = true;

  try {
    const res = await fetchData(
      {
        brcode: utility.brcode,
        cfpnum: utility.cfpnum,
      },
      "cfp"
    );

    const { data: cfpData } = res;

    utility.isEditing = true;
    data.cfpDetails = cfpData;
  } catch (e) {
    data.cfpDetails = [];
    danger(e?.response?.data?.message || "Error fetching CFP details.");
  }

  utility.loading = false;
};

const saveChanges = async () => {
  try {
    if (data.cfpDetails.length === 0) {
      danger("No entries to save.");
      return;
    }

    if (
      data.cfpDetails.reduce(
        (a, b) => parseFloat(a) + parseFloat(b.Debit),
        0
      ) !==
      data.cfpDetails.reduce((a, b) => parseFloat(a) + parseFloat(b.Credit), 0)
    ) {
      danger("Total Debit and Credit must be equal.");
      return;
    }

    utility.loading = true;
    //save changes

    const response = await submitForm(
      {
        brcode: utility.brcode,
        cfpnum: utility.cfpnum,
        newEntries: data.cfpDetails,
      },
      "save-cfp"
    );

    success(response?.data?.message || "CFP Entries updated successfully.");
    resetAndCloseForm("reset");
  } catch (e) {
    danger(e?.response?.data?.message || "Error saving CFP details.");
  }

  utility.loading = false;
  return;
};

const manipulateEntry = async (params, action) => {
  //remove entry
  if (action === "remove") {
    data.cfpDetails = data.cfpDetails.filter(
      (item) =>
        item.AcctCode !== params.AcctCode &&
        item.atc_code !== params.atc_code &&
        item.tin !== params.tin
    );
    return;
  }

  if (formData.gross <= 0) {
    formData.gross = 0;
  } else {
    formData.gross = parseFloat(formData.gross);
  }

  if (formData.Debit <= 0) {
    formData.Debit = 0;
  } else {
    formData.Debit = parseFloat(formData.Debit);
  }

  if (formData.Credit <= 0) {
    formData.Credit = 0;
  } else {
    formData.Credit = parseFloat(formData.Credit);
  }

  if (formData.AcctName == "") {
    danger("Please provide the proper account code!");
    return;
  }

  if (
    formData.AcctCode == "100 500-01" ||
    formData.AcctCode == "200 500-03" ||
    formData.AcctCode == "200 500-04" ||
    formData.AcctCode == "01215" ||
    formData.AcctCode == "02115"
  ) {
    if (formData.tin == "") {
      danger("Please provide the tax payer's TIN!");
      return;
    }
  }

  if (
    (formData.AcctCode == "100 500-01" ||
      formData.AcctCode == "200 500-03" ||
      formData.AcctCode == "200 500-01" ||
      formData.AcctCode == "01215" ||
      formData.AcctCode == "02115") &&
    formData.details == ""
  ) {
    danger("Please provide particulars");
    return;
  }

  if (formData.AcctCode == "100 500-01") {
    var lef = formData.atc_code.substring(0, 1);
    if (lef.toUpperCase() == "W") {
      danger("You may have selected the wrong tax code!");
      return;
    }
  }

  if (
    (formData.AcctCode == "100 500-01" ||
      formData.AcctCode == "200 500-03" ||
      formData.AcctCode == "200 500-04" ||
      formData.AcctCode == "01215" ||
      formData.AcctCode == "02115") &&
    (formData.gross <= 0 || isNaN(formData.gross))
  ) {
    danger("Please provide gross amount!");
    return;
  }

  if (formData.Debit > 0 && formData.Credit > 0) {
    danger("Do not enter values for both debit and credit in one record!");
    return;
  }

  if (formData.Debit <= 0 && formData.Credit <= 0) {
    danger("Please enter a value for either debit or credit!");
    return;
  }

  //add entry (check if exists first then add amounts)
  const exists = data.cfpDetails.find(
    (item) =>
      item.AcctCode === params.AcctCode &&
      item.atc_code === params.atc_code &&
      item.tin === params.tin
  );

  if (exists) {
    const index = data.cfpDetails.indexOf(exists);

    if (index === -1) {
      return;
    }

    data.cfpDetails[index].Debit += formData.Debit;
    data.cfpDetails[index].Credit += formData.Credit;
    data.cfpDetails[index].gross += formData.gross;
  } else {
    data.cfpDetails.push({ ...formData, AcctCode: formData.AcctCode });
  }

  Object.keys(formData).forEach((key) => {
    formData[key] = "";
  });

  utility.taxpayer = "";

  return;
};

const confirmAction = (params, action) => {
  switch (action) {
    case "remove":
      manipulateEntry(params, "remove");
      return;

    case "add":
      manipulateEntry(params, "add");
      return;

    case "close":
      resetAndCloseForm("close");
      return;
  }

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
      case "fetch":
        findCFP();
        break;
      case "save":
        saveChanges();
        break;
    }
  });
};

watch(
  () => [utility.brcode, utility.cfpnum],
  () => {
    data.cfpDetails = [];
    utility.isEditing = false;

    if (utility.brcode) {
      getDetails("accounts");
    } else {
      data["accounts"].main = data["accounts"].dump = [];
    }
  }
);

const resetAndCloseForm = (type) => {
  utility.brcode = "";
  utility.cfpnum = "";
  Object.keys(formData).forEach((key) => {
    formData[key] = "";
  });
  utility.taxpayer = "";
  data.cfpDetails = [];

  if (type == "close") {
    utility.isEditing = false;
    dialog.value.show = false;
  }
};

watch(
  () => formData.AcctCode,
  (newVal) => {
    const account = data["accounts"].main.find(
      (item) => item.acctcode === newVal
    );

    formData.AcctName = account ? account.acctname : "";

    if (formData.AcctName == "VOUCHERS PAYABLE") {
      let nvp_debit = data.cfpDetails.reduce(
        (a, b) => parseFloat(a) + parseFloat(b.Debit),
        0
      );
      let nvp_credit = data.cfpDetails.reduce(
        (a, b) => parseFloat(a) + parseFloat(b.Credit),
        0
      );

      formData.Credit = parseFloat(nvp_debit - nvp_credit);
    }
  }
);

watch(
  () => formData.gross,
  (newVal) => {
    if (formData.AcctCode == "100 500-01") {
      if (formData.atc_code == "") {
        return;
      }

      var lef = formData.atc_code.substring(0, 1);
      if (lef.toUpperCase() == "W") {
        danger("You may have selected the wrong tax code!");
        return;
      }
    }

    if (newVal > 0 && formData.atc_code != "") {
      //compute tax
      autoComputeTax(formData.atc_code);
    }
  }
);

const autoComputeTax = async (atc) => {
  if (formData.AcctCode == "200 500-03" || formData.AcctCode == "200 500-04") {
    var gross = parseFloat(formData.gross);
    var rate = 0;

    //fetch rate
    try {
      const res = await fetchData(
        { atc_code: atc, tin: formData.tin },
        "tax-compute"
      );

      const { data: fetchedData } = res;

      rate = fetchedData?.rate ? fetchedData.rate : 0;
    } catch (e) {
      danger("No tax rate found for the selected ATC.");
      rate = 0;
    }

    formData.Credit = "";
    formData.Credit = (gross * (parseFloat(rate) / 100)).toFixed(2);
  }
};

watch(
  () => utility["taxpayer"],
  (newVal) => {
    if (!newVal) {
      formData["taxpayer"] = "";
      formData["details"] = "";
      formData["tin"] = "";
      utility.taxpayer = "";
      formData["atc_code"] = "";
      data.atc_codes.main = [];
      return;
    }

    const taxpayers = newVal;
    data.atc_codes.main = taxpayers?.atc_code || [];
    formData["taxpayer"] = taxpayers ? taxpayers.RegName : "";
    formData["tin"] = taxpayers ? taxpayers.TIN : "";
  }
);

onMounted(() => {
  getDetails("branches");
});
</script>
<template>
  <!--Confirmation Dialog-->
  <q-dialog v-model="dialog.show" persistent full-width>
    <q-card>
      <q-card-section class="row items-center">
        <q-avatar icon="edit" color="primary" text-color="white" />
        <q-btn
          icon="close"
          flat
          round
          color="red"
          @click="confirmAction({}, 'close')"
          class="absolute-top-right q-ma-md"
        />
        <span class="q-ml-sm text-h6"
          >Editing of Certification for Payment Entries</span
        >
      </q-card-section>

      <q-card-section class="q-pt-none">
        <CardContainer title="Find CFP">
          <div class="row q-gutter-md justify-center">
            <q-select
              dense
              outlined
              clearable
              fill-input
              hide-selected
              class="col-xs-12 col-md-5"
              v-model="utility.brcode"
              use-input
              @filter="
                (val, update, abort) =>
                  filterFn(
                    val,
                    update,
                    abort,
                    'branches',
                    'branch_location',
                    'branch_code'
                  )
              "
              :options="data['branches'].main"
              option-label="branch_location"
              option-value="branch_code"
              emit-value
              map-options
              label="Select Branch"
              :null-value="null"
            />

            <q-input
              clearable
              dense
              outlined
              class="col-xs-12 col-md-4"
              label="Certification #"
              v-model="utility.cfpnum"
              @keyup.enter="confirmAction(null, 'fetch')"
            />

            <q-btn
              class="col-xs-12 col-md-2"
              icon="search"
              label="Find"
              color="primary"
              @click="confirmAction(null, 'fetch')"
            />
          </div>
        </CardContainer>
      </q-card-section>

      <q-card-section
        v-if="data.cfpDetails.length > 0 || utility.isEditing"
        class="q-pt-none"
      >
        <CardContainer>
          <p class="text-weight-bold">Add New Entry</p>
          <div class="row q-gutter-md justify-center">
            <q-select
              dense
              outlined
              clearable
              fill-input
              hide-selected
              class="col-xs-12 col-md-2"
              v-model="formData.AcctCode"
              use-input
              @filter="
                (val, update, abort) =>
                  filterFn(
                    val,
                    update,
                    abort,
                    'accounts',
                    'acctcode',
                    'acctname'
                  )
              "
              :options="data['accounts'].main"
              option-label="custom_value"
              option-value="acctcode"
              emit-value
              map-options
              label="Select Account"
              :display-value="formData.AcctName"
            />

            <FilterTaxPayer
              design="col-xs-12 col-md-2"
              :optionProps="optionTaxPayers"
              :single="false"
              :required="false"
              clearable
            />
            <q-select
              dense
              outlined
              clearable
              fill-input
              hide-selected
              use-input
              class="col-xs-12 col-md-1"
              v-model="formData.details"
              :options="[
                'CAPITAL GOODS',
                'GOODS OTHER THAN CAPITAL GOODS',
                'SERVICES',
              ]"
              label="Purchase Type"
            />

            <q-input
              dense
              outlined
              list="atc_codes"
              v-model="formData.atc_code"
              class="col-xs-12 col-md-1 text-h6"
              label="Tax"
            />

            <datalist id="atc_codes">
              <option
                v-for="item in data['atc_codes'].main"
                :key="item.value || item"
                :value="item.value || item"
              >
                {{ item.label || item }}
              </option>
            </datalist>

            <q-input
              dense
              outlined
              class="col-xs-12 col-md-1"
              type="number"
              step="any"
              label="Gross"
              v-model="formData.gross"
            />
            <q-input
              dense
              outlined
              class="col-xs-12 col-md-1"
              type="number"
              step="any"
              label="Debit"
              :disable="formData.Credit > 0"
              v-model="formData.Debit"
            />
            <q-input
              dense
              outlined
              class="col-xs-12 col-md-1"
              type="number"
              step="any"
              label="Credit"
              :disable="formData.Debit > 0"
              v-model="formData.Credit"
            />
            <!-- button -->
            <q-btn
              dense
              icon="add_circle"
              color="primary"
              class="col-xs-12 col-md-1"
              @click="confirmAction(formData, 'add')"
            >
              <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
                Add Account
              </q-tooltip>
            </q-btn>
          </div>

          <q-table
            title="Account Entries"
            :dense="$q.screen.lt.md"
            :rows="data.cfpDetails"
            flat
            :columns="cfp_columns"
            row-key="acctcode"
            :loading="utility.loading"
            :rows-per-page-options="[0]"
            :pagination="{ rowsPerPage: 0 }"
            no-data-label="No Records available."
            class="q-mt-md q-mb-xl"
            hide-bottom
          >
            <template v-slot:body-cell-action="props">
              <q-td :props="props" align="center">
                <q-btn
                  color="red"
                  icon="remove_circle"
                  dense
                  flat
                  @click="confirmAction({ ...props.row }, 'remove')"
                >
                  <q-tooltip
                    content-class="bg-grey-9 text-white"
                    :offset="[5, 5]"
                  >
                    Remove Account
                  </q-tooltip>
                </q-btn>
              </q-td>
            </template>

            <template v-slot:body-cell-details="props">
              <q-td :props="props">
                {{
                  props.row.AcctCode == "200 500-03" ||
                  props.row.AcctCode == "200 500-01"
                    ? props.row.details
                    : ""
                }}
              </q-td>
            </template>

            <template v-slot:body-cell-atc_code="props">
              <q-td :props="props">
                {{
                  props.row.AcctCode == "200 500-03" ||
                  props.row.AcctCode == "200 500-04"
                    ? props.row.atc_code
                    : ""
                }}
              </q-td>
            </template>

            <template v-slot:bottom-row>
              <q-tr>
                <q-td colspan="6" class="text-bold text-right">TOTAL: </q-td>

                <q-td width="100px" class="text-right text-bold">
                  {{
                    formatNumber(
                      data.cfpDetails.reduce(
                        (a, b) => parseFloat(a) + parseFloat(b.Debit),
                        0
                      )
                    )
                  }}</q-td
                >

                <q-td width="100px" class="text-right text-bold">
                  {{
                    formatNumber(
                      data.cfpDetails.reduce(
                        (a, b) => parseFloat(a) + parseFloat(b.Credit),
                        0
                      )
                    )
                  }}</q-td
                >

                <q-td width="100px" class="text-right"> </q-td>
              </q-tr>
            </template>
          </q-table>

          <div align="right">
            <q-btn
              icon="save"
              label="Save Changes"
              color="primary"
              @click="confirmAction({}, 'save')"
            />
          </div>
        </CardContainer>
      </q-card-section>
    </q-card>
  </q-dialog>

  <LoadingComponent :isSubmitting="utility.loading" />
</template>
