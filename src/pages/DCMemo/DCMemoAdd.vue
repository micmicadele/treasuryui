<script setup>
import PageTitle from "src/components/PageTitle.vue";
import PageWrapper from "src/components/PageWrapper.vue";
import DCMemoForm from "./DCMemoForm.vue";
import useAuthStore from "src/stores/auth-user/auth-store";
import { SessionStorage, useQuasar } from "quasar";
import { redirect } from "./constants/route-names.js";
import { onMounted, ref, reactive } from "vue";
import { initval, required_fields } from "./constants/initialval";
import { getFirstMissingFieldWithLabel } from "src/hooks/requiredField";
import { useDCMemoStore } from "src/stores/dcmemo-store/dcmemo-store";
import { useNotify } from "src/hooks/useNotify";

const notify = useNotify();
const dcmemoStore = useDCMemoStore();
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
      "<span class='text-h5 text-bold'>Missing Entry</span>",
      `<span class="text-h6">${missing.label}</span>`,
      {
        persistent: true,
        html: true,
      }
    );
    return;
  }
};

const storeMemo = async () => {
  if (!data.sd && !data.credit && !data.debit) {
    notify.showDialog(
      "<span class='text-h5 text-bold'>Missing Entry</span>",
      `<span class="text-h6">Memo Type (Debit/Credit)?</span>`,
      {
        persistent: true,
        html: true,
      }
    );
    return;
  }

  if (data.empid >= 1 && data.sd == false) {
    notify.showDialog(
      "<span class='text-h5 text-bold'>Missing Entry</span>",
      `<span class="text-h6">SD?</span>`,
      {
        persistent: true,
        html: true,
      }
    );
    return;
  }

  data.memoType = data.credit == true ? "Credit" : "Debit";

  validateFields();

  const formData = {
    ...data,
    encoder: user_details.EmpId,
  };

  console.log(formData);

  SessionStorage.set("dcmemo-form", formData);

  const response = await dcmemoStore.submitForm("save-memo", formData);

  notify.showNotify("positive", `${response.message}`);
  SessionStorage.remove("dcmemo-form");

  link.dashboard_page();
};

const handleSave = () => {
  form_dialog.show = true;
  form_dialog.title = "Do you really wish to save this transaction?";
  form_dialog.icon = "save";
  form_dialog.action = storeMemo;
};

// get signs
const getPreviousSignatoriesName = async () => {
  const signs = await dcmemoStore.fetchDatas("previous-signatory");
  const { checkedby, approvedby, sign2, sign3 } = signs;

  data.checkedby = checkedby;
  data.approvedby = approvedby;
  data.sign2 = sign2;
  data.sign3 = sign3;
};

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

    data.FirstDueDate = formattedDate;
    data.preparedby = user_details.wname.toUpperCase();
    data.sign1 = user_details.EmpId;

    await getPreviousSignatoriesName();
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

    <DCMemoForm :data="data" :action="handleSave" :form_dialog="form_dialog" />
  </PageWrapper>
</template>
