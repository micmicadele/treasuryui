<script setup>
import { onMounted, ref, reactive, toRefs, watch, computed } from "vue";

import DialogForm from "src/components/QForms/DialogForm.vue";
import SignatoryFilter from "./components/SelectFilter.vue";
import SelectFilter from "./components/SelectFilter.vue";
import CardContainer from "src/components/CardContainer.vue";
import { particular_type } from "./constants/options";
import { body_columns } from "./constants/columns";
import { tempval } from "./constants/initialval";
import { redirect } from "./constants/route-names";
import { useDCMemoStore } from "src/stores/dcmemo-store/dcmemo-store";
import { formatData } from "src/hooks/DataFormatter";
import { useNotify } from "src/hooks/useNotify";
import useAuthStore from "src/stores/auth-user/auth-store";
import { useLibrariesStore } from "src/stores/Utils/libraries/libraries-store";

const { fetchLibrary } = useLibrariesStore();
const { ParseCurrency } = formatData();
const notify = useNotify();
const temp_val = reactive({ ...tempval });
const { get_params } = redirect();
const dcmemoStore = useDCMemoStore();
const employees = ref([]);
const rows = ref([]);
const companies = ref([]);
const loading = ref(false);
const branches = ref([]);
const dump_emps = ref([]);
const dump_companies = ref([]);
const { getSessionStorage } = useAuthStore();
const user_details = getSessionStorage();
const particular = ref(null);
const monthly_due = ref(null);
const amount = ref(null);

const props = defineProps({
  data: Object,
  action: Function,
  form_dialog: Object,
});
const { data, action, form_dialog } = toRefs(props);

const refTypeOptions = reactive({
  label: "Reference Type",
  options: [{ label: "DISBURSEMENT VOUCHER" }, { label: "JOURNAL VOUCHER" }],
  optionClone: [
    { label: "DISBURSEMENT VOUCHER" },
    { label: "JOURNAL VOUCHER" },
  ],
  optionLabel: "label",
  optionValue: "label",
  key: "ref_type",
  model: data,
});

const particularOptions = reactive({
  label: " ",
  options: particular_type.value,
  optionClone: [...particular_type],
  optionLabel: "label",
  optionValue: "label",
  key: "particular",
  model: temp_val,
});

const nameOptions = reactive({
  label: "Name",
  options: employees,
  optionClone: dump_emps,
  optionLabel: "wname",
  optionValue: "custom_value",
  key: "name",
  model: data,
});

const companyOptions = reactive({
  label: "Paying Company",
  options: companies,
  optionClone: companies,
  optionLabel: "BrLoc",
  optionValue: "brcode",
  key: "company",
  model: data,
});

// signatories
const optionPrep = reactive({
  label: "Prepared By",
  options: employees,
  optionClone: dump_emps,
  optionLabel: "wname",
  optionValue: "custom_value",
  key: "preparedby",
  model: data,
});

const optionChk = reactive({
  label: "Checked By",
  options: employees,
  optionClone: dump_emps,
  optionLabel: "wname",
  optionValue: "custom_value",
  key: "checkedby",
  model: data,
});

const optionApp = reactive({
  label: "Approved By",
  options: employees,
  optionClone: dump_emps,
  optionLabel: "wname",
  optionValue: "custom_value",
  key: "approvedby",
  model: data,
});

const handleNameOnChange = (e) => {
  const emp_details = e.custom_value.split("|");
  data.value.wname = emp_details[0];
  data.value.empid = emp_details[1];
};

