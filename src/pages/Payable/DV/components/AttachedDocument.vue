<script setup>
import { reactive, toRefs, onMounted, computed } from "vue";
import { attachment_columns } from "../constants/columns";
import LoadingComponent from "src/components/LoadingComponent.vue";
import { useLibrariesStore } from "src/stores/Utils/libraries/libraries-store";
import { useQuasar } from "quasar";

const props = defineProps({
  dialog: {
    type: Object,
    required: true,
  },
});

const emit = defineEmits(["save"]);

const { dialog } = toRefs(props);
const { fetchDocumentTypes, validateDocument } = useLibrariesStore();
const $q = useQuasar();

const formData = reactive({
  document_type: null,
});

const utility = reactive({
  document_types: [],
  loading: false,
});

// Files are stored by document type.
const selectedFiles = reactive({});
const uploadStatus = reactive({});

const getDetails = async () => {
  utility.loading = true;

  try {
    const response = await fetchDocumentTypes();
    utility.document_types = response ?? [];
  } catch (error) {
    console.error("Failed to fetch document types:", error);

    $q.notify({
      type: "negative",
      message: "Failed to load document types.",
    });
  } finally {
    utility.loading = false;
  }
};

const manipulateEntry = (documentType, action) => {
  const data = dialog.value.data;

  if (action === "add") {
    if (!documentType) {
      $q.notify({
        type: "warning",
        message: "Please select a document type.",
      });
      return;
    }

    const exists = data.some((item) => item.document_type === documentType);

    if (exists) {
      $q.notify({
        type: "warning",
        message: "This document type has already been added.",
      });
      return;
    }

    // Find the selected document type details.
    const documentDetails = utility.document_types.find(
      (item) => item.name === documentType
    );

    data.push({
      document_type: documentType,
      name: documentDetails?.display_name ?? documentType,
      file: null,
    });

    formData.document_type = null;
    return;
  }

  if (action === "remove") {
    const index = data.findIndex((item) => item.document_type === documentType);

    if (index !== -1) {
      data.splice(index, 1);
    }

    delete selectedFiles[documentType];
    delete uploadStatus[documentType];
  }
};

const uploadAttachment = async (file, row) => {
  const key = row.document_type;

  // q-file emits null when its clear button is clicked.
  if (!file) {
    selectedFiles[key] = null;
    row.file = null;
    delete uploadStatus[key];
    return;
  }

  // Only allow supported file types.
  const allowedTypes = ["application/pdf", "image/jpeg", "image/png"];

  if (!allowedTypes.includes(file.type)) {
    selectedFiles[key] = null;
    row.file = null;
    uploadStatus[key] = "error";

    $q.notify({
      type: "negative",
      message: "Only PDF, JPG, JPEG, and PNG files are allowed.",
    });

    return;
  }

  // Keep the selected File object for the eventual Save action.
  selectedFiles[key] = file;
  row.file = file;
  uploadStatus[key] = "uploading";

  const payload = new FormData();
  payload.append("file", file);
  payload.append("document_type", key);

  try {
    const response = await validateDocument(payload);

    if (response?.data?.match) {
      uploadStatus[key] = "success";

      $q.notify({
        type: "positive",
        message: `${file.name} validated successfully.`,
      });
    } else {
      uploadStatus[key] = "error";

      $q.notify({
        type: "negative",
        message:
          response?.data?.message ||
          "File validation failed. Please try again.",
      });
    }
  } catch (error) {
    console.error("Attachment validation failed:", error);

    uploadStatus[key] = "error";

    $q.notify({
      type: "negative",
      message: "File validation failed. Please try again.",
    });
  }
};

const saveAttachments = () => {
  const data = dialog.value.data;

  if (data.length === 0) {
    $q.notify({
      type: "warning",
      message: "Please add at least one document type.",
    });
    return;
  }

  // Block saving if ANY document is invalid, uploading, or missing a file.
  const invalidDocument = data.some((row) => {
    const key = row.document_type;

    return !selectedFiles[key] || uploadStatus[key] !== "success";
  });

  if (invalidDocument) {
    $q.notify({
      type: "negative",
      message: "Cannot save. Please ensure all documents have valid files.",
    });
    return;
  }

  emit("save", {
    attachments: data.map((row) => ({
      document_type: row.document_type,
      file: selectedFiles[row.document_type],
    })),
  });
};

const isSaveDisabled = computed(() => {
  const data = dialog.value.data;

  return (
    utility.loading ||
    data.length === 0 ||
    data.some((row) => {
      const key = row.document_type;

      return !selectedFiles[key] || uploadStatus[key] !== "success";
    })
  );
});

