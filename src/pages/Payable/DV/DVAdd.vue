<script setup>
import PageTitle from "src/components/PageTitle.vue";
import PageWrapper from "src/components/PageWrapper.vue";
import { redirect } from "./constants/route-names";
import DVForm from "./DVForm.vue";
import moment from "moment";
import { reactive, ref } from "vue";
import LoadingComponent from "src/components/LoadingComponent.vue";
import { useNotify } from "src/hooks/useNotify";

const { dashboard_page } = redirect();
const { danger, success } = useNotify();
const loading = ref(false);

const details = reactive({});
</script>
<template>
  <PageWrapper>
    <div class="flex justify-between items-center">
      <div class="flex items-center">
        <q-btn
          dense
          flat
          round
          color="green"
          icon="arrow_back"
          class="q-pa-sm q-mr-sm"
          @click="dashboard_page()"
        />
        <PageTitle />
      </div>
    </div>

    <DVForm :details="details" />

    <LoadingComponent :isSubmitting="loading" />
  </PageWrapper>
</template>
