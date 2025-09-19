<script setup>
import { ref, toRefs, watchEffect } from "vue";
import moment from "moment/moment";

const props = defineProps({
  dates: Object,
  design: {
    type: String,
    default: "",
  },
});

const { dates, design } = toRefs(props);

const dateOptions = ref([
  { option: "datefrom", label: "Date From" },
  { option: "dateto", label: "Date To" },
]);

watchEffect(() => {
  if (!dates.value.datefrom)
    dates.value.datefrom = moment().format("YYYY-MM-DD");
  if (dates.value.datefrom && !dates.value.dateto)
    dates.value.dateto = dates.value.datefrom;
});
</script>

<template>
  <q-input
    v-for="(date, index) in dateOptions"
    :key="index"
    clearable
    dense
    outlined
    :class="design"
    v-model="dates[date.option]"
    mask="####-##-##"
    :label="date.label"
  >
    <template v-slot:append>
      <q-icon name="event" class="cursor-pointer">
        <q-popup-proxy transition-show="scale" transition-hide="scale">
          <q-date v-model="dates[date.option]" mask="YYYY-MM-DD" />
        </q-popup-proxy>
      </q-icon>
    </template>
  </q-input>
</template>
