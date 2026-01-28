// const BACKEND_URL = "http://localhost:8000/predict";
const BACKEND_URL = "https://a-laabid-pneumonia-detection-backend.hf.space/predict";

const predictBtn = document.getElementById("predictBtn");
const imageInput = document.getElementById("imageInput");
const loading = document.getElementById("loading");
const results = document.getElementById("results");
const imagePreview = document.getElementById("imagePreview");
const previewContainer = document.getElementById("previewContainer");
const uploadText = document.getElementById("uploadText");

/* ===============================
   IMAGE SELECTION HANDLER
================================ */
imageInput.addEventListener("change", () => {
    const file = imageInput.files[0];

    if (!file) return;

    // Show preview
    const reader = new FileReader();
    reader.onload = () => {
        imagePreview.src = reader.result;
        previewContainer.classList.remove("hidden");
    };
    reader.readAsDataURL(file);

    // Update UI
    uploadText.textContent = "✅ Image selected";
    predictBtn.disabled = false;
    results.classList.add("hidden");
});

/* ===============================
   PREDICTION HANDLER
================================ */
predictBtn.addEventListener("click", async () => {
    if (!imageInput.files.length) {
        alert("Please upload a chest X-ray image.");
        return;
    }

    const formData = new FormData();
    formData.append("file", imageInput.files[0]);

    loading.classList.remove("hidden");
    predictBtn.disabled = true;
    results.classList.add("hidden");

    try {
        const response = await fetch(BACKEND_URL, {
            method: "POST",
            body: formData
        });

        const data = await response.json();

        document.getElementById("svmClass").textContent =
            data.predictions.svm.class;
        document.getElementById("svmConf").textContent =
            `Confidence: ${(data.predictions.svm.confidence * 100).toFixed(1)}%`;
        document.getElementById("svmTime").textContent =
            `Inference time: ${data.predictions.svm.inference_time_ms.toFixed(2)} ms`;

        document.getElementById("cnnClass").textContent =
            data.predictions.cnn.class;
        document.getElementById("cnnConf").textContent =
            `Confidence: ${(data.predictions.cnn.confidence * 100).toFixed(1)}%`;
        document.getElementById("cnnTime").textContent =
            `Inference time: ${data.predictions.cnn.inference_time_ms.toFixed(2)} ms`;

        document.getElementById("consensus").textContent =
            data.consensus.agreement
                ? `✔ Consensus: ${data.consensus.predicted_class}`
                : `⚠️ Models disagree`;

        // document.getElementById("totalTime").textContent =
        //     `Total inference time: ${data.total_time_ms.toFixed(2)} ms`;

        results.classList.remove("hidden");

    } catch (err) {
        alert("❌ Error connecting to backend.");
        console.error(err);
    } finally {
        loading.classList.add("hidden");
        predictBtn.disabled = false;
    }
});
