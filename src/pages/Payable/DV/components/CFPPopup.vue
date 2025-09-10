<script setup>
import CardContainer from "src/components/CardContainer.vue";
import { useDVStore } from "src/stores/Payables/DV/dv-store";
import { useLibrariesStore } from "src/stores/Utils/libraries/libraries-store";
import { onMounted, reactive, toRefs } from "vue";

const props = defineProps({
  dialog: Object,
});

const { fetchData } = useDVStore();
const { fetchLibrary } = useLibrariesStore();
const { dialog } = toRefs(props);

const utility = reactive({
  brcode: "",
  cfpnum: "",
  loading: false,
});

const data = reactive({
  rows: [],
  branches: [],
  dump_branches: [],
  cfpDetails: {},
});

//for select filter
const filterFn = (val, update, abort) => {
  update(() => {
    const needle = val.toLocaleLowerCase();
    data.branches = data.dump_branches.filter(
      (v) =>
        v["branch_location"].toLocaleLowerCase().indexOf(needle) > -1 ||
        v["branch_code"].toLocaleLowerCase().indexOf(needle) > -1
    );
  });
};

const getDetails = async () => {
  utility.loading = true;
  try {
    const res = await fetchLibrary({}, "branches");

    const { data: brData } = res;

    data.branches = data.dump_branches = brData;
  } catch (e) {
    data.branches = data.dump_branches = [];
  }

  utility.loading = false;
};

const findCFP = async () => {
  if (!utility.brcode || !utility.cfpnum) {
    return;
  }

  utility.loading = true;

  try {
    const res = await fetchData(
      {
        brcode: utility.brcode,
        cfpnum: utility.cfpnum,
      },
      "cfp-details"
    );

    const { data: cfpData } = res;

    data.cfpDetails = cfpData;
  } catch (e) {
    data.cfpDetails = {};
  }

  utility.loading = false;
};

const resetAndCloseForm = () => {
  utility.brcode = "";
  utility.cfpnum = "";
  data.cfpDetails = {};
  dialog.value.show = false;
};

onMounted(() => {
  getDetails();
});
</script>
<template>
  <!--Confirmation Dialog-->
  <q-dialog v-model="dialog.show" persistent full-width>
    <q-card>
      <q-card-section class="row items-center">
        <q-avatar icon="edit" color="primary" text-color="white" />
        <q-btn
          icon="close"
          flat
          round
          color="red"
          @click="resetAndCloseForm"
          class="absolute-top-right q-ma-md"
        />
        <span class="q-ml-sm text-h6"
          >Editing of Certification for Payment Entries</span
        >
      </q-card-section>

      <q-card-section class="q-pt-none">
        <CardContainer title="Find CFP">
          <div class="row q-gutter-md justify-center">
            <q-select
              dense
              outlined
              clearable
              fill-input
              hide-selected
              class="col-xs-12 col-md-5"
              v-model="utility.brcode"
              use-input
              @filter="filterFn"
              :options="data.branches"
              option-label="branch_location"
              option-value="branch_code"
              emit-value
              map-options
              label="Select Branch"
              :null-value="null"
            />

            <q-input
              clearable
              dense
              outlined
              class="col-xs-12 col-md-4"
              label="Certification #"
              v-model="utility.cfpnum"
            />

            <q-btn
              class="col-xs-12 col-md-2"
              icon="search"
              label="Find"
              color="primary"
              @click="findCFP"
            />
          </div>
        </CardContainer>
      </q-card-section>
    </q-card>
  </q-dialog>
</template>
