<script setup>
import PageContainer from "src/components/PageContainer.vue";
import { useInitialData } from "./composables/useInitilData";
import { redirect } from "./constants/route-names";

const { formdata } = useInitialData();
const { dashboard_page } = redirect();
</script>

<template>
  <PageContainer :redirect-page="dashboard_page">
    <!--  -->
  </PageContainer>
</template>
