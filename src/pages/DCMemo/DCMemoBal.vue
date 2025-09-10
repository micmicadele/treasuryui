<script setup>
import { onMounted, ref, reactive, toRefs, watch, computed } from "vue";

import SelectFilter from "./components/SelectFilter.vue";
import InputForm from "src/components/QForms/InputForm.vue";
import DialogForm from "src/components/QForms/DialogForm.vue";
import CardContainer from "src/components/CardContainer.vue";
import DatePicker from "src/components/QForms/DatePicker.vue";
import TaxPayersDialog from "./components/TaxPayersDialog.vue";
import FilterTaxPayer from "./components/FilterTaxPayer.vue";
import { ptype } from "./constants/options";
import { acct_columns, pcv_columns } from "./constants/columns";
import { useLibraryStore } from "src/stores/library-store/library-store";
import { tempval } from "./constants/intialval";
import { redirect } from "./constants/route-names";
import { usePCVStore } from "src/stores/Payables/pcv-store";
import { useNotify } from "src/hooks/useNotify";
import { formatData } from "src/hooks/DataFormatter";
import SignatoryFilter from "./components/SignatoryFilter.vue";

const temp_acctcodes = ref([]);
const disable_atccodes = ref(true);
const { ParseCurrency } = formatData();
const notify = useNotify();
const company = ref("");
const temp_val = reactive({ ...tempval });
const { get_params } = redirect();
const brcode = get_params().brcode;
const libStore = useLibraryStore();
const pcvStore = usePCVStore();
const emps = ref([]);
const rows = ref([]);
const acctcodes = ref([]);
const ho_accounts = ref([]);
const loading = ref(false);
const taxpayers = ref([]);
const branches = ref([]);
const dump_emps = ref([]);
const focus_gross_field = ref(false);
const atc_codes = ref([]);

const props = defineProps({
  data: Object,
  action: Function,
  form_dialog: Object,
  pageLoading: Boolean,
});
const { data, action, form_dialog, pageLoading } = toRefs(props);

const dialog = reactive({
  show: false,
});

const optionEmployees = reactive({
  label: "Employees",
  options: emps,
  optionClone: dump_emps,
  optionLabel: "wname",
  optionValue: "custom_value",
  key: "acctcode",
  model: data,
});

const optionParticulars = reactive({
  label: "Particulars",
  filter_by: "name",
  optionLabel: "custom_value",
  optionValue: "custom_value",
  key: "particular",
  model: data,
});

const optionPurchaseType = reactive({
  label: "Purchase Type",
  options: ptype,
  optionClone: ptype,
  optionLabel: "label",
  optionValue: "value",
  key: "purchase_type",
  model: temp_val,
});

const optionATC = reactive({
  label: "Tax",
  options: atc_codes,
  optionClone: atc_codes,
  optionLabel: "atc_code",
  optionValue: "atc_code",
  key: "taxdesc",
  model: temp_val,
});

// signatories
const optionPrep = reactive({
  label: "Prepared By",
  options: emps,
  optionClone: dump_emps,
  optionLabel: "wname",
  optionValue: "custom_value",
  key: "preparedby",
  model: data,
});

const optionChk = reactive({
  label: "Checked By",
  options: emps,
  optionClone: dump_emps,
  optionLabel: "wname",
  optionValue: "custom_value",
  key: "checkedby",
  model: data,
});

const optionAud = reactive({
  label: "Audited By",
  options: emps,
  optionClone: dump_emps,
  optionLabel: "wname",
  optionValue: "custom_value",
  key: "auditedby",
  model: data,
});

const optionApp = reactive({
  label: "Approved By",
  options: emps,
  optionClone: dump_emps,
  optionLabel: "wname",
  optionValue: "custom_value",
  key: "approvedby",
  model: data,
});

