export const useUploaderFormData = (deposit, deposit_id = "") => {
  const {
    brcode,
    acctcode,
    acctnumber,
    bankname,
    bankbranch,
    uploaded_by,
    amount,
    files,
    remarks,
    removed_files,
    branch,
    depositdate,
    collectiondate,
    notification_type,
    users,
  } = deposit;

  const formData = new FormData();

  // Basic fields
  formData.append("amount", amount);
  formData.append("brcode", brcode);
  formData.append("acctcode", acctcode);
  formData.append("acctnumber", acctnumber);
  formData.append("bankname", bankname);
  formData.append("bankbranch", bankbranch);
  formData.append("uploaded_by", uploaded_by);
  formData.append("remarks", remarks);
  formData.append("removed_files", JSON.stringify(removed_files));
  formData.append("notification_type", notification_type);
  formData.append("users", JSON.stringify(users));
  formData.append("branch", branch);
  formData.append("depositdate", depositdate);
  formData.append("collectiondate", collectiondate);

  if (deposit_id) {
    formData.append("id", deposit_id);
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
