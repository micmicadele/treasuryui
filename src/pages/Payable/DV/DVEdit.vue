<script setup>
import PageTitle from "src/components/PageTitle.vue";
import PageWrapper from "src/components/PageWrapper.vue";
import { redirect } from "./constants/route-names";
import { reactive, ref } from "vue";
import { useRoute } from "vue-router";
import DVForm from "./DVForm.vue";

const route = useRoute();
const { dashboard_page } = redirect();
const { dvnumber, brcode } = route.options.history.state;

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
  </PageWrapper>
</template>
