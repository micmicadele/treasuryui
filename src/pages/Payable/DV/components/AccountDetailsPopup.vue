<script setup>
import CardContainer from "src/components/CardContainer.vue";
import { reactive, toRefs, watch } from "vue";
import { accountDetails_column, payee_columns } from "../constants/columns";
import { formatNumber } from "src/hooks/useDataManipulation";
import LoadingComponent from "src/components/LoadingComponent.vue";
import { useQuasar } from "quasar";
import { useNotify } from "src/hooks/useNotify";
import { useDVStore } from "src/stores/Payables/DV/dv-store";
import FilterTaxPayer from "src/components/Selector/FilterTaxPayer.vue";

const props = defineProps({
  dialog: Object,
  payees: Array,
  accounts: Array,
});

const { dialog, payees, accounts } = toRefs(props);
const { danger, success } = useNotify();
const { fetchData } = useDVStore();
const $q = useQuasar();

const utility = reactive({
  loading: false,
  taxpayer: "",
});

const options = reactive({
  accounts: { main: accounts.value, dump: accounts.value },
  atc_codes: { main: [], dump: [] },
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

const formData = reactive({
  brcode: "",
  dvnumber: "",
  acctcode: "",
  acctname: "",
  taxpayer: "",
  tin: "",
  gross: "",
  dp: "",
  debit: "",
  credit: "",
  details: "",
  atc_code: "",
  projectname: "",
  projectid: "",
});

const optionTaxPayers = reactive({
  label: "Taxpayer",
  filter_by: "name",
  optionLabel: "custom_value",
  optionValue: "custom_value",
  key: "taxpayer",
  model: utility,
});

watch(
  () => utility.taxpayer,
  (newVal) => {
    const taxpayers = newVal;

    options.atc_codes.main = taxpayers?.atc_code || [];
    formData["taxpayer"] = taxpayers ? taxpayers.RegName : "";
    formData["tin"] = taxpayers ? taxpayers.TIN : "";
  }
);

watch(
  () => formData.acctcode,
  (newVal) => {
    const selected = options.accounts.dump.find(
      (item) => item.acctcode === newVal
    );

    formData.acctname = selected ? selected.acctname : "";

    if (formData.acctname == "VOUCHERS PAYABLE") {
      let nvp_debit = dialog.value.data.accounts.reduce(
        (a, b) => parseFloat(a) + parseFloat(b.debit),
        0
      );
      let nvp_credit = dialog.value.data.accounts.reduce(
        (a, b) => parseFloat(a) + parseFloat(b.credit),
        0
      );

      formData.credit = parseFloat(nvp_debit - nvp_credit);
    }
  }
);

const manipulateEntry = async (params, action) => {
  //remove entry

  let accountCode = params?.acctcode;
  let atc_code = params?.atc;
  let tin = params?.tin;
  let details = params?.details;

  if (action === "remove") {
    let entries = dialog.value.data.accounts;

    dialog.value.data.accounts = dialog.value.data.accounts.filter(
      (item) =>
        !(
          item.acctcode === accountCode &&
          item.tin === tin &&
          item.atc_code === atc_code &&
          item.details === details
        )
    );
    return;
  }

  if (formData.gross <= 0) {
    formData.gross = 0;
  } else {
    formData.gross = parseFloat(formData.gross);
  }

  if (formData.debit <= 0) {
    formData.debit = 0;
  } else {
    formData.debit = parseFloat(formData.debit);
  }

  if (formData.credit <= 0) {
    formData.credit = 0;
  } else {
    formData.credit = parseFloat(formData.credit);
  }

  if (formData.acctname == "") {
    danger("Please provide the proper account code!");
    return;
  }

  if (formData.debit > 0 && formData.credit > 0) {
    danger("Do not enter values for both debit and credit in one record!");
    return;
  }

  if (formData.debit <= 0 && formData.credit <= 0) {
    danger("Please enter a value for either debit or credit!");
    return;
  }

  //add entry (check if exists first then add amounts)
  const exists = dialog.value.data.accounts.find(
    (item) =>
      item.acctcode == accountCode &&
      item.tin == tin &&
      item.atc_code == atc_code &&
      item.details == details
  );

  if (exists) {
    const index = dialog.value.data.accounts.indexOf(exists);

    if (index === -1) {
      return;
    }

    dialog.value.data.accounts[index].debit += formData.debit;
    dialog.value.data.accounts[index].credit += formData.credit;
    dialog.value.data.accounts[index].gross += formData.gross;
  } else {
    dialog.value.data.accounts.push({ ...formData, acctcode: accountCode });
  }

  clearForm();
  return;
};

watch(
  () => formData.gross,
  (newVal) => {
    let acct = options.accounts.dump.find(
      (item) => item.acctcode === formData.acctcode
    );

    if (!acct) {
      return;
    }

    if (acct.acctname.includes("INPUT")) {
      var lef = formData.atc_code.substring(0, 1);
      if (lef.toUpperCase() == "W") {
        danger("You may have selected the wrong tax code!");
        return;
      }
    }

    if (Number(formData.gross) > 0) {
      //compute tax
      autoComputeTax(formData.atc_code);
    }
  }
);

const autoComputeTax = async (atc) => {
  let acct = options.accounts.dump.find(
    (item) => item.acctcode === formData.acctcode
  );

  if (!acct) {
    return;
  }

  if (acct.acctname.includes("WITHHOLDING")) {
    var gross = parseFloat(formData.gross);
    var rate = 0;

    //fetch rate
    try {
      const res = await fetchData(
        { atc_code: atc, tin: formData.tin },
        "tax-compute"
      );

      const { rate: atcRate } = res?.data;
      rate = atcRate || 0;
    } catch (e) {
      danger("No tax rate found for the selected ATC.");
      rate = 0;
    }

    formData.debit = "";
    formData.credit = "";
    formData.credit = (gross * (parseFloat(rate) / 100)).toFixed(2);
    return;
  }

  if (acct.acctname.includes("INPUT")) {
    var gross = parseFloat(formData.gross);
    var percent = gross / 1.12;

    formData.credit = "";
    formData.debit = "";
    formData.debit = (gross - percent).toFixed(2);
    return;
  }
};

const confirmAction = (params, action) => {
  switch (action) {
    case "remove":
      manipulateEntry(params, "remove");
      break;
    case "add":
      manipulateEntry(params, "add");
      break;
    case "close":
      dialog.value.show = false;
      break;
    case "save":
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
        saveDetails();
      });
      break;
    default:
  }
};

