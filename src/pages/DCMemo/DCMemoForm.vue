<script setup>
import { onMounted, ref, reactive, toRefs, watch, computed } from "vue";

import DialogForm from "src/components/QForms/DialogForm.vue";
import SignatoryFilter from "./components/SelectFilter.vue";
import SelectFilter from "./components/SelectFilter.vue";
import CardContainer from "src/components/CardContainer.vue";
import { particular_type, ref_type } from "./constants/options";
import { body_columns } from "./constants/columns";
import { useLibraryStore } from "src/stores/library-store/library-store";
import { tempval } from "./constants/initialval";
import { redirect } from "./constants/route-names";
import { useDCMemoStore } from "src/stores/dcmemo-store/dcmemo-store";
import { formatData } from "src/hooks/DataFormatter";
import { useNotify } from "src/hooks/useNotify";

const temp_acctcodes = ref([]);
const disable_atccodes = ref(true);
const { ParseCurrency } = formatData();
const notify = useNotify();
const company = ref("");
const temp_val = reactive({ ...tempval });
const { get_params } = redirect();
const brcode = get_params().brcode;
const libStore = useLibraryStore();
const dcmemoStore = useDCMemoStore();
const emps = ref([]);
const rows = ref([]);
const acctcodes = ref([]);
const ho_accounts = ref([]);
const loading = ref(false);
const branches = ref([]);
const dump_emps = ref([]);
const focus_gross_field = ref(false);
const atc_codes = ref([]);

const props = defineProps({
  data: Object,
  action: Function,
  form_dialog: Object,
});
const { data, action, form_dialog } = toRefs(props);

const dialog = reactive({
  show: false,
});

const refTypeOptions = reactive({
  label: "Reference Type",
  options: particular_type,
  optionClone: particular_type,
  optionLabel: "label",
  optionValue: "label",
  key: "particular",
  model: temp_val,
});

const particularOptions = reactive({
  label: " ",
  options: ref_type,
  optionClone: ref_type,
  optionLabel: "label",
  optionValue: "label",
  key: "particular",
  model: temp_val,
});

const nameOptions = reactive({
  label: "Name",
  options: atc_codes,
  optionClone: atc_codes,
  optionLabel: "custome_value",
  optionValue: "custome_value",
  key: "name",
  model: data,
});

