<script setup>
import { ref } from "vue";
import { useRoute } from "vue-router";

import JVForm from "./JVForm.vue";
import PageContainer from "src/components/PageContainer.vue";
import { useJVStore } from "src/stores/Payables/JV/jv-store";
import useAuthStore from "src/stores/auth-user/auth-store";
import { redirect } from "./constants/jv-route-names";
import CardContainer from "src/components/CardContainer.vue";
import SignatoriesJV from "./components/SignatoriesJV.vue";

const { jvnum } = useJVStore();
const { getSessionStorage } = useAuthStore();

const user = getSessionStorage();

const { jv_dashboard_page } = redirect();
const route = useRoute();
const jvStore = useJVStore();

const jvFormRef = ref(null);

// const handleSubmit = () => {
//   jvFormRef.value?.submitJV();
// };
</script>

<template>
  <PageContainer :redirectPage="jv_dashboard_page">
    <JVForm
      ref="jvFormRef"
      :brcode="route.query.brcode || ''"
      :jvnum="route.params.jvnum || route.query.jvnum || ''"
    />
    <CardContainer>
      <SignatoriesJV :formdata="formData" />
      <div align="right" class="q-py-md q-px-md q-pb-md">
        <q-btn label="Submit" color="primary" />
      </div>
    </CardContainer>
  </PageContainer>
</template>
