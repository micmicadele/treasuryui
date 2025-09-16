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
import { balance_columns } from "./constants/columns";

const loading = ref(false);
const emps = ref([]);
const dump_emps = ref([]);
const notify = useNotify();
const dcmemoStore = useDCMemoStore();
const { getSessionStorage } = useAuthStore();
const user_details = getSessionStorage();
const $q = useQuasar();
const link = redirect();
const data = reactive({ ...balance_init });

const validateFields = () => {
  const missing = getFirstMissingFieldWithLabel(data, balance_required_fields);

  if (missing) {
    $q.dialog({
      title: "Missing Field",
      message: `The field "${missing.label}" is required.`,
    });
    return;
  }
};

const storeMemo = async () => {
  validateFields();

  const formData = {
    ...data,
    encoder: user_details.EmpId,
  };

  SessionStorage.set("dcmemo-balance", formData);

  try {
    const response = await dcmemoStore.submitForm(formData, "save-balance");

    notify.showNotify("positive", `${response.data.message}`);
    SessionStorage.remove("dcmemo-balance");

    link.dashboard_page();
  } catch (error) {
    const message =
      error?.response?.data?.message ||
      "An error occurred while saving the form.";
    notify.showNotify("negative", message);
  }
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
  key: "name",
  model: data,
});

const advancesOptions = reactive({
  label: "Advances Type",
  options: particular_type,
  optionClone: particular_type,
  optionLabel: "label",
  optionValue: "value",
  key: "adv_type",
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

  if (session_form) {
    Object.assign(data, session_form);
  } else {
    const date = new Date();
    const formattedDate = `${date.getFullYear()}/${pad(
      date.getMonth() + 1
    )}/${pad(date.getDate())}`;

    data.TransDate = formattedDate;
  }
});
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
          :action="handleNameOnChange"
          :single="true"
          :required="false"
          clearable
        />
      </div>

      <q-table
        :dense="$q.screen.lt.md"
        :rows="data.body"
        :columns="balance_columns"
        row-key="no"
        :loading="loading"
        :rows-per-page-options="[0]"
        :pagination="{ rowsPerPage: 0 }"
        no-data-label="No Records available."
        class="q-mt-md q-mb-lg"
        hide-bottom
      >
      </q-table>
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
          v-model="data.amount"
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