const confirmAction = (params, type) => {
  if (type === "close") {
    dialog.value.show = false;
  }
};

onMounted(getDetails);
</script>

<template>
  <q-dialog v-model="dialog.show" persistent>
    <q-card style="width: 100%; max-width: 1020px" class="q-mx-md">
      <q-card-section class="row items-center">
        <q-avatar icon="upload_file" color="primary" text-color="white" />

        <span class="q-ml-sm text-h6">
          Attachment of Supporting Documents
        </span>

        <q-space />

        <q-btn
          icon="close"
          flat
          round
          color="red"
          @click="confirmAction({}, 'close')"
        />
      </q-card-section>

      <q-card-section class="q-pt-none">
        <CardContainer title="Entry Form">
          <div class="row items-center justify-center q-col-gutter-md">
            <div class="col-12 col-md-10">
              <q-select
                outlined
                dense
                clearable
                :options="utility.document_types"
                v-model="formData.document_type"
                option-label="display_name"
                option-value="name"
                emit-value
                map-options
                label="Document Type"
                :loading="utility.loading"
              />
            </div>

            <div class="col-12 col-md-2">
              <q-btn
                flat
                dense
                color="primary"
                label="Add"
                icon="add"
                class="full-width"
                :disable="utility.loading"
                @click="manipulateEntry(formData.document_type, 'add')"
              />
            </div>
          </div>

          <q-table
            class="q-mt-md q-mb-xl"
            row-key="document_type"
            flat
            :dense="$q.screen.lt.md"
            :rows="dialog.data"
            :columns="attachment_columns"
            :loading="utility.loading"
            :rows-per-page-options="[0]"
            :pagination="{ rowsPerPage: 0 }"
            no-data-label="No attachments available."
          >
            <template #body-cell-file="tableProps">
              <q-td :props="tableProps">
                <div class="row items-center no-wrap q-gutter-sm">
                  <q-file
                    dense
                    outlined
                    clearable
                    :model-value="
                      selectedFiles[tableProps.row.document_type] ?? null
                    "
                    accept=".pdf,.jpg,.jpeg,.png"
                    label="Choose file"
                    style="max-width: 260px"
                    :disable="
                      uploadStatus[tableProps.row.document_type] === 'uploading'
                    "
                    @update:model-value="
                      (file) => uploadAttachment(file, tableProps.row)
                    "
                  >
                    <template #prepend>
                      <q-icon name="attach_file" />
                    </template>
                  </q-file>

                  <q-spinner
                    v-if="
                      uploadStatus[tableProps.row.document_type] === 'uploading'
                    "
                    color="primary"
                    size="22px"
                  />

                  <q-icon
                    v-else-if="
                      uploadStatus[tableProps.row.document_type] === 'success'
                    "
                    name="check_circle"
                    color="positive"
                    size="22px"
                  >
                    <q-tooltip>Validation successful</q-tooltip>
                  </q-icon>

                  <q-icon
                    v-else-if="
                      uploadStatus[tableProps.row.document_type] === 'error'
                    "
                    name="cancel"
                    color="negative"
                    size="22px"
                  >
                    <q-tooltip>
                      Validation failed. Please select the file again.
                    </q-tooltip>
                  </q-icon>
                </div>
              </q-td>
            </template>

            <template #body-cell-action="props">
              <q-td :props="props">
                <q-btn
                  flat
                  round
                  dense
                  color="negative"
                  icon="delete"
                  :disable="
                    uploadStatus[props.row.document_type] === 'uploading'
                  "
                  @click="manipulateEntry(props.row.document_type, 'remove')"
                >
                  <q-tooltip>Remove document</q-tooltip>
                </q-btn>
              </q-td>
            </template>
          </q-table>

          <div class="row justify-end q-gutter-sm">
            <q-btn
              flat
              label="Cancel"
              color="negative"
              @click="confirmAction({}, 'close')"
            />

            <q-btn
              icon="save"
              label="Save"
              color="primary"
              :disable="isSaveDisabled"
              @click="saveAttachments"
            >
              <q-tooltip v-if="isSaveDisabled">
                {{ "Could not save, atleast one document is invalid." }}
              </q-tooltip>
            </q-btn>
          </div>
        </CardContainer>
      </q-card-section>
    </q-card>
  </q-dialog>

  <LoadingComponent :isSubmitting="utility.loading" />
</template>
