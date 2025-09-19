<script setup>
import PageTitle from "src/components/PageTitle.vue";
import PageWrapper from "src/components/PageWrapper.vue";
import useAuthStore from "src/stores/auth-user/auth-store";
import DialogForm from "src/components/QForms/DialogForm.vue";
import CardContainer from "src/components/CardContainer.vue";
import SelectFilter from "./components/SelectFilter.vue";
import { SessionStorage, useQuasar } from "quasar";
import { redirect } from "./constants/route-names.js";
import { onMounted, ref, reactive } from "vue";
import { balance_init, balance_required_fields } from "./constants/initialval";
import { getFirstMissingFieldWithLabel } from "src/hooks/requiredField";
import { useDCMemoStore } from "src/stores/dcmemo-store/dcmemo-store";
import { useNotify } from "src/hooks/useNotify";
import { particular_type } from "./constants/options";
import { useLibrariesStore } from "src/stores/Utils/libraries/libraries-store";

const { fetchLibrary } = useLibrariesStore();
const emps = ref([]);
const dump_emps = ref([]);
const notify = useNotify();
const dcmemoStore = useDCMemoStore();
const { getSessionStorage } = useAuthStore();
const user_details = getSessionStorage();
const $q = useQuasar();
const link = redirect();
const data = reactive({ ...balance_init });
const emp_advances = ref([]);
const advances_hist = ref([]);

const validateFields = () => {
  const missing = getFirstMissingFieldWithLabel(data, balance_required_fields);

  if (missing) {
    notify.showDialog(
      "<span class='text-h5 text-bold'>Missing Field</span>",
      `<span class="text-h6">"${missing.label}"</span>`,
      {
        persistent: true,
        html: true,
      }
    );
    return;
  }
};

const storeMemo = async () => {
  validateFields();

  const formData = {
    ...data,
    encoder: user_details.EmpId,
  };

  console.log(formData);

  SessionStorage.set("dcmemo-balance", formData);

  const response = await dcmemoStore.submitForm("balance", formData);

  notify.showNotify("positive", `${response.message}`);
  SessionStorage.remove("dcmemo-balance");

  link.dashboard_page();
};

const handleSave = () => {
  form_dialog.show = true;
  form_dialog.title = "Do you really wish to save this transaction?";
  form_dialog.icon = "save";
  form_dialog.action = storeMemo;
};

const nameOptions = reactive({
  label: "Name",
  options: emps,
  optionClone: dump_emps,
  optionLabel: "wname",
  optionValue: "custom_value",
  key: "empname",
  model: data,
});

const advancesOptions = reactive({
  label: "Advances Type",
  options: emp_advances,
  optionClone: emp_advances,
  optionLabel: "label",
  optionValue: "AdvNumber",
  key: "particular",
  model: data,
});

const form_dialog = reactive({
  show: false,
  title: "Do you really wish to save this transaction?",
  icon: "save",
});

const pad = (n) => {
  return n.toString().padStart(2, "0");
};

onMounted(async () => {
  const session_form = SessionStorage.getItem("dc-memo-form");
  Object.assign(data, session_form || {});
  if (!session_form) {
    const d = new Date();
    data.ordate = `${d.getFullYear()}/${pad(d.getMonth() + 1)}/${pad(
      d.getDate()
    )}`;
  }

  const ee = await fetchLibrary({}, "employees");

  dump_emps.value = ee.data;
  emps.value = [dump_emps.value];
});

const handleNameOnChange = async () => {
  const empid = data.empname.split("|")[1];

  emp_advances.value = await dcmemoStore.fetchDatas("employee-advances", {
    empid: empid,
  });

  advances_hist.value = await dcmemoStore.fetchDatas("advances-amount", {
    empid: empid,
  });
  console.log([emp_advances.value, advances_hist.value]);
};

const handleAdvancesOnChange = async () => {
  const details = advances_hist.value.find(
    (item) => item.AdvNumber == data.particular
  );
  console.log([details, advances_hist.value, data.particular]);
  const empid = data.empname.split("|")[1];

  Object.assign(data, {
    empid: empid,
    monthly_due: details?.advdue || 0,
    loan: details?.advamount || 0,
    amountpaid: details?.amountpaid || 0,
    amountbal: parseFloat(details?.advamount - details?.amountpaid) || 0,
    descript: details?.advdesc || null,
  });
};
</script>
<template>
  <PageWrapper>
    <div class="flex">
      <q-btn
        dense
        flat
        round
        color="primary"
        icon="arrow_back"
        class="q-pa-sm q-mr-sm self-center"
        @click="link.dashboard_page"
      />
      <PageTitle />
    </div>

    <CardContainer title="Basic Information">
      <div class="row">
        <SelectFilter
          design="col-xs-12 col-md-6 q-px-sm q-pt-md q-py-md"
          :optionProps="nameOptions"
          :action="handleNameOnChange"
          :single="true"
          :required="false"
          clearable
        />
        <SelectFilter
          design="col-xs-12 col-md-6 q-px-sm q-pt-md q-py-md"
          :optionProps="advancesOptions"
          :action="handleAdvancesOnChange"
          :single="true"
          :required="false"
          clearable
        />
        <q-input
          outlined
          class="col-xs-12 col-md-2 q-px-sm q-py-md"
          label="Loan Amount"
          readonly
          v-model="data.loan"
        />
        <q-input
          outlined
          readonly
          class="col-xs-12 col-md-2 q-px-sm q-py-md"
          label="Monthly Due"
          v-model="data.monthly_due"
        />
        <q-input
          outlined
          class="col-xs-12 col-md-2 q-px-sm q-py-md"
          readonly
          label="Total Payment"
          v-model="data.amountpaid"
        />
        <q-input
          outlined
          class="col-xs-12 col-md-2 q-px-sm q-py-md"
          readonly
          label="Balance"
          v-model="data.amountbal"
        />
        <q-input
          outlined
          class="col-xs-12 col-md-4 q-px-sm q-py-md"
          v-model="data.pdate"
          mask="date"
          label="Last Payment Date"
          readonly
        >
          <template v-slot:prepend>
            <q-icon name="date_range" class="cursor-pointer">
              <q-popup-proxy
                cover
                transition-show="scale"
                transition-hide="scale"
              >
                <q-date v-model="data.pdate">
                  <div class="row items-center justify-end">
                    <q-btn v-close-popup label="Close" color="primary" flat />
                  </div>
                </q-date>
              </q-popup-proxy>
            </q-icon>
          </template>
        </q-input>
      </div>
    </CardContainer>

    <CardContainer title="Details">
      <div class="row">
        <q-input
          outlined
          class="col-xs-12 col-md-4 q-px-sm q-py-md"
          label="OR Number"
          v-model="data.ornumber"
        />

        <q-input
          outlined
          class="col-xs-12 col-md-4 q-px-sm q-py-md"
          v-model="data.ordate"
          mask="date"
          label="OR Date"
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
          class="col-xs-12 col-md-4 q-px-sm q-py-md"
          label="Amount"
          v-model="data.oramount"
        />

        <q-input
          outlined
          class="col-xs-12 col-md-12 q-px-sm q-py-md"
          type="textarea"
          label="Remarks"
          v-model="data.remarks"
          rows="3"
        />
      </div>

      <div align="right" class="col-xs-12 col-md-12 q-px-sm q-pt-xl">
        <q-btn color="accent" icon="save" label="save" @click="handleSave">
          <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
            Save Memo
          </q-tooltip>
        </q-btn>
      </div>
    </CardContainer>

    <DialogForm :dialogData="form_dialog" />
  </PageWrapper>
</template>
