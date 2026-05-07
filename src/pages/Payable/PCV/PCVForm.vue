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

const optionAcctCode = reactive({
  label: "Account Code",
  options: acctcodes,
  optionClone: temp_acctcodes,
  optionLabel: "custom_value",
  optionValue: "custom_value",
  key: "acctcode",
  model: temp_val,
});

const optionSuppliers = reactive({
  label: "Supplier / Other",
  filter_by: "name",
  optionLabel: "custom_value",
  optionValue: "custom_value",
  key: "paidto",
  model: temp_val,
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
  optionLabel: "complete_name",
  optionValue: "custom_value",
  key: "preparedby",
  model: data,
});

const optionChk = reactive({
  label: "Checked By",
  options: emps,
  optionClone: dump_emps,
  optionLabel: "complete_name",
  optionValue: "custom_value",
  key: "checkedby",
  model: data,
});

const optionAud = reactive({
  label: "Audited By",
  options: emps,
  optionClone: dump_emps,
  optionLabel: "complete_name",
  optionValue: "custom_value",
  key: "auditedby",
  model: data,
});

const optionApp = reactive({
  label: "Approved By",
  options: emps,
  optionClone: dump_emps,
  optionLabel: "complete_name",
  optionValue: "custom_value",
  key: "approvedby",
  model: data,
});