const handleAcctCodeOnChange = (e) => {
  const account_details = e.AccountName.split("|");
  temp_val.acctname = account_details[1];
  temp_val.acctcode = account_details[0];

  temp_val.paidto = "";
  temp_val.taxdesc = "";
  temp_val.purchase_type = "";
  temp_val.gross = "";
  temp_val.debit = "";
  temp_val.credit = "";
};

const handleAddEntry = () => {
  // Default for EGMPC
  let ITAX = "100 500-01";
  let WTPC = "200 500-03";
  let WTPE = "200 500-04";

  if (
    company.value == "CREMATORY" ||
    company.value == "KIA" ||
    company.value == "VENTURES"
  ) {
    ITAX = "100 500-04";
    WTPC = "200 400-03";
    WTPE = "200 400-04";
  } else if (company.value == "KIA") {
    WTPC = "200 400-03";
    WTPE = "200 400-04";
  }

  if (!temp_val.acctname) {
    notify.showNotify("warning", "Please provide a proper account code!");
    return;
  }
  if (!temp_val.debit && !temp_val.credit) {
    notify.showNotify("warning", "Debit or Credit?");
    return;
  }
  if (temp_val.debit > 0 && temp_val.credit > 0) {
    notify.showNotify("warning", "Debit or Credit?");
    return;
  }
  if (temp_val.acctcode == WTPC || temp_val.acctcode == WTPE) {
    if (!temp_val.taxdesc) {
      notify.showNotify("warning", "Unknown tax payer!");
      return;
    }
  }

  if (temp_val.acctcode == ITAX) {
    if (!temp_val.taxdesc) {
      notify.showNotify("warning", "Unknown tax payer!");
      return;
    }
    if (!temp_val.purchase_type) {
      notify.showNotify("warning", "Please provide type of purchase!");
      return;
    }
  }

  if (
    (temp_val.acctcode == ITAX ||
      temp_val.acctcode == WTPC ||
      temp_val.acctcode == WTPE) &&
    temp_val.gross <= 0
  ) {
    notify.showNotify("warning", "Please provide gross amount!");
    focus_gross_field.value = true;
    return;
  }

  data.value.pcvbody.push({
    acct_code: temp_val.acctcode,
    acct_name: temp_val.acctname,
    paid_to: temp_val.paidto ?? "",
    paid_tin: temp_val.paidtin ?? "",
    purchase_type:
      temp_val.acctcode == WTPC || temp_val.acctcode == WTPE
        ? temp_val.purchase_type.value
        : "",
    taxdesc:
      temp_val.acctcode == WTPC || temp_val.acctcode == WTPE
        ? temp_val.taxdesc.atc_code
        : "",
    gross: temp_val.gross,
    debit: temp_val.debit,
    credit: temp_val.credit,
  });

  temp_val.acctcode = "";
  temp_val.taxdesc = "";
  temp_val.acctname = "";
  temp_val.paidto = "";
  temp_val.gross = "";
  temp_val.debit = "";
  temp_val.credit = "";
  temp_val.purchase_type = "";
  atc_codes.value = [];
};

const handleAutoTax = async (gross) => {
  let ITAX = "100 500-01";
  let WTPC = "200 500-03";
  let WTPE = "200 500-04";

  if (
    company.value == "CREMATORY" ||
    company.value == "KIA" ||
    company.value == "VENTURES"
  ) {
    ITAX = "100 500-04";
    WTPC = "200 400-03";
    WTPE = "200 400-04";
  } else if (company.value == "KIA") {
    WTPC = "200 400-03";
    WTPE = "200 400-04";
  }

  if (temp_val.acctcode == WTPC || temp_val.acctcode == WTPE) {
    if (!isNaN(gross)) {
      var gross = parseFloat(gross);

      const rate = await pcvStore.getRate(
        temp_val.taxdesc.atc_code,
        temp_val.paidtin
      );

      if (!rate) {
        focus_gross_field.value = true;
        notify.showNotify("warning", `Rate is not defined.`);
      } else {
        temp_val.credit = 0;
        temp_val.credit = ((gross * parseFloat(rate)) / 100).toFixed(2);

        if (temp_val.credit === "NaN") {
          temp_val.credit = 0;
        } else {
          temp_val.credit = 0;
          temp_val.credit = ((gross * parseFloat(rate)) / 100).toFixed(2);
        }
      }
    }
  }

  if (temp_val.acctcode == ITAX) {
    if (!isNaN(gross)) {
      temp_val.debit = (gross - gross / 1.12).toFixed(2);
    }
  }
};

