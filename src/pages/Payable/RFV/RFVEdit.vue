<script setup>
import PageTitle from "src/components/PageTitle.vue";
import PageWrapper from "src/components/PageWrapper.vue";
import { ref, reactive, toRefs } from "vue";
import RFVForm from "./RFVForm.vue";
import LoadingComponent from "src/components/LoadingComponent.vue";
import moment from "moment";
import { redirect } from "./constants/route-name";
import { useRoute } from "vue-router";
const loading = ref(false);

const { dashboard_page } = redirect();
const route = useRoute();
const row = route;
const fetchDetails = () => {
  rfvNumber = row.query.rfvnum;
  rfvDate = row.query.rfvdate;
};

const props = defineProps({
  details: {
    type: Object,
    required: true,
  },
  action: {
    type: Function,
    required: true,
  },
});
const { details } = toRefs(props);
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
    <!-- <RFVForm :details="details" /> -->
  </PageWrapper>
</template>
