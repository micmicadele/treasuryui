<script setup>
import { onMounted, ref, reactive, computed, watch } from "vue";
import SignatoryFilter from "./SignatoryFilter.vue";
import { useLibraryStore } from "src/stores/library-store/library-store";
import { usePCVStore } from "src/stores/Payables/pcv-store";
import { useNotify } from "src/hooks/useNotify";

const props = defineProps({
  modelValue: { type: Boolean, default: false },
  brcode: { type: String, default: "" },
  empid: { type: [String, Number], default: "" },
});

const emit = defineEmits(["update:modelValue", "confirm", "cancel"]);

const libStore = useLibraryStore();
const pcvStore = usePCVStore();
const notify = useNotify();

const emps = ref([]);
const dump_emps = ref([]);
const loading = ref(false);

const form = reactive({
  preparedby: "",
  checkedby: "",
  notedby: "",
  prepared_pos: "",
  checked_pos: "",
  noted_pos: "",
});

const isOpen = computed({
  get: () => props.modelValue,
  set: (val) => emit("update:modelValue", val),
});

const optionPrep = reactive({
  label: "Prepared By",
  options: emps,
  optionClone: dump_emps,
  optionLabel: "complete_name",
  optionValue: "custom_value",
  key: "preparedby",
  model: form,
});
const optionChk = reactive({
  label: "Checked By",
  options: emps,
  optionClone: dump_emps,
  optionLabel: "complete_name",
  optionValue: "custom_value",
  key: "checkedby",
  model: form,
});
const optionNoted = reactive({
  label: "Noted By",
  options: emps,
  optionClone: dump_emps,
  optionLabel: "complete_name",
  optionValue: "custom_value",
  key: "notedby",
  model: form,
});

const loadEmployees = async () => {
  if (dump_emps.value.length) return;
  dump_emps.value = (await libStore.getEmployees()) || [];
  emps.value = dump_emps.value;
};

const applyDefault = (def) => {
  const set = (role, key) => {
    const posKey = key.replace(/by$/, "_pos");
    const empid = String(def?.[role]?.empid ?? "").trim();
    const emp = dump_emps.value.find((e) => String(e.EmpID) === empid);

    if (emp) {
      form[key] = emp.custom_value;
      form[posKey] = def[role].position || emp.Positn || "";
    } else if (def?.[role]?.name) {
      form[key] = def[role].name;
      form[posKey] = def[role].position || "";
    } else {
      form[key] = "";
      form[posKey] = "";
    }
  };

  set("preparedBy", "preparedby");
  set("checkedBy", "checkedby");
  set("notedBy", "notedby");
};

const resetForm = () => {
  Object.keys(form).forEach((k) => (form[k] = ""));
};

const prefill = async () => {
  loading.value = true;
  try {
    await loadEmployees();
    resetForm();
    const def = await pcvStore.getRrfSignatory(props.brcode, props.empid);
    if (def) applyDefault(def);
  } finally {
    loading.value = false;
  }
};

const buildRole = (key) => {
  const raw = String(form[key] || "");
  const parts = raw.split("|");
  const empid = (parts[1] || "").trim();
  const posKey = key.replace(/by$/, "_pos");
  const emp = dump_emps.value.find((e) => String(e.EmpID) === empid);

  return {
    name: emp?.complete_name ?? parts[0] ?? raw,
    empid,
    position: form[posKey] || emp?.Positn || "",
  };
};

const onConfirm = () => {
  const preparedBy = buildRole("preparedby");
  const checkedBy = buildRole("checkedby");
  const notedBy = buildRole("notedby");

  if (!preparedBy.name || !checkedBy.name || !notedBy.name) {
    notify.showNotify(
      "negative",
      "Prepared by, Checked by and Noted by are all required."
    );
    return;
  }

  emit("confirm", { preparedBy, checkedBy, notedBy });
  isOpen.value = false;
};

const onCancel = () => {
  emit("cancel");
  isOpen.value = false;
};

watch(
  () => props.modelValue,
  (open) => {
    if (open) prefill();
  }
);

onMounted(loadEmployees);
</script>

<template>
  <q-dialog v-model="isOpen" persistent>
    <q-card style="min-width: 420px; max-width: 520px">
      <q-card-section class="row items-center q-pb-none">
        <div class="text-h6">Confirm RRF Signatories</div>
        <q-space />
        <q-btn icon="close" flat round dense @click="onCancel" />
      </q-card-section>

      <q-card-section class="text-caption text-grey-7 q-pt-xs">
        Review and edit before pre-posting. These names print on the RRF and
        RFV.
      </q-card-section>

      <q-card-section class="q-pt-none">
        <div class="row">
          <SignatoryFilter
            design="col-xs-12 q-px-none q-py-sm"
            :optionProps="optionPrep"
            icon="person_pin"
            :required="true"
            :loading="loading"
            :hint="form.prepared_pos"
            fontSize="text-body1"
          />
          <SignatoryFilter
            design="col-xs-12 q-px-none q-py-sm"
            :optionProps="optionChk"
            icon="person_pin"
            :required="true"
            :loading="loading"
            :hint="form.checked_pos"
            fontSize="text-body1"
          />
          <SignatoryFilter
            design="col-xs-12 q-px-none q-py-sm"
            :optionProps="optionNoted"
            icon="person_pin"
            :required="true"
            :loading="loading"
            :hint="form.noted_pos"
            fontSize="text-body1"
          />
        </div>
      </q-card-section>

      <q-card-actions align="right">
        <q-btn flat label="Cancel" color="grey-8" @click="onCancel" />
        <q-btn
          unelevated
          label="Confirm & Pre-Post"
          color="primary"
          :loading="loading"
          @click="onConfirm"
        />
      </q-card-actions>
    </q-card>
  </q-dialog>
</template>