// helper to safely convert to number
const toNumber = (val) => {
  const num = Number(val);
  return Number.isFinite(num) ? num : 0;
};

// optional: round to avoid floating point precision issues
const round = (num) => Number((num + Number.EPSILON).toFixed(2));

const saveDetails = async () => {
  if (dialog.value.data.accounts.length == 0) {
    danger("No account entries to save.");
    return;
  }

  const accounts = dialog?.value?.data?.accounts ?? [];

  const totalDebit = accounts.reduce((sum, acc) => {
    return sum + toNumber(acc?.debit);
  }, 0);

  const totalCredit = accounts.reduce((sum, acc) => {
    return sum + toNumber(acc?.credit);
  }, 0);

  if (round(totalDebit) !== round(totalCredit)) {
    danger("The total debit and credit must be equal.");
    return;
  }

  utility.loading = true;
  try {
    await dialog.value.action();
  } catch (e) {
    danger("An error occurred while saving the details.");
  }

  //
  utility.loading = false;
  dialog.value.show = false;
  return;
};

const clearForm = () => {
  Object.keys(formData).forEach((key) => {
    formData[key] = "";
  });
  utility.taxpayer = "";
};
</script>
<template>
  <!--Confirmation Dialog-->
  <q-dialog v-model="dialog.show" persistent full-width>
    <q-card>
      <q-card-section class="row items-center">
        <q-avatar icon="add" color="primary" text-color="white" />
        <q-btn
          icon="close"
          flat
          round
          color="red"
          @click="confirmAction({}, 'close')"
          class="absolute-top-right q-ma-md"
        />
        <span class="q-ml-sm text-h6">Account Entry (Detailed)</span>
      </q-card-section>

      <q-card-section class="q-pt-none">
        <CardContainer title="Entry Form">
          <div class="row q-gutter-md justify-center">
            <q-select
              outlined
              dense
              clearable
              fill-input
              hide-selected
              class="col-xs-12 col-md-2"
              v-model="formData.acctcode"
              use-input
              @filter="
                (val, update, abort) =>
                  filterFn(
                    val,
                    update,
                    abort,
                    'accounts',
                    'custom_value',
                    'acctcode'
                  )
              "
              :options="options.accounts['main']"
              option-label="custom_value"
              option-value="acctcode"
              emit-value
              map-options
              label="Account"
              :null-value="null"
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
                v-for="item in options.atc_codes.main"
                :key="item.value || item"
                :value="item.value || item"
              >
                {{ item.label || item }}
              </option>
            </datalist>
            <q-input
              dense
              type="number"
              step="any"
              outlined
              class="col-xs-12 col-md-1"
              label="Gross"
              v-model="formData.gross"
            />
            <q-input
              dense
              type="number"
              step="any"
              outlined
              class="col-xs-12 col-md-1"
              label="Debit"
              v-model="formData.debit"
            />
            <q-input
              dense
              type="number"
              step="any"
              outlined
              class="col-xs-12 col-md-1"
              label="Credit"
              v-model="formData.credit"
            />
            <q-btn
              class="col-xs-12 col-md-1"
              color="primary"
              label="Add"
              icon="add"
              :disable="formData.debit > 0 && formData.credit > 0"
              @click="
                confirmAction(
                  {
                    acctcode: formData.acctcode,
                    atc: formData.atc_code,
                    details: formData.details,
                    tin: formData.tin,
                  },
                  'add'
                )
              "
            />
          </div>
          <q-table
            :dense="$q.screen.lt.md"
            :rows="dialog.data.accounts"
            flat
            :columns="accountDetails_column"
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
                  @click="
                    confirmAction(
                      {
                        acctcode: props.row.acctcode,
                        atc: props.row.atc_code,
                        details: props.row.details,
                        tin: props.row.tin,
                      },
                      'remove'
                    )
                  "
                >
                  <q-tooltip
                    content-class="bg-grey-9 text-white"
                    :offset="[5, 5]"
                  >
                    Remove Entry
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
                      dialog.data.accounts?.reduce(
                        (a, b) => parseFloat(a) + parseFloat(b.debit),
                        0
                      )
                    )
                  }}</q-td
                >
                <q-td width="100px" class="text-right text-bold">
                  {{
                    formatNumber(
                      dialog.data.accounts?.reduce(
                        (a, b) => parseFloat(a) + parseFloat(b.credit),
                        0
                      )
                    )
                  }}</q-td
                >
                <q-td width="100px" class="text-bold text-right"></q-td>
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