const handleAcctCodeOnChange = (e) => {
  const account_details = e.custom_value.split("|");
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

  if (
    data.value.pcvbody.some(
      (item) =>
        item.acct_code == temp_val.acctcode &&
        item.paid_to == temp_val.paidto &&
        temp_val.taxdesc == item.taxdesc
    )
  ) {
    notify.showNotify("warning", "Account already exist!");
    return;
  }

  console.log(temp_val.acctcode);
  if (temp_val.acctcode == "100 100") {
    console.log(temp_val.debit + temp_val.credit);
    data.value.pcvamount = temp_val.debit + temp_val.credit;
  }

  data.value.pcvbody.push({
    acct_code: temp_val.acctcode,
    acct_name: temp_val.acctname,
    paid_to: temp_val.paidto ?? "",
    paid_tin: temp_val.paidtin ?? "",
    purchase_type: temp_val.purchase_type.value ?? "",
    taxdesc: temp_val.taxdesc,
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

const handleAutoTax = async (val) => {
  let ITAX = "100 500-01";
  let WTPC = "200 500-03";
  let WTPE = "200 500-04";

  var gross = parseFloat(val);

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

  if (temp_val.acctcode.trim() == WTPC || temp_val.acctcode.trim() == WTPE) {
    if (!isNaN(val)) {
      const res = await pcvStore.getRate(temp_val.taxdesc, temp_val.paidtin);

      if (!res) {
        focus_gross_field.value = true;
      } else {
        const rate = res.data;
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

  if (temp_val.acctcode.trim() == ITAX.trim()) {
    if (!isNaN(gross)) {
      let tax = gross / 1.12;
      temp_val.debit = (gross - tax).toFixed(2);
    }
  }
};

const handleDeleteEntry = (acct_code, paid_to) => {
  const index = data.value.pcvbody.findIndex(
    (item) => item.acct_code == acct_code && item.paid_to == paid_to
  );

  console.log(index, acct_code, paid_to);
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
    temp_val.paidtin = padded;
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
  branches.value = await libStore.getBranches();

  const branch_details = branches.value.find((item) => item.BrCode == brcode);
  company.value = branch_details.Company ?? "";
  data.value.branch = branch_details.BrLoc ?? "";
  data.value.brcode = brcode ?? "";

  if (company.value != "EGMPC") {
    temp_acctcodes.value = await pcvStore.getOtherCOA(branch_details.BrCode);
    acctcodes.value = temp_acctcodes.value;
  } else if (company.value == "EGMPC") {
    temp_acctcodes.value = await pcvStore.getHOCOA();
    acctcodes.value = temp_acctcodes.value;
  }
};

onMounted(async () => {
  dump_emps.value = await libStore.getEmployees();
  dump_emps.value.push({ complete_name: ".", custom_value: ".||" });
  emps.value = dump_emps.value.sort((a, b) =>
    a.complete_name === "." ? -1 : b.complete_name === "." ? 1 : 0
  );

  await getAccountCodes();
});
</script>
<template>
  <CardContainer>
    <div class="row">
      <div class="col-sm-12 col-md-12 q-ml-md flex items-center">
        <p class="text-bold q-mr-md q-pt-md">Basic Information</p>
        <q-checkbox
          class="text-h6 text-bold q-ml-md"
          label="VATABLE"
          v-model="data.vatable"
          :true-value="1"
          :false-value="0"
          color="primary"
          input-class="text-h5"
          @update:model-value="
            (val) => {
              data.vatable = val ? 1 : 0;
            }
          "
        />
      </div>
    </div>
    <div class="row">
      <q-input
        outlined
        class="col-xs-12 col-md-3 q-px-sm q-py-sm"
        label="PCV Number"
        v-model="data.pcvnum"
        id="pcvnum"
        readonly
      />
      <q-input
        outlined
        class="col-xs-12 col-md-3 q-px-sm q-py-sm"
        label="CFP Number"
        v-model="data.cfpnum"
      />
      <q-input
        outlined
        class="col-xs-12 col-md-3 q-px-sm q-py-sm"
        label="Branch"
        v-model="data.branch"
        id="brcode"
        readonly
      />

      <q-input
        outlined
        class="col-xs-12 col-md-3 q-px-sm q-py-sm"
        v-model="data.pcvdate"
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
              <q-date v-model="data.pcvdate">
                <div class="row items-center justify-end">
                  <q-btn v-close-popup label="Close" color="primary" flat />
                </div>
              </q-date>
            </q-popup-proxy>
          </q-icon>
        </template>
      </q-input>
    </div>

    <div class="row">
      <p class="col-12 q-ml-md q-pt-md text-bold">Pay To</p>

      <q-input
        outlined
        class="col-xs-12 col-md-6 q-pa-sm"
        label="Name"
        v-model="data.payto"
        @blur="handlePayToOnBlur"
      />

      <q-input
        outlined
        class="col-xs-12 col-md-4 q-pa-sm"
        label="Tin"
        v-model="data.paytin"
      />

      <q-btn
        dense
        push
        class="col-xs-12 col-md-2 q-my-sm"
        color="accent"
        icon="list_alt"
        label="Tax List"
        @click="handleTaxList"
      />

      <q-input
        outlined
        class="col-xs-12 col-md-6 q-px-sm q-pt-lg"
        type="textarea"
        label="Particulars"
        v-model="data.particular"
        :rows="
          data.pcvnum != null
            ? (data.particular || '').length > 50
              ? 4
              : 1
            : 1
        "
      />

      <q-input
        outlined
        class="col-xs-12 col-md-6 q-px-sm q-pt-lg"
        label="Amount"
        type="number"
        v-model="data.pcvamount"
        placeholder="0"
      />
    </div>
  </CardContainer>

  <CardContainer>
    <p class="col-sm-12 col-md-4 q-ml-md text-bold">Account Details</p>
    <div class="row justify-center q-gutter-md">
      <!-- ACCOUNTS HERE -->
      <SelectFilter
        design="col-xs-12 col-md-2"
        :optionProps="optionAcctCode"
        :action="handleAcctCodeOnChange"
        @blur="handleAcctCodeBlur"
        :single="false"
        :required="false"
        :loading="temp_acctcodes == 0"
        clearable
      />
      <q-input
        outlined
        class="col-xs-12 col-md-1"
        label="Account Name"
        v-model="temp_val.acctname"
        readonly
      />
      <FilterTaxPayer
        design="col-xs-12 col-md-1 "
        :optionProps="optionSuppliers"
        @blur="handlePaidToOnBlur"
        @action="handlePaidToOnBlur"
        icon="inventory_2"
        :single="false"
        :required="false"
        clearable
      />
      <SelectFilter
        design="col-xs-12 col-md-1 "
        :optionProps="optionPurchaseType"
        icon="inventory_2"
        :single="false"
        :required="false"
        :loading="ptype == 0"
        clearable
      />

      <q-input
        outlined
        list="atc_codes"
        v-model="temp_val.taxdesc"
        class="col-xs-12 col-md-1 text-h6"
        label="Tax"
      />

      <datalist id="atc_codes">
        <option
          v-for="item in atc_codes"
          :key="item.atc_code || item"
          :value="item.atc_code || item"
        >
          {{ item.atc_code || item }}
        </option>
      </datalist>

      <q-input
        outlined
        class="col-xs-12 col-md-1"
        label="Gross"
        placeholder="0"
        v-model="temp_val.gross"
        :autofocus="focus_gross_field"
        @blur="handleAutoTax(temp_val.gross)"
      />
      <q-input
        outlined
        class="col-xs-12 col-md-1"
        label="Debit"
        placeholder="0"
        v-model="temp_val.debit"
        id="debit"
        :readonly="!!temp_val.credit"
      />
      <q-input
        outlined
        class="col-xs-12 col-md-1"
        label="Credit"
        placeholder="0"
        :readonly="!!temp_val.debit"
        v-model="temp_val.credit"
        id="credit"
      />
      <q-btn
        dense
        push
        class="col-xs-12 col-md-1"
        color="accent"
        icon="add"
        @click="handleAddEntry"
      >
        <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
          Add Item
        </q-tooltip>
      </q-btn>
    </div>

    <q-table
      :dense="$q.screen.lt.md"
      :rows="data.pcvbody"
      :columns="acct_columns"
      row-key="acctcode"
      :loading="loading"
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
            @click="handleDeleteEntry(props.row.acct_code, props.row.paid_to)"
          >
            <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
              Remove Account
            </q-tooltip>
          </q-btn>
        </q-td>
      </template>

      <template v-slot:bottom-row>
        <q-tr>
          <q-td colspan="6" class="text-bold text-right">TOTAL: </q-td>

          <q-td width="100px" class="text-right text-bold">
            {{ parseFloat(totals.debit).toFixed(2) }}
          </q-td>

          <q-td width="100px" class="text-right text-bold">
            {{ parseFloat(totals.credit).toFixed(2) }}
          </q-td>

          <q-td width="100px" class="text-right"> </q-td>
        </q-tr>
      </template>
    </q-table>

    <p class="col-sm-12 col-md-12 q-ml-md q-pt-md text-bold">Signatories</p>
    <div class="row">
      <SignatoryFilter
        design="col-xs-12 col-md-3 q-px-sm q-py-md"
        :optionProps="optionPrep"
        icon="person_pin"
        :required="false"
        :hint="data.prepared_pos"
      />

      <SignatoryFilter
        design="col-xs-12 col-md-3 q-px-sm q-py-md"
        :optionProps="optionChk"
        icon="person_pin"
        :required="false"
        clearable
        :hint="data.checked_pos"
      />

      <SignatoryFilter
        design="col-xs-12 col-md-3 q-px-sm q-py-md"
        :optionProps="optionAud"
        icon="person_pin"
        :required="false"
        clearable
        :hint="data.audited_pos"
      />

      <SignatoryFilter
        design="col-xs-12 col-md-3 q-px-sm q-py-md"
        :optionProps="optionApp"
        icon="person_pin"
        :required="false"
        clearable
        :hint="data.approved_pos"
      />
    </div>

    <div align="right" class="col-xs-12 col-md-12 q-px-sm q-pt-xl">
      <q-btn color="accent" icon="save" label="save" @click="action">
        <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
          Save Petty Cash Voucher
        </q-tooltip>
      </q-btn>
    </div>
  </CardContainer>

  <TaxPayersDialog :dialog="dialog" :data="data" />
  <DialogForm :dialogData="form_dialog" />
</template>