const handleAddEntry = () => {
  if (!temp_val.particular) {
    notify.showNotify("warning", "Please provide a proper particular!");
    particular.value.focus();
    return;
  }
  if (temp_val.monthly_due <= 0) {
    notify.showNotify("warning", "Monthly Due?");
    monthly_due.value.focus();
    return;
  }
  if (temp_val.amount <= 0) {
    notify.showNotify("warning", "Amount?");
    amount.value.focus();
    return;
  }

  data.value.body.push({
    no: data.value.body.length + 1,
    particulars: temp_val.particular,
    monthly_due: temp_val.monthly_due ?? 0,
    amount: temp_val.amount ?? 0,
  });

  temp_val.particular = "ADVANCES - AFFIALIATED COMPANIES";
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

const fetchDatas = async () => {
  const params = {
    ...user_details,
  };

  // Companies
  const branches = await fetchLibrary(params, "branches");
  dump_companies.value = branches.data.map((branch) => ({
    BrLoc: branch.branch_location,
    brcode: branch.branch_code,
  }));
  companies.value = dump_companies.value;

  // Employees
  const emps = await fetchLibrary(params, "employees");

  dump_emps.value = emps.data.map((emp) => ({
    wname: emp.wname,
    custom_value: emp.custom_value,
  }));
  employees.value = dump_emps.value;
};

onMounted(async () => {
  await fetchDatas();
});
</script>
<template>
  <CardContainer title="Basic Information">
    <div class="row">
      <q-input
        outlined
        class="col-xs-12 col-md-4 q-px-sm q-py-sm"
        label="Memo Number"
        v-model="data.dmcmno"
        readonly
      />
      <q-input
        outlined
        class="col-xs-12 col-md-4 q-px-sm q-py-sm"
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
              <q-date v-model="data.TransDate">
                <div class="row items-center justify-end">
                  <q-btn v-close-popup label="Close" color="primary" flat />
                </div>
              </q-date>
            </q-popup-proxy>
          </q-icon>
        </template>
      </q-input>

      <div class="col-xs-12 col-md-4 flex flex-row items-center">
        <q-checkbox
          v-model="data.sd"
          label="Salary Deduction"
          class="q-mr-md text-h6"
          @update:model-value="
            (val) => {
              if (val && data.credit) {
                data.credit = false;
              }
            }
          "
        />
        <q-checkbox
          v-model="data.debit"
          label="Debit"
          class="q-mr-md text-h6"
          @update:model-value="
            (val) => {
              if (val) {
                data.credit = false;
              }
            }
          "
        />
        <q-checkbox
          v-model="data.credit"
          label="Credit"
          class="text-h6"
          @update:model-value="
            (val) => {
              if (val) {
                data.debit = false;
                data.sd = false;
              }
            }
          "
        />
      </div>
      <SelectFilter
        design="col-xs-9 col-md-8 q-px-sm q-pt-md q-py-md"
        :optionProps="nameOptions"
        :action="handleNameOnChange"
        :single="true"
        :required="false"
        clearable
      />
      <q-input
        outlined
        class="col-xs-3 col-md-4 q-px-sm q-py-sm q-pt-md"
        v-model="data.empid"
        readonly
      >
        <template v-slot:prepend>
          <p class="q-pt-md text-h6">ID</p>
        </template>
      </q-input>
      <SelectFilter
        design="col-xs-9 col-md-8 q-px-sm q-pt-md q-py-md"
        :optionProps="companyOptions"
        :single="true"
        :required="false"
        clearable
      />
      <q-input
        outlined
        class="col-xs-3 col-md-4 q-px-sm q-py-sm q-pt-md"
        label="Code"
        v-model="data.PayCoBrCode"
        readonly
      />
      <SelectFilter
        design="col-xs-9 col-md-8 q-px-sm q-pt-md q-py-md"
        :optionProps="refTypeOptions"
        :single="true"
        :required="false"
        clearable
      />
      <q-input
        outlined
        class="col-xs-3 col-md-4 q-px-sm q-pt-md q-py-sm"
        label="No #"
        v-model="data.refno"
      />
    </div>
  </CardContainer>

  <CardContainer title="Details">
    <div class="row">
      <SelectFilter
        ref="particular"
        design="col-xs-12 col-md-6 q-px-sm q-pt-md q-py-md"
        :optionProps="particularOptions"
        :single="true"
        :required="false"
        clearable
      />
      <q-input
        ref="monthly_due"
        outlined
        class="col-xs-12 col-md-2 q-pa-sm q-pt-md q-py-md"
        label="Monthly Due"
        type="number"
        v-model="temp_val.monthly_due"
      />
      <q-input
        ref="amount"
        outlined
        class="col-xs-12 col-md-2 q-pa-sm q-pt-md q-py-md"
        type="number"
        label="Amount"
        v-model="temp_val.amount"
      />
      <div class="col-xs-12 col-md-2 q-pa-sm q-pt-md" align="left">
        <q-btn
          align="right"
          class="q-pa-md"
          color="accent"
          icon="add"
          @click="handleAddEntry"
        >
          <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
            Add Item
          </q-tooltip>
        </q-btn>
      </div>
    </div>

    <q-table
      :dense="$q.screen.lt.md"
      :rows="data.body"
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
        v-model="data.remarks"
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
        :readonly="data.dmcm_no ? true : false"
      />

      <SignatoryFilter
        :fontSize="'text-body1'"
        design="col-xs-12 col-md-4 q-px-sm q-py-md"
        :optionProps="optionApp"
        icon="person_pin"
        :required="false"
        clearable
        :readonly="data.dmcm_no ? true : false"
      />
    </div>

    <div align="right" class="col-xs-12 col-md-12 q-px-sm q-pt-xl">
      <q-btn color="accent" icon="save" label="save" @click="action">
        <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
          Save Memo
        </q-tooltip>
      </q-btn>
    </div>
  </CardContainer>

  <DialogForm :dialogData="form_dialog" />
</template>
