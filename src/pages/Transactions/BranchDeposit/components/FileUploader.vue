<script setup>
import BaseIconButton from "src/components/Base/BaseIconButton.vue";
import ConfirmationDialog from "src/components/Dialog/ConfirmationDialog.vue";

import { ref, toRefs } from "vue";

import { createModalInstance } from "src/composables/dialogs/createModalInstance";
import { useUploadHelper } from "../composables/useUploadHelper";
import ContainerDialog from "src/components/Dialog/ContainerDialog.vue";
import FormDialog from "src/components/Dialog/FormDialog.vue";

const props = defineProps({
  deposit: Object,
});
const { deposit } = toRefs(props);
const { dialog, showConfirmationDialog } = createModalInstance();
const { dialog: imageDialog, showConfirmationDialog: showImageDialog } =
  createModalInstance();
const { onFileSelected, openBase64Pdf, removeFile } = useUploadHelper(deposit);

const handleRemoveFile = (doc) => {
  showConfirmationDialog({
    type: "delete",
    confirmAction: () => removeFile(doc),
  });
};

const downloadImage = async (img) => {
  console.log(img);

  if (!img?.docs) return;

  try {
    const res = await fetch(img.docs);
    if (!res.ok) throw new Error(`Download failed with status ${res.status}`);

    const blob = await res.blob();
    const href = URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = href;
    link.download = img.name || "download";
    document.body.appendChild(link);
    link.click();
    link.remove();

    URL.revokeObjectURL(href);
  } catch (err) {
    console.error("Failed to download image", err);
  }
};
const handleViewFile = (img) => {
  console.log(img);
  let action = () => {};

  if (img.fromServer) {
    action = () => downloadImage(img);
  }
  showImageDialog({
    showConfirm: img.fromServer,
    confirmLabel: "Download",
    action: action,

    data: img.docs,
    closeLabel: "Close",
  });
};
</script>

<template>
  <ConfirmationDialog :dialog-data="dialog" />
  <FormDialog :dialog-data="imageDialog">
    <q-img :src="imageDialog.data" alt="Uploaded Image" style="width: 100%" />
  </FormDialog>
  <div class="col-md-12 col-xs-12 q-px-sm">
    <q-file
      v-model="deposit.files"
      label="Upload Image"
      outlined
      counter
      multiple
      append
      accept="image/*"
      @update:model-value="onFileSelected"
    >
      <template v-slot:prepend>
        <q-icon name="upload_file" />
      </template>
    </q-file>

    <!-- PDF List View -->

    <div v-if="deposit.files && deposit.files.length" class="q-mt-md">
      <p class="text-subtitle1 capitalize">Uploaded Files:</p>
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
                :onClick="() => handleViewFile(doc)"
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
