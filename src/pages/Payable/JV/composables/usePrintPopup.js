import { printPopUp } from "src/hooks/printUtility";

const escapeHtml = (value) =>
  String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");

const getPrintLoadingHtml = (title) => `
<!doctype html>
<html>
  <head>
    <title>${escapeHtml(title)}</title>
    <style>
      * {
        box-sizing: border-box;
      }

      body {
        align-items: center;
        background:
          radial-gradient(circle at top left, rgba(59, 130, 246, 0.14), transparent 32%),
          linear-gradient(135deg, #f8fafc 0%, #eef2f7 100%);
        color: #111827;
        display: flex;
        font-family: Inter, Arial, sans-serif;
        justify-content: center;
        margin: 0;
        min-height: 100vh;
        padding: 24px;
      }

      .print-loading {
        align-items: center;
        background: rgba(255, 255, 255, 0.92);
        border: 1px solid rgba(148, 163, 184, 0.35);
        border-radius: 16px;
        box-shadow: 0 24px 70px rgba(15, 23, 42, 0.14);
        display: flex;
        flex-direction: column;
        gap: 14px;
        max-width: 360px;
        padding: 34px 32px;
        text-align: center;
        width: 100%;
      }

      .title {
        font-size: 18px;
        font-weight: 700;
        letter-spacing: 0;
      }

      .message {
        color: #64748b;
        font-size: 13px;
        line-height: 1.5;
      }

      .progress {
        background: #e5e7eb;
        border-radius: 999px;
        height: 6px;
        margin-top: 6px;
        overflow: hidden;
        width: 100%;
      }

      .progress span {
        animation: progress 1.25s ease-in-out infinite;
        background: linear-gradient(90deg, #2563eb, #14b8a6);
        border-radius: inherit;
        display: block;
        height: 100%;
        width: 42%;
      }

      @keyframes progress {
        0% {
          transform: translateX(-110%);
        }

        100% {
          transform: translateX(250%);
        }
      }
    </style>
  </head>
  <body>
    <div class="print-loading">
      <div class="title">Preparing PDF</div>
      <div class="message">${escapeHtml(
        title
      )} is being generated. This window will update automatically.</div>
      <div class="progress"><span></span></div>
    </div>
  </body>
</html>`;

const showPrintLoading = (popup, title) => {
  if (!popup || popup.closed) return;

  try {
    popup.document.open();
    popup.document.write(getPrintLoadingHtml(title));
    popup.document.close();
  } catch (error) {
    console.log(error);
  }
};

export const getBlobErrorMessage = async (error, fallback) => {
  const responseData = error?.response?.data;

  if (responseData instanceof Blob) {
    try {
      const errorText = await responseData.text();
      const errorJson = JSON.parse(errorText);

      return (
        errorJson?.message ||
        errorJson?.errors?.jvnumber?.[0] ||
        errorJson?.errors?.brcode?.[0] ||
        fallback
      );
    } catch (e) {
      return fallback;
    }
  }

  return error?.response?.data?.message || fallback;
};

export const usePrintPopup = ({ danger }) => {
  const openPrintWindow = (title, features) => {
    const popup = window.open("about:blank", title, features);

    if (!popup || popup.closed || typeof popup.closed === "undefined") {
      danger(
        "Popup was blocked! Please allow popups to be able to see printouts for this system."
      );

      return null;
    }

    showPrintLoading(popup, title);

    return popup;
  };

  const showPrintWindow = (popup, title, url) => {
    if (popup && !popup.closed) {
      popup.location.href = url;
      return;
    }

    printPopUp(title, url);
  };

  const showPrintError = async (popup, error, fallback) => {
    const status = error?.response?.status;
    const message = await getBlobErrorMessage(
      error,
      status ? `${fallback} [HTTP ${status}]` : fallback
    );

    if (popup && !popup.closed) {
      popup.document.body.innerHTML = `<pre style="font-family: Arial, sans-serif; white-space: pre-wrap;">${escapeHtml(
        message
      )}</pre>`;
    }

    return message;
  };

  return {
    getBlobErrorMessage,
    openPrintWindow,
    showPrintError,
    showPrintWindow,
  };
};
