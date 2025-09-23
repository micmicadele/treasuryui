<script setup>
import PageTitle from "src/components/PageTitle.vue";
import PageWrapper from "src/components/PageWrapper.vue";
import PCVForm from "./PCVForm.vue";
import useAuthStore from "src/stores/auth-user/auth-store";
import { SessionStorage, useQuasar } from "quasar";
import { redirect } from "./constants/route-names.js";
import { onMounted, ref, reactive } from "vue";
import { initval, required_fields } from "./constants/intialval";
import { getFirstMissingFieldWithLabel } from "src/hooks/requiredField";
import { usePCVStore } from "src/stores/Payables/pcv-store";
import { useNotify } from "src/hooks/useNotify";
import LoadingComponent from "src/components/LoadingComponent.vue";

const loading = ref(false);
const notify = useNotify();
const pcvStore = usePCVStore();
const { get_params } = redirect();
const { getSessionStorage } = useAuthStore();

const user_details = getSessionStorage();
const $q = useQuasar();
const link = redirect();
const data = reactive({ ...initval });

const validateFields = () => {
  const missing = getFirstMissingFieldWithLabel(data, required_fields);

  if (missing) {
    notify.showDialog(
      "<span class='text-h5 text-bold'>Missing Field</span>",
      `<span class="text-h6">The field "${missing.label}" is required.</span>`,
      {
        persistent: true,
        html: true,
      }
    );
    return true;
  }

  const totalDebit = data.pcvbody.reduce(
    (sum, item) => sum + (parseFloat(item.debit) || 0),
    0
  );
  const totalCredit = data.pcvbody.reduce(
    (sum, item) => sum + (parseFloat(item.credit) || 0),
    0
  );

  if (totalDebit != totalCredit) {
    notify.showDialog(
      "<span class='text-h5 text-bold'>Entries Error</span>",
      `<span class="text-h6">The total Debit and Credit amounts must be equal. Please review your entries.</span>`,
      {
        persistent: true,
        html: true,
      }
    );
    return true;
  }

  return false;
};

const storePCV = async () => {
  data.brcode = get_params().brcode;

  let isValid = validateFields();

  if (isValid) {
    return;
  }

  loading.value = true;

  const formData = {
    ...data,
    EmpID: user_details.EmpId,
  };

  SessionStorage.set("pcv-form", formData);

  try {
    const response = await pcvStore.storePCV(formData);
    notify.showNotify("positive", `${response.data.message}`);

    const formPrint = {
      BrCode: data.brcode?.trim?.(),
      pcvNumber: data.pcvnum,
    };

    await pcvStore.printing("print-pcv", formPrint);
  } catch (e) {
    console.log(e);
    notify.showNotify(
      "negative",
      `${e?.response?.data?.message || "An error occurred"}`
    );
  }

  SessionStorage.remove("pcv-form");
  resetForm();

  loading.value = false;
  return;
};

const handleSave = () => {
  form_dialog.show = true;
  form_dialog.title = "Save new PCV";
  form_dialog.icon = "save";
  form_dialog.action = storePCV;
};

const form_dialog = reactive({
  show: false,
  title: "Save new PCV",
  icon: "save",
});

const pad = (n) => {
  return n.toString().padStart(2, "0");
};

function entriesValidation() {
  if (temp_val.acctname.length <= 0) {
    notify.showNotify("warning", "Please provide a proper account code!");
    return;
  }
  if (temp_val.debit <= 0 && temp_val.credit <= 0) {
    notify.showNotify("warning", "Debit or Credit?");
    return;
  }
  if (temp_val.debit > 0 && temp_val.credit > 0) {
    notify.showNotify("warning", "Debit or Credit?");
    return;
  }
  if (temp_val.acctcode == WTPC || temp_val.acctcode == WTPE) {
    if (temp_val.paidtin.length <= 0) {
      notify.showNotify("warning", "Unknown tax payer!");
      return;
    }
  }

  if (temp_val.acctcode == ITAX) {
    if (temp_val.paidtin.length <= 0) {
      notify.showNotify("warning", "Unknown tax payer!");
      return;
    }
    if (data.ptype.length <= 0) {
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
}

// get signs
const getPreviousSignatoriesName = async () => {
  const signs = await pcvStore.getPreviousSignatory(get_params().brcode);
  const {
    checkedby,
    auditedby,
    approvedby,
    checkedpos,
    auditedpos,
    approvedpos,
  } = signs;

  data.checkedby = checkedby;
  data.auditedby = auditedby;
  data.approvedby = approvedby;
  data.checked_pos = checkedpos;
  data.audited_pos = auditedpos;
  data.approved_pos = approvedpos;
};

const resetForm = async () => {
  Object.keys(data).forEach((key) => {
    data[key] = initval[key];
  });

  const date = new Date();
  const formattedDate = `${date.getFullYear()}/${pad(
    date.getMonth() + 1
  )}/${pad(date.getDate())}`;

  SessionStorage.set("brcode", get_params().brcode);
  data.pcvdate = formattedDate;
  data.pcvnum = await pcvStore.getPCVNumber(get_params().brcode);
  data.preparedby = user_details.wname.toUpperCase();
  data.prepared_pos = user_details.Positn;
  data.pcvbody = [];

  await getPreviousSignatoriesName();
};

onMounted(async () => {
  const session_form = SessionStorage.getItem("pcv-form");
  if (session_form) {
    Object.assign(data, session_form);
  } else {
    await resetForm();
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

    <PCVForm
      :data="data"
      :action="handleSave"
      :form_dialog="form_dialog"
      :pageLoading="loading"
    />
  </PageWrapper>

  <LoadingComponent :isSubmitting="loading" />
</template>