const handleDeleteEntry = (acctcode) => {
  const index = data.value.pcvbody.findIndex(
    (item) => item.acctcode === acctcode
  );
  if (index > -1) {
    data.value.pcvbody.splice(index, 1);
  }
};

function getVouchersPayable() {
  const totalDebit = data.value.pcvbody.reduce(
    (sum, item) => sum + (parseFloat(item.debit) || 0),
    0
  );
  const totalCredit = data.value.pcvbody.reduce(
    (sum, item) => sum + (parseFloat(item.credit) || 0),
    0
  );

  temp_val.credit = parseFloat(totalDebit - totalCredit).toFixed(2);
}

const handlePayToOnBlur = (e) => {
  if (!temp_val.payto) {
    return;
  }
  const { custom_value } = temp_val.payto;

  data.value.paidtin = "";
  let paid_details = custom_value.split("|");

  if (paid_details[1].length > 0) {
    data.value.payto = paid_details[0];
    data.value.paidtin = paid_details[1];
  }
};

const handleAcctCodeBlur = () => {
  // Default for EGMPC
  temp_val.vpcode = "200 100";
  temp_val.ITAX = "100 500-01";
  temp_val.WTPC = "200 500-03";
  temp_val.WTPE = "200 500-04";

  if (
    company.value == "KIA" ||
    company.value == "VENTURES" ||
    company.value == "CREMATORY"
  ) {
    temp_val.vpcode = "200 200";
    temp_val.ITAX = "100 500-04";
    temp_val.WTPC = "200 400-03";
    temp_val.WTPE = "200 400-04";
  }

  if (temp_val.acctcode == temp_val.vpcode) {
    getVouchersPayable();
  }
};

const handlePaidToOnBlur = async () => {
  if (!temp_val.paidto) {
    return;
  }
  temp_val.taxdesc = "";

  const paid_details = temp_val.paidto.custom_value.split("|");

  if (paid_details.length > 0) {
    temp_val.paidto = paid_details[0];
    temp_val.paidtin = paid_details[1];
    const padded = paid_details[1].toString().padStart(13, "0");
    atc_codes.value = await pcvStore.getATC(padded);
    disable_atccodes.value = false;
  }
};

const handleTaxCodeOnBlur = () => {
  if (
    data.value.acctcode == temp_val.WTPC ||
    data.value.acctcode == temp_val.WTPE
  ) {
    if (data.value.paidto == "") {
      notify.showNotify("warning", "Please select a Supplier!");
      data.value.taxcode = "";
    }
  }
};

const totals = computed(() => ({
  debit: data.value.pcvbody.reduce(
    (sum, row) => sum + Number(row.debit || 0),
    0
  ),

  credit: data.value.pcvbody.reduce(
    (sum, row) => sum + Number(row.credit || 0),
    0
  ),

  gross: data.value.pcvbody.reduce(
    (sum, row) => sum + Number(row.gross || 0),
    0
  ),
}));

const handleTaxList = () => {
  dialog.show = true;
  dialog.title = "SELECT TAX PAYER";
  dialog.action = null;
};

// get account codes, per branch
const getAccountCodes = async () => {
  ho_accounts.value = await libStore.getCOA();
  branches.value = await libStore.getBranches();

  const branch_details = branches.value.find((item) => item.BrCode == brcode);
  company.value = branch_details.Company;

  if (company.value != "EGMPC") {
    temp_acctcodes.value = await pcvStore.getOtherCOA(branch_details.BrCode);
    acctcodes.value = temp_acctcodes.value;
  } else if (company.value == "EGMPC") {
    temp_acctcodes.value = ho_accounts.value.filter((item) => item.status == 1);
    acctcodes.value = temp_acctcodes.value;
  }
};

