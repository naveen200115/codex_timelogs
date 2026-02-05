const form = document.querySelector("#time-log-form");
const statusEl = document.querySelector("#status");
const downloadEl = document.querySelector("#download");

function setStatus(message, type) {
  statusEl.textContent = message;
  statusEl.className = `status ${type || ""}`.trim();
}

function setDownloadLink(csvContent, filename) {
  if (!csvContent) {
    downloadEl.innerHTML = "";
    return;
  }
  const blob = new Blob([csvContent], { type: "text/csv" });
  const url = URL.createObjectURL(blob);
  downloadEl.innerHTML = `Download your CSV copy: <a href="${url}" download="${filename}">Download CSV</a>`;
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  setStatus("Submitting time log...", "");
  downloadEl.innerHTML = "";

  const formData = new FormData(form);
  const payload = Object.fromEntries(formData.entries());

  const submitButton = form.querySelector("button[type='submit']");
  submitButton.disabled = true;

  try {
    const response = await fetch("/api/timelog", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(payload)
    });

    const data = await response.json();

    if (!response.ok) {
      const errorMessage = data.error || "Submission failed.";
      setStatus(errorMessage, "error");
      if (data.missing) {
        setStatus(`${errorMessage} Missing: ${data.missing.join(", ")}`, "error");
      }
      return;
    }

    setStatus(data.message, "success");
    setDownloadLink(data.csv, data.filename);
    form.reset();
  } catch (error) {
    setStatus("Something went wrong. Please try again.", "error");
  } finally {
    submitButton.disabled = false;
  }
});
