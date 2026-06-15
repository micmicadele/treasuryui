<script setup>
import { onMounted, reactive, ref, toRefs, watch } from "vue";
import { useLibraryStore } from "src/stores/library-store/library-store";
import SignatoryFilter from "../../PCV/components/SignatoryFilter.vue";
import CardContainer from "src/components/CardContainer.vue";
import useAuthStore from "src/stores/auth-user/auth-store.js";

const props = defineProps({
  formdata: {
    type: Object,
    default: () => ({
      preparedby: "",
      checkedby: "",
      approvedby: "",
      preparedpos: "",
      checkedpos: "",
      approvedpos: "",
    }),
  },
  employee: Array,
  action: Function,
});

const { formdata } = toRefs(props);

const employees = ref([]);

const { getEmployees } = useLibraryStore();

const filterPrepared = ref([]);
const filterChecked = ref([]);
const filterApproved = ref([]);
const { getSessionStorage } = useAuthStore();

const setPosition = (value, positionKey) => {
  const selected = employees.value.find((item) => item.wname === value);

  formdata.value[positionKey] =
    selected?.Positn || selected?.position || selected?.Position || "";
};

watch(
  () => formdata.value.preparedby,
  (val) => {
    setPosition(val, "preparedpos");
  }
);

watch(
  () => formdata.value.checkedby,
  (val) => {
    setPosition(val, "checkedpos");
  }
);

watch(
  () => formdata.value.approvedby,
  (val) => {
    setPosition(val, "approvedpos");
  }
);

const filterFn = (val, update, type) => {
  update(() => {
    const needle = val.toLowerCase();

    const filtered = employees.value.filter((item) =>
      item.wname.toLowerCase().includes(needle)
    );

    if (type === "prepared") {
      filterPrepared.value = filtered;
    }
    if (type === "checked") {
      filterChecked.value = filtered;
    }
    if (type === "approved") {
      filterApproved.value = filtered;
    }
  });
};

const optionPreparedBy = reactive({
  label: "Prepared By",
  options: employees.value,
  optionClone: employees,
  optionLabel: "wname",
  optionValue: "wname",
  model: formdata.value,
  key: "preparedby",
});

const optionCheckedBy = reactive({
  label: "Checked By",
  options: employees.value,
  optionClone: employees,
  optionLabel: "wname",
  optionValue: "wname",
  model: formdata.value,
  key: "checkedby",
});

const optionApprovedBy = reactive({
  label: "Approved By",
  options: employees.value,
  optionClone: employees,
  optionLabel: "wname",
  optionValue: "wname",
  model: formdata.value,
  key: "approvedby",
});

onMounted(async () => {
  employees.value = await getEmployees();

  filterPrepared.value = employees.value;
  filterChecked.value = employees.value;
  filterApproved.value = employees.value;

  const user = getSessionStorage();

  if (!formdata.value.preparedby) {
    formdata.value.preparedby = user?.wname || "";
  }

  if (!formdata.value.preparedpos) {
    formdata.value.preparedpos = user?.Positn || "";
  }
});
</script>

<template>
  <CardContainer>
    <div class="row">
      <q-select
        outlined
        use-input
        fill-input
        hide-selected
        input-debounce="0"
        class="col-xs-12 col-md-4 q-px-sm q-py-md"
        v-model="formdata.preparedby"
        :options="filterPrepared"
        option-label="wname"
        option-value="wname"
        emit-value
        map-options
        label="Prepared By"
        :hint="formdata.preparedpos"
        @filter="(val, update) => filterFn(val, update, 'prepared')"
      />

      <q-select
        outlined
        use-input
        fill-input
        hide-selected
        input-debounce="0"
        class="col-xs-12 col-md-4 q-px-sm q-py-md"
        v-model="formdata.checkedby"
        :options="filterChecked"
        option-label="wname"
        option-value="wname"
        emit-value
        map-options
        label="Checked By"
        :hint="formdata.checkedpos"
        @filter="(val, update) => filterFn(val, update, 'checked')"
      />

      <q-select
        outlined
        use-input
        fill-input
        hide-selected
        input-debounce="0"
        class="col-xs-12 col-md-4 q-px-sm q-py-md"
        v-model="formdata.approvedby"
        :options="filterApproved"
        option-label="wname"
        option-value="wname"
        emit-value
        map-options
        label="Approved By"
        :hint="formdata.approvedpos"
        @filter="(val, update) => filterFn(val, update, 'approved')"
      />
    </div>
  </CardContainer>
  <!-- <div class="row">
    <SignatoryFilter
      design="col-xs-12 col-md-4 q-px-sm q-py-md"
      :optionProps="optionPreparedBy"
      icon=""
      :required="false"
      clearable
      :hint="formdata.preparedpos"
    />
    <SignatoryFilter
      design="col-xs-12 col-md-4 q-px-sm q-py-md"
      :optionProps="optionCheckedBy"
      icon=""
      :required="false"
      clearable
      :hint="formdata.checkedpos"
    />

    <SignatoryFilter
      design="col-xs-12 col-md-4 q-px-sm q-py-md"
      :optionProps="optionApprovedBy"
      icon=""
      :required="false"
      clearable
      :hint="formdata.approvedpos"
    />
  </div> -->
</template>
