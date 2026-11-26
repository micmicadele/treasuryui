<script setup>
import { onMounted, reactive, ref, toRefs, watch } from "vue";
import { useLibraryStore } from "src/stores/library-store/library-store";
import SignatoryFilter from "../../PCV/components/SignatoryFilter.vue";
import CardContainer from "src/components/CardContainer.vue";
import useAuthStore from "src/stores/auth-user/auth-store.js";
// import { useJVStore } from "src/stores/Payables/JV/jv-store.js";

const props = defineProps({
  formdata: {
    type: Object,
    default: () => ({
      brcode: "",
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
// const { getDefaultSignatories } = useJVStore();

const filterPrepared = ref([]);
const filterChecked = ref([]);
const filterApproved = ref([]);
const { getSessionStorage } = useAuthStore();

const getEmployeePosition = (employee) => {
  return (
    employee?.Positn ||
    employee?.position ||
    employee?.Position ||
    employee?.posdesc ||
    employee?.PosDesc ||
    ""
  );
};

const setPosition = (value, positionKey, clearUnmatched = false) => {
  if (!value) {
    formdata.value[positionKey] = "";
    return;
  }

  const selected = employees.value.find(
    (item) => item?.wname?.trim().toLowerCase() === value?.trim().toLowerCase()
  );

  if (!selected) {
    if (clearUnmatched) formdata.value[positionKey] = "";
    return;
  }

  console.log("Selected Employee:", selected);

  formdata.value[positionKey] = getEmployeePosition(selected);
};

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

watch(
  () => formdata.value,
  (val) => {
    console.log("Incoming formdata:", JSON.parse(JSON.stringify(val)));
  },
  { immediate: true, deep: true }
);

onMounted(async () => {
  employees.value = await getEmployees();

  filterPrepared.value = employees.value;
  filterChecked.value = employees.value;
  filterApproved.value = employees.value;

  const user = getSessionStorage();

  // prepared by is the currently logged-in user
  if (!formdata.value.preparedby) {
    formdata.value.preparedby = user?.wname || "";
  }

  if (!formdata.value.preparedpos) {
    formdata.value.preparedpos =
      user?.Positn || user?.position || user?.Position || "";
  }

  if (formdata.value.preparedby && !formdata.value.preparedpos) {
    setPosition(formdata.value.preparedby, "preparedpos");
  }

  if (formdata.value.checkedby && !formdata.value.checkedpos) {
    setPosition(formdata.value.checkedby, "checkedpos");
  }

  if (formdata.value.approvedby && !formdata.value.approvedpos) {
    setPosition(formdata.value.approvedby, "approvedpos");
  }

  console.log("Employees:", employees.value);
});

watch(
  () => [
    formdata.value.preparedby,
    formdata.value.checkedby,
    formdata.value.approvedby,
  ],
  ([prepared, checked, approved]) => {
    if (prepared && !formdata.value.preparedpos) {
      setPosition(prepared, "preparedpos");
    }

    if (checked && !formdata.value.checkedpos) {
      setPosition(checked, "checkedpos");
    }

    if (approved && !formdata.value.approvedpos) {
      setPosition(approved, "approvedpos");
    }
  },
  { immediate: true }
);

// watch(
//   () => formdata.value.branch,
//   async (brcode) => {
//     if (!brcode) return;

//     if (
//       formdata.value.preparedby ||
//       formdata.value.checkedby ||
//       formdata.value.approvedby
//     ) {
//       return;
//     }

//     const signatories = await getDefaultSignatories(brcode);

//     formdata.value.preparedby = signatories.preparedby ?? "";
//     formdata.value.checkedby = signatories.checkedby ?? "";
//     formdata.value.approvedby = signatories.approvedby ?? "";

//     setPosition(formdata.value.preparedby, "preparedpos");
//     setPosition(formdata.value.checkedby, "checkedpos");
//     setPosition(formdata.value.approvedby, "approvedpos");
//   },
//   {
//     immediate: true,
//   }
// );
</script>

<template>
  <CardContainer title="Signatories">
    <div class="row q-col-gutter-md">
      <div class="col-12 col-md-4">
        <q-input
          outlined
          dense
          readonly
          v-model="formdata.preparedby"
          label="Prepared By"
          hide-bottom-space
        />
      </div>

      <div class="col-12 col-md-4">
        <q-select
          outlined
          dense
          use-input
          fill-input
          hide-selected
          clearable
          input-debounce="0"
          new-value-mode="add-unique"
          v-model="formdata.checkedby"
          :options="filterChecked"
          option-label="wname"
          option-value="wname"
          emit-value
          map-options
          label="Checked By"
          hide-bottom-space
          @update:model-value="(val) => setPosition(val, 'checkedpos', true)"
          @filter="(val, update) => filterFn(val, update, 'checked')"
        />
      </div>

      <div class="col-12 col-md-4">
        <q-select
          outlined
          dense
          use-input
          fill-input
          hide-selected
          clearable
          input-debounce="0"
          new-value-mode="add-unique"
          v-model="formdata.approvedby"
          :options="filterApproved"
          option-label="wname"
          option-value="wname"
          emit-value
          map-options
          label="Approved By"
          hide-bottom-space
          @update:model-value="(val) => setPosition(val, 'approvedpos', true)"
          @filter="(val, update) => filterFn(val, update, 'approved')"
        />
      </div>
    </div>
  </CardContainer>
</template>
