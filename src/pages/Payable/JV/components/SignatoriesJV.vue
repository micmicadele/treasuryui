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

const setPosition = (value, positionKey) => {
  if (!value) {
    formdata.value[positionKey] = "";
    return;
  }

  const selected = employees.value.find(
    (item) => item?.wname?.trim().toLowerCase() === value?.trim().toLowerCase()
  );

  if (!selected) {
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
  <CardContainer>
    <div class="row">
      <q-select
        outlined
        readonly
        class="col-xs-12 col-md-4 q-px-sm q-py-md"
        v-model="formdata.preparedby"
        label="Prepared By"
        :hint="formdata.preparedpos"
      />

      <!-- <q-select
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
        @update:model-value="(val) => setPosition(val, 'preparedpos')"
        @filter="(val, update) => filterFn(val, update, 'prepared')"
      /> -->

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
        @update:model-value="(val) => setPosition(val, 'checkedpos')"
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
        @update:model-value="(val) => setPosition(val, 'approvedpos')"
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