const companyOptions = reactive({
  label: "Paying Company",
  options: atc_codes,
  optionClone: atc_codes,
  optionLabel: "custome_value",
  optionValue: "custome_value",
  key: "name",
  model: data,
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

  if (!temp_val.particular) {
    notify.showNotify("warning", "Please provide a proper account code!");
    focus_on.particular = true;
    return;
  }
  if (temp_val.monthly_due <= 0) {
    notify.showNotify("warning", "Monthly Due?");
    focus_on.monthly_due = true;
    return;
  }
  if (temp_val.amount <= 0) {
    notify.showNotify("warning", "Amount?");
    focus_on.amount = true;
    return;
  }

  data.value.body.push({
    no: body_columns.length + 1,
    particular: temp_val.particular,
    monthly_due: temp_val.monthly_due ?? 0,
    amount: temp_val.amount ?? 0,
  });

  temp_val.particular = "";
  temp_val.monthly_due = "";
  temp_val.amount = "";
};

const handleDeleteEntry = (no) => {
  const index = data.value.body.findIndex((item) => item.no === no);
  if (index > -1) {
    data.value.body.splice(index, 1);
  }
};

const totals = computed(() => ({
  monthly_due: data.value.body.reduce(
    (sum, row) => sum + Number(row.monthly_due || 0),
    0
  ),

  amount: data.value.body.reduce(
    (sum, row) => sum + Number(row.amount || 0),
    0
  ),
}));

onMounted(async () => {
  dump_emps.value = await libStore.getEmployees();
  emps.value = dump_emps.value;
});
</script>
<template>
  <CardContainer title="Basic Information">
    <div class="row">
      <q-input
        outlined
        class="col-xs-12 col-md-3 q-px-sm q-py-sm"
        label="Memo Number"
        v-model="data.dmcm_no"
        readonly
      />
      <q-input
        outlined
        class="col-xs-12 col-md-3 q-px-sm q-py-sm"
        v-model="data.TransDate"
        mask="date"
        label="First Due Date"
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

      <q-checkbox
        v-model="temp_val.salary_deduction"
        label="Salary Deduction"
        class="col-xs-12 col-md-2 q-px-sm q-py-sm text-h6 flex flex-center"
      />
      <q-checkbox
        v-model="temp_val.debit"
        label="Debit"
        class="col-xs-12 col-md-1 q-px-sm q-py-sm text-h6 flex flex-center"
      />
      <q-checkbox
        v-model="temp_val.credit"
        label="Credit"
        class="col-xs-12 col-md-1 q-px-sm q-py-sm text-h6 flex flex-center"
      />
      <SelectFilter
        design="col-xs-12 col-md-8 q-px-sm q-pt-md q-py-md"
        :optionProps="nameOptions"
        :action="handleAcctCodeOnChange"
        :single="false"
        :required="false"
        clearable
      />
      <q-input
        outlined
        class="col-xs-12 col-md-4 q-px-sm q-py-sm q-pt-md"
        label=" "
        v-model="data.empid"
        readonly
      />
      <SelectFilter
        design="col-xs-12 col-md-8 q-px-sm q-pt-md q-py-md"
        :optionProps="companyOptions"
        :action="handleAcctCodeOnChange"
        :single="false"
        :required="false"
        clearable
      />
      <q-input
        outlined
        class="col-xs-12 col-md-4 q-px-sm q-py-sm q-pt-md"
        label="Code"
        v-model="data.PayCoBrCode"
        readonly
      />
      <SelectFilter
        design="col-xs-12 col-md-8 q-px-sm q-pt-md q-py-md"
        :optionProps="refTypeOptions"
        :action="handleAcctCodeOnChange"
        :single="false"
        :required="false"
        clearable
      />
      <q-input
        outlined
        class="col-xs-12 col-md-4 q-px-sm q-pt-md q-py-sm"
        label="No #"
        v-model="data.refno"
        readonly
      />
    </div>
  </CardContainer>

  <CardContainer title="Details">
    <div class="row">
      <SelectFilter
        design="col-xs-12 col-md-6 q-px-sm q-pt-md q-py-md"
        :optionProps="particularOptions"
        :action="handleAcctCodeOnChange"
        :single="false"
        :required="false"
        clearable
      />

      <q-input
        outlined
        class="col-xs-12 col-md-2 q-pa-sm q-pt-md q-py-md"
        label="Monthly Due"
        v-model="temp_val.monthly_due"
      />
      <q-input
        outlined
        class="col-xs-12 col-md-2 q-pa-sm q-pt-md q-py-md"
        label="Amount"
        v-model="temp_val.amount"
      />

      <div class="col-xs-12 col-md-2 q-pa-sm q-pt-md" align="center">
        <q-btn
          align="right"
          class="q-pa-md"
          color="accent"
          icon="add"
          @click="handleAddEntry"
        />
      </div>
    </div>

    <q-table
      :dense="$q.screen.lt.md"
      :rows="data.pcvbody"
      :columns="body_columns"
      row-key="acctcode"
      :loading="loading"
      :rows-per-page-options="[0]"
      :pagination="{ rowsPerPage: 0 }"
      no-data-label="No Records available."
      class="q-mt-md q-mb-lg"
      hide-bottom
    >
      <template v-slot:body-cell-action="props">
        <q-td :props="props" align="center">
          <q-btn
            color="red"
            icon="remove_circle"
            dense
            flat
            @click="handleDeleteEntry(props.row.acctcode)"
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
            {{ ParseCurrency(totals.monthly_due) }}
          </q-td>

          <q-td width="100px" class="text-right text-bold">
            {{ ParseCurrency(totals.amount) }}
          </q-td>

          <q-td width="100px" class="text-right"> </q-td>
        </q-tr>
      </template>
    </q-table>

    <div class="row">
      <q-input
        outlined
        class="col-xs-12 col-md-12 q-px-sm q-pt-xs"
        type="textarea"
        label="Remarks"
        v-model="data.particular"
        rows="3"
      />
    </div>

    <!-- SIGNATORIES -->
    <p class="col-sm-12 col-md-12 q-ml-md q-pt-md text-bold">Signatories</p>
    <div class="row">
      <SignatoryFilter
        :fontSize="'text-body1'"
        design="col-xs-12 col-md-4 q-px-sm q-py-md"
        :optionProps="optionPrep"
        icon="person_pin"
        :required="false"
        readonly
      />

      <SignatoryFilter
        :fontSize="'text-body1'"
        design="col-xs-12 col-md-4 q-px-sm q-py-md"
        :optionProps="optionChk"
        icon="person_pin"
        :required="false"
        clearable
      />

      <SignatoryFilter
        :fontSize="'text-body1'"
        design="col-xs-12 col-md-4 q-px-sm q-py-md"
        :optionProps="optionApp"
        icon="person_pin"
        :required="false"
        clearable
      />
    </div>

    <div align="right" class="col-xs-12 col-md-12 q-px-sm q-pt-xl">
      <q-btn color="accent" icon="save" label="save" @click="action" />
    </div>
  </CardContainer>

  <DialogForm :dialogData="form_dialog" />
</template>