onMounted(async () => {
  dump_emps.value = await libStore.getEmployees();
  emps.value = dump_emps.value;

  await getAccountCodes();
});
</script>
<template>
  <CardContainer title="Debit / Credit Memo Balances">
    <div class="row">
      <SelectFilter
        design="col-xs-12 col-md-3 q-px-sm q-pt-md q-py-md"
        :optionProps="optionEmployees"
        :action="handleEmployeeOnChange"
        :single="false"
        :required="false"
        :loading="optionEmployees == 0"
        clearable
      />
      <SelectFilter
        design="col-xs-12 col-md-3 q-px-sm q-pt-md q-py-md"
        :optionProps="optionParticulars"
        :action="handleParticularsOnChange"
        :single="false"
        :required="false"
        :loading="optionParticulars == 0"
        clearable
      />

      <q-input
        outlined
        class="col-xs-12 col-md-6 q-px-sm q-py-sm"
        label="Loan Amount"
        v-model="data.loan"
      />
      <q-input
        outlined
        class="col-xs-12 col-md-6 q-px-sm q-py-sm"
        label="Monthly Due"
        v-model="data.monthly_due"
        id="brcode"
        readonly
      />
      <q-input
        outlined
        class="col-xs-12 col-md-6 q-px-sm q-py-sm"
        label="Total Payment"
        v-model="data.amountpaid"
        id="brcode"
        readonly
      />
      <q-input
        outlined
        class="col-xs-12 col-md-6 q-px-sm q-py-sm"
        label="Balance"
        v-model="data.amountbal"
        id="brcode"
        readonly
      />
      <q-input
        outlined
        class="col-xs-12 col-md-6 q-px-sm q-py-sm"
        label="Last Balance Maid"
        v-model="data.pdate"
        id="brcode"
        readonly
      />
    </div>

    <div class="row">
      <p class="col-sm-12 col-md-12 q-ml-md q-pt-md text-bold">Pay To</p>

      <q-input
        outlined
        class="col-xs-12 col-md-6 q-pa-sm"
        label="OR Number"
        v-model="data.ornum"
        @blur="handlePayToOnBlur"
        readonly
      />

      <q-input
        outlined
        class="col-xs-12 col-md-6 q-px-sm q-py-sm"
        v-model="data.ordate"
        mask="date"
        label="Date"
        readonly
      >
        <template v-slot:prepend>
          <q-icon name="date_range" class="cursor-pointer">
            <q-popup-proxy
              cover
              transition-show="scale"
              transition-hide="scale"
            >
              <q-date v-model="data.ordate">
                <div class="row items-center justify-end">
                  <q-btn v-close-popup label="Close" color="primary" flat />
                </div>
              </q-date>
            </q-popup-proxy>
          </q-icon>
        </template>
      </q-input>

      <q-input
        outlined
        class="col-xs-12 col-md-6 q-pa-sm"
        label="Amount"
        v-model="data.oramount"
        @blur="handlePayToOnBlur"
        readonly
      />

      <q-input
        outlined
        class="col-xs-12 col-md-6 q-pa-sm"
        label="Remarks"
        v-model="data.orrem"
        @blur="handlePayToOnBlur"
        readonly
      />

      <div class="col-xs-12 col-md-2 q-pa-sm" align="center">
        <q-btn
          align="right"
          class="q-pa-md"
          color="accent"
          icon="save"
          label="Save"
          @click="handleSave"
        />
      </div>
    </div>
  </CardContainer>

  <TaxPayersDialog :dialog="dialog" :data="data" />
  <DialogForm :dialogData="form_dialog" />
</template>
