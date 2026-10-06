<script setup>
import BaseButton from "src/components/Base/BaseButton.vue";
import InputForm from "src/components/QForms/InputForm.vue";
import ModalView from "src/components/QForms/ModalView.vue";
import moment from "moment/moment";
import { onMounted, reactive, toRefs, watch } from "vue";

const props = defineProps({ dialog: Object });
const { dialog } = toRefs(props);

const emits = defineEmits(["close"]);

const handleCloseModal = () => emits("close", "extract");

watch(
  () => [dialog.value.data.start_period, dialog.value.data.end_period],
  ([newFrom, newTo], [oldFrom, oldTo]) => {
    if (!newFrom || !newTo) return;

    const from = moment(newFrom, moment.ISO_8601, true);
    const to = moment(newTo, moment.ISO_8601, true);
    if (!from.isValid() || !to.isValid()) return;

    if (newFrom !== oldFrom && from.isAfter(to)) {
      dialog.value.data.end_period = from.format("YYYY-MM-DD");
      return;
    }

    if (newTo !== oldTo && to.isBefore(from)) {
      dialog.value.data.start_period = to.format("YYYY-MM-DD");
      return;
    }

    dialog.value.data.start_period = from.format("YYYY-MM-DD");
    dialog.value.data.end_period = to.format("YYYY-MM-DD");
  }
);
</script>

<template>
  <ModalView :modal-data="dialog" :fullWidth="false" :full-height="false">
    <template #head>
      <div class="row q-gutter-md">
        <span
          class="col"
          style="color: white; font-weight: bold; align-content: center"
        >
          Extraction of Checks
        </span>
        <BaseButton
          :round="true"
          color="red"
          dense="col"
          icon="close"
          :onClick="handleCloseModal"
        />
      </div>
    </template>
    <template #body>
      <div class="row">
        <div class="col-12" align="center">
          <q-option-group
            v-model="dialog.data.type"
            :options="[
              { label: 'Summary', value: 'summary' },
              { label: 'Detailed', value: 'detailed' },
            ]"
            type="radio"
            color="primary"
            inline
            size="lg"
            class="q-ml-lg"
          />
        </div>
      </div>
      <div class="row">
        <q-select
          outlined
          clearable
          fill-input
          hide-selected
          class="col-xs-12 col-md-4 q-pa-md"
          v-model="dialog.data.checkstatus"
          use-input
          :options="[
            { value: 0, label: 'Prepared' },
            { value: 1, label: 'Released' },
            { value: 2, label: 'Cleared' },
            { value: 3, label: 'Bounced' },
            { value: 4, label: 'Cancelled' },
            { value: 5, label: 'Transmitted' },
          ]"
          option-label="label"
          option-value="value"
          emit-value
          map-options
          label="Check Status"
          :null-value="null"
        />

        <q-input
          outlined
          v-model="dialog.data.start_period"
          label="Start Date"
          readonly
          class="col-xs-12 col-md-4 q-pa-md"
        >
          <template v-slot:append>
            <q-icon name="event" class="cursor-pointer">
              <q-popup-proxy
                cover
                transition-show="scale"
                transition-hide="scale"
              >
                <q-date v-model="dialog.data.start_period" mask="YYYY-MM-DD">
                  <div class="row items-center justify-end">
                    <q-btn v-close-popup label="Close" color="primary" flat />
                  </div>
                </q-date>
              </q-popup-proxy>
            </q-icon>
          </template>
        </q-input>

        <q-input
          outlined
          v-model="dialog.data.end_period"
          label="End Date"
          readonly
          class="col-xs-12 col-md-4 q-pa-md"
        >
          <template v-slot:append>
            <q-icon name="event" class="cursor-pointer">
              <q-popup-proxy
                cover
                transition-show="scale"
                transition-hide="scale"
              >
                <q-date v-model="dialog.data.end_period" mask="YYYY-MM-DD">
                  <div class="row items-center justify-end">
                    <q-btn v-close-popup label="Close" color="primary" flat />
                  </div>
                </q-date>
              </q-popup-proxy>
            </q-icon>
          </template>
        </q-input>
      </div>
      <div align="right" class="q-pa-md">
        <BaseButton
          label="Extract"
          @click="dialog.action"
          :dense="false"
          :flat="false"
          icon="download"
        />
      </div>
    </template>
  </ModalView>
</template>
