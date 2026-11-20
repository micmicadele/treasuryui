<script setup>
import { useQuasar } from "quasar";
import { onMounted, reactive, ref, toRefs } from "vue";
import { useNotify } from "src/hooks/useNotify";
import useAuthStore from "src/stores/auth-user/auth-store";
import LoadingComponent from "src/components/LoadingComponent.vue";

const { warning } = useNotify();
const authStore = useAuthStore();
const loading = ref(false);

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
</script>

<template>
  <div class="row q-pa-md">
    <q-select
      class="col-xs-12 col-md-4 q-px-sm"
      label="Select Branch"
      outlined
      clearable
      :use-input="true"
      :input-debounce="300"
      @filter="(val, update, abort) => filterFn(val, update, abort, 'branches')"
      option-value="value"
      option-label="label"
      emit-value
      map-options
      hide-selected
      fill-input
      :options="initValues.branches.main"
    />
    <q-select
      class="col-xs-12 col-md-4 q-px-sm"
      label="Select Advances Type"
      outlined
      clearable
      :use-input="true"
      :input-debounce="300"
      option-value="value"
      option-label="label"
      emit-value
      map-options
      hide-selected
      fill-input
      :options="[
        { label: 'Advances to Officers and Employees', value: '100 300' },
        { label: 'Advances From Retirement Fund', value: '100 1100-07' },
        { label: 'Other Advances', value: '100 500-09' },
      ]"
    />
    <q-input
      class="col-xs-12 col-md-4 q-px-sm"
      outlined
      mask="date"
      label="Cutoff Date"
      readonly
    >
      <template v-slot:append>
        <q-icon name="calendar_month" class="cursor-pointer">
          <q-popup-proxy cover transition-show="scale" transition-hide="scale">
            <q-date>
              <div class="row items-center justify-end">
                <q-btn v-close-popup label="Close" color="primary" flat />
              </div>
            </q-date>
          </q-popup-proxy>
        </q-icon>
      </template>
    </q-input>
  </div>
  <div align="right" class="q-mx-md">
    <q-btn icon="print" label="Print" color="primary"></q-btn>
  </div>
</template>
