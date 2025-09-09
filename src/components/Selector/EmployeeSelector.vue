<script setup>
import { reactive, toRefs } from "vue";
import { onMounted } from "vue";
import { useLibraryStore } from "src/stores/library-store/library-store";

const props = defineProps({
  data: {
    type: Object,
    required: true,
  },
  css: {
    type: String,
    default: "",
  },
  label: {
    type: String,
    default: "Select Employee",
  },
});

const employees = reactive({
  main: [],
  dump: [],
});

const libraryStore = useLibraryStore();

const { data, css, label } = toRefs(props);

const getDetails = async () => {
  const response = await libraryStore.getEmployees();

  return response;
};

const filterFn = (val, update, abort) => {
  update(() => {
    const needle = val.toLocaleLowerCase();

    employees.main = employees.dump.filter(
      (v) =>
        v.wname.toLocaleLowerCase().indexOf(needle) > -1 ||
        v.EmpID.toString().toLocaleLowerCase().indexOf(needle) > -1
    );
  });
};

onMounted(async () => {
  employees.main = employees.dump = await getDetails();
});
</script>
<template>
  <q-select
    use-input
    outlined
    v-bind:class="css"
    :options="employees.main"
    hide-selected
    fill-input
    :label="label"
    v-model="data.Employee"
    @filter="filterFn"
    option-label="wname"
    option-value="EmpID"
    emit-value
    map-options
  >
    <template v-slot:no-option>
      <q-item>
        <q-item-section class="text-black"> No results </q-item-section>
      </q-item>
    </template>
  </q-select>
</template>
