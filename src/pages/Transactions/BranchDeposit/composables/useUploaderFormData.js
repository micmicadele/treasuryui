export const useUploaderFormData = (documents, documentId = "") => {
  const {
    reference_number,
    parties,
    date_notarized,
    document_number,
    notary_public,
    uploaded_by,
    document_name,
    files,
    remarks,
    removed_files,
  } = documents;

  const formData = new FormData();

  // Basic fields
  formData.append("document_name", document_name);
  formData.append("reference_number", reference_number);
  formData.append("parties", parties);
  formData.append("date_notarized", date_notarized);
  formData.append("document_number", document_number);
  formData.append("notary_public", notary_public);
  formData.append("uploaded_by", uploaded_by);
  formData.append("remarks", remarks);
  formData.append("removed_files", JSON.stringify(removed_files));

  if (documentId) {
    formData.append("id", documentId);
  }

  if (files) {
    const newFiles = files.filter((file) => file.status == "new");

    const docsMeta = newFiles.map((file) => ({
      name: file.name,
      status: file.status,
    }));

    console.log(docsMeta);

    formData.append("docsMeta", JSON.stringify(docsMeta));

    // Attach actual new documents
    newFiles.forEach((file, index) => {
      console.log(`Appending file ${index}:`, file.file);
      console.log("Is real file:", file.file instanceof File);

      // Append ALL files (new or existing) — backend can decide what to do with them
      if (file.file instanceof File) {
        formData.append("docs[]", file.file);
      } else {
        // In case of saved files (without actual file object), append a dummy or skip
        formData.append("docs[]", new Blob()); // optional: placeholder to maintain index
      }
    });
  }

  return formData;
};
