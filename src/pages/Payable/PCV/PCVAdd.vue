<script setup>
import PageTitle from "src/components/PageTitle.vue";
import PageWrapper from "src/components/PageWrapper.vue";
import PCVForm from "./PCVForm.vue";
import useAuthStore from "src/stores/auth-user/auth-store";
import { useQuasar } from "quasar";
import { useBankProfilingStore } from "src/stores/bank-store/bank-store";
import { redirect } from "./constants/route-names.js";
import { onMounted, ref, reactive } from "vue";
import { initval, required_fields } from "./constants/intialval";
import { getFirstMissingField } from "src/hooks/requiredField";
import { usePCVStore } from "src/stores/Payables/pcv-store";

const pcvStore = usePCVStore();
const { get_params } = redirect();
const { getSessionStorage } = useAuthStore();
const user_details = getSessionStorage();
const $q = useQuasar();
const bankStore = useBankProfilingStore();
const link = redirect();
const data = reactive({ ...initval });

onMounted(async () => {
  const date = new Date();
  const formattedDate = `${date.getFullYear()}/${pad(
    date.getMonth() + 1
  )}/${pad(date.getDate())}`;

  data.pcvdate = formattedDate;
  data.brcode = get_params().brcode;
  data.pcvnum = await pcvStore.getPCVNumber(get_params().brcode);
  data.preparedby = user_details.wname;
  data.preparedpos = user_details.Positn;
});

const validateFields = () => {
  const missingField = getFirstMissingField(required_fields);

  if (missingField) {
    $q.dialog({
      title: "Missing Field",
      message: `The field "${missingField}" is required.`,
    });
    return;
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
    $q.dialog({
      title: "Entries Error",
      message:
        "The total Debit and Credit amounts must be equal. Please review your entries.",
    });
  }
};

const storeBank = async () => {
  validateFields();

  const formData = {
    ...data,
  };

  try {
    const response = await bankStore.storeBank(formData);

    $q.notify({
      type: "positive",
      message: `${response.data.message}`,
    });

    link.dashboard_page();
  } catch (error) {
    $q.notify({
      type: "negative",
      message: `${error.response.data.message}`,
    });
  }
};

const pad = (n) => {
  return n.toString().padStart(2, "0");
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
      <PCVForm :data="data" :action="storeBank" label="Save" />
    </div>
  </PageWrapper>
</template>
