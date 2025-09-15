<script setup>
import CardContainer from "src/components/CardContainer.vue";
import { useQuasar } from "quasar";
import { onMounted, reactive, ref, toRefs } from "vue";
import { useNotify } from "src/hooks/useNotify";
import useAuthStore from "src/stores/auth-user/auth-store";
import LoadingComponent from "src/components/LoadingComponent.vue";

const { warning } = useNotify();
const authStore = useAuthStore();
const loading = ref(false);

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
const $q = useQuasar();

const initValues = reactive({
  branches: {
    main: [],
    dump: [],
  },
});

const getDetails = async () => {
  loading.value = true;
  const branches = await authStore.fetchBranchAccess();
  initValues["branches"].main = initValues["branches"].dump = branches;
  loading.value = false;
  return;
};

const filterFn = (val, update, abort, type) => {
  update(() => {
    const needle = val.toLocaleLowerCase();

    initValues[type].main = initValues[type].dump.filter(
      (v) =>
        v.label.toString().toLocaleLowerCase().indexOf(needle) > -1 ||
        v.value.toString().toLocaleLowerCase().indexOf(needle) > -1
    );
  });
};

onMounted(() => {
  getDetails();
});

const confirmSubmission = () => {
  if (details.value.LastNumber == "" || details.value.LastNumber == null) {
    warning("Please indicate OR Series Number before saving.");
    return;
  }

  $q.dialog({
    title: "Confirm Action",
    message: `Are you sure you want to save this?`,
    cancel: true,
    persistent: true,
    ok: {
      push: true,
      label: "Yes",
      color: "green",
    },
  }).onOk(() => {
    props.action();
  });
};
</script>
<template>
  <CardContainer>
    <q-form class="q-gutter-md" @submit.prevent>
      <div class="flex justify-between items-center">
        <div class="flex items-center">
          <p class="text-subtitle1 text-bold">Official Receipt Series</p>
        </div>
      </div>

      <div class="row">
        <q-select
          class="col-xs-12 col-md-6 q-pa-sm"
          label="Select Branch"
          outlined
          :clearable="true"
          :use-input="true"
          :input-debounce="300"
          @filter="
            (val, update, abort) => filterFn(val, update, abort, 'branches')
          "
          option-value="value"
          option-label="label"
          emit-value
          map-options
          hide-selected
          fill-input
          :options="initValues.branches.main"
          v-model="details.BrCode"
        />
        <q-input
          class="col-xs-12 col-md-6 q-pa-sm"
          label="Series Number"
          outlined
          type="number"
          step="1"
          v-model="details.LastNumber"
        />
      </div>

      <div align="right">
        <q-btn
          :disable="details.BrCode === ''"
          push
          class="q-pa-sm"
          type="submit"
          icon="save"
          color="primary"
          label="Save"
          @click="confirmSubmission()"
          :loading="loading"
        >
          <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
            {{
              details.BrCode === ""
                ? "Please select a branch first"
                : "Save new OR Series"
            }}
          </q-tooltip>
        </q-btn>
      </div>
    </q-form>

    <LoadingComponent :isSubmitting="loading" />
  </CardContainer>
</template>
