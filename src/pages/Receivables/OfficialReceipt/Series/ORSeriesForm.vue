<script setup>
import CardContainer from "src/components/CardContainer.vue";
import { useQuasar } from "quasar";
import { toRefs } from "vue";
import { useNotify } from "src/hooks/useNotify";

const { warning } = useNotify();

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
        <q-input
          class="col-xs-12 col-md-6 q-pa-sm"
          label="Branch Code"
          outlined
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
          class="q-pa-sm"
          type="submit"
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
  </CardContainer>
</template>
