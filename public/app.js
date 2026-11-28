const form = document.querySelector("#download-form");
const urlInput = document.querySelector("#url");
const submitButton = document.querySelector("#submit-button");
const status = document.querySelector("#status");

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("/sw.js").catch(() => {});
  });
}

form.addEventListener("submit", async event => {
  event.preventDefault();

  submitButton.disabled = true;
  submitButton.textContent = "جاري التنزيل...";
  status.className = "status";
  status.textContent = "يجري تجهيز الملف، قد يستغرق ذلك دقيقة...";

  try {
    const response = await fetch("/api/download", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ url: urlInput.value.trim() })
    });
    const data = await response.json();

    if (!response.ok) throw new Error(data.error || "تعذر التنزيل");

    status.className = "status success";
    status.innerHTML = `تم تجهيز الملف — <a href="${data.downloadUrl}" download="${data.fileName}">اضغط هنا للتنزيل</a>`;
  } catch (error) {
    status.className = "status error";
    status.textContent = error.message;
  } finally {
    submitButton.disabled = false;
    submitButton.textContent = "تنزيل";
  }
});
