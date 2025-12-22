export const useUploadHelper = (documents) => {
  const MAX_SIZE_MB = 100; //for testing
  const onFileSelected = async (files) => {
    if (!files || !files.length) return;

    const fileToBase64 = (file) => {
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = (e) => resolve(e.target.result);
        reader.onerror = (err) => reject(err);
        reader.readAsDataURL(file);
      });
    };

    for (const f of files) {
      // Skip if already processed (has 'docs' property) or from server
      if (f.fromServer === true || f.docs || f.status) {
        continue;
      }

      if (f instanceof File || f instanceof Blob) {
        //to avoid remap of existing  file from database
        // const sizeInMB = f.size / 1024 / 1024;
        // if (sizeInMB > MAX_SIZE_MB) {
        //   danger(`"${f.name}" is too large. Max size is ${MAX_SIZE_MB} MB.`);
        //   continue;
        // }

        const base64 = await fileToBase64(f);

        const existingIndex = documents.value.files.findIndex(
          (doc) => doc.name === f.name && doc.size === f.size
        );

        const updatedDoc = {
          name: f.name,
          docs: base64,
          url: null,
          fromServer: false,
          file: f,
          size: f.size,
          status: "new", // You can modify this later
        };

        // console.log(updatedDoc);
        console.log(existingIndex);

        if (existingIndex !== -1) {
          // 🔁 Update existing doc
          documents.value.files[existingIndex] = updatedDoc;
        } else {
          // ➕ Add new doc
          documents.value.files.push(updatedDoc);
        }
      }
    }

    console.log(documents.value);
  };

  const openBase64Pdf = (file) => {
    let src = "";

    console.log(file);

    if (file.status == "new") {
      // Use the base64 string
      src = file.docs;
    } else {
      // Use the server-provided URL (assumed to be a full URL or path)
      src = file.url;
    }

    if (!src) {
      console.warn("No source found for document.");
      return;
    }

    const win = window.open();
    if (win) {
      win.document.write(`
      <html>
        <head><title>${file.name}</title></head>
        <body style="margin:0">
          <iframe src="${src}" frameborder="0" style="width:100%;height:100%;" allowfullscreen></iframe>
        </body>
      </html>
    `);
    } else {
      alert("Popup blocked. Please allow popups for this site.");
    }
  };

  const removeFile = (docToRemove) => {
    console.log(docToRemove);

    const files = documents.value.files;
    const removed_files = documents.value.removed_files;

    const index = files.findIndex((file) => file === docToRemove);

    if (index !== -1) {
      if (docToRemove.status == "new") {
        // Just remove it from the list
        files.splice(index, 1);
      } else {
        // Mark as deleted and track it separately

        docToRemove.status = "deleted";
        removed_files.push(docToRemove);
        files.splice(index, 1);
      }
    }

    // Trigger reactivity
    documents.value.files = [...files];
  };

  return { onFileSelected, openBase64Pdf, removeFile };
};
