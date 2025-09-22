<script setup>
import PageTitle from "src/components/PageTitle.vue";
import PageWrapper from "src/components/PageWrapper.vue";
import useAuthStore from "src/stores/auth-user/auth-store";
import DCMemoForm from "./DCMemoForm.vue";
import { useQuasar, SessionStorage } from "quasar";
import { redirect } from "./constants/route-names";
import { onMounted, ref, reactive } from "vue";
import { initval } from "./constants/initialval";
import { useDCMemoStore } from "src/stores/dcmemo-store/dcmemo-store";
import { getFirstMissingFieldWithLabel } from "src/hooks/requiredField";

const authStore = useAuthStore();
const details = reactive({ ...initval });
const loading = ref(false);
const $q = useQuasar();
const memoStore = useDCMemoStore();
const link = redirect();
const { get_params } = redirect();
const id = get_params().id;
const brcode = get_params().brcode;
const auth_user = authStore.getSessionStorage();

const form_dialog = reactive({
  show: false,
  title: "Update Debit / Credit Memo",
  icon: "account_balance",
});

const handleUpdate = () => {
  form_dialog.show = true;
  form_dialog.title = "Update Debit / Credit Memo";
  form_dialog.icon = "update";
  form_dialog.action = updateMemo;
};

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

const updateMemo = async () => {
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

  details.memoType = details.credit == true ? "CREDIT" : "DEBIT";

  validateFields();
  const formData = {
    ...details,
    hoacctbrcode: auth_user.brcode == "001" ? true : false,
    encoder: auth_user.EmpId,
  };
  console.log(formData);

  SessionStorage.set("dcmemo-form", formData);
  const response = await memoStore.submitForm("update", formData, id);

  notify.showNotify("positive", `${response.message}`);
  SessionStorage.remove("dcmemo-form");

  link.dashboard_page();
};

const getDetails = async () => {
  loading.value = true;

  try {
    const response = await memoStore.dashboard_action(id, "edit");
    Object.assign(details, response);
    details.payto = response.payee;

    // signatories
    const { sign1, sign2, sign3, body } = response;

    details.preparedby = sign1;
    details.checkedby = sign2;
    details.approvedby = sign3;

    details.body = body.map((item, index) => ({
      no: index + 1,
      ...item,
    }));

    console.log(details);
  } catch (error) {
    $q.notify({
      type: "negative",
      message: `${error.response.data.message}`,
    });
  }

  loading.value = false;
};

onMounted(async () => {
  await getDetails();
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

    <DCMemoForm
      :data="details"
      :action="handleUpdate"
      :form_dialog="form_dialog"
    />
  </PageWrapper>
</template>
