<script setup>
import BaseIconButton from "src/components/Base/BaseIconButton.vue";
import ConfirmationDialog from "src/components/Dialog/ConfirmationDialog.vue";

import { ref, toRefs } from "vue";

import { createModalInstance } from "src/composables/dialogs/createModalInstance";
import { useUploadHelper } from "../composables/useUploadHelper";

const props = defineProps({
  deposit: Object,
});
const { deposit } = toRefs(props);
const { dialog, showConfirmationDialog } = createModalInstance();
const { onFileSelected, openBase64Pdf, removeFile } = useUploadHelper(deposit);

const handleRemoveFile = (doc) => {
  showConfirmationDialog({
    type: "delete",
    confirmAction: () => removeFile(doc),
  });
};
</script>

<template>
  <ConfirmationDialog :dialog-data="dialog" />
  <div class="col-md-12 col-xs-12 q-px-sm">
    <q-file
      v-model="deposit.files"
      label="Upload Image"
      outlined
      counter
      multiple
      append
      accept="application/pdf"
      @update:model-value="onFileSelected"
    >
      <template v-slot:prepend>
        <q-icon name="upload_file" />
      </template>
    </q-file>

    <!-- PDF List View -->
    <div v-if="deposit.files && deposit.files.length" class="q-mt-md">
      <q-list bordered separator>
        <q-item v-for="(doc, index) in deposit.files" :key="index">
          <q-item-section>
            <q-item-label>
              {{
                `${doc.name} - (${(parseFloat(doc.size) / 1024 / 1024).toFixed(
                  2
                )} MB)`
              }}
            </q-item-label>
          </q-item-section>
          <q-item-section side>
            <div>
              <BaseIconButton
                icon="visibility"
                tooltip="View"
                :onClick="() => openBase64Pdf(doc)"
              />
              <BaseIconButton
                icon="delete"
                tooltip="Delete"
                color="red"
                :onClick="() => handleRemoveFile(doc)"
              />
            </div>
          </q-item-section>
        </q-item>
      </q-list>
    </div>
  </div>
</template>
