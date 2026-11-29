// GANTI URL DI BAWAH INI DENGAN URL MODEL TEACHABLE MACHINE ANDA
const MODEL_URL = "https://teachablemachine.withgoogle.com/models/53RTkPHbC/";

let model, webcamStream;
let isPhotoMode = false;

const ciriRumputLaut = {
    "Cottonii Basah": "Ciri Visual: Talus bercabang relatif tebal, tampak segar, lentur karena kandungan air tinggi, dan permukaan licin.",
    "Cottonii Kering": "Ciri Visual: Talus mengalami penyusutan ukuran, tekstur kaku/keras, dan warna berubah lebih gelap atau keputihan (garam).",
    "Spinosum Basah": "Ciri Visual: Percabangan talus tampak lebih runcing/berduri, tekstur lunak-lentur dan segar.",
    "Spinosum Kering": "Ciri Visual: Percabangan runcing menyusut, tekstur kaku dan lebih rapuh dibandingkan kondisi basah."
};

async function initCamera() {
    const video = document.getElementById("webcam");
    const canvas = document.getElementById("snapshot");
    const btnCapture = document.getElementById("btnCapture");
    const hasilKelas = document.getElementById("hasilKelas");

    if (isPhotoMode) {
        canvas.style.display = "none";
        video.style.display = "block";
        btnCapture.innerText = "Foto & Analisis";
        isPhotoMode = false;
        return;
    }

    try {
        hasilKelas.innerText = "Memuat AI & Kamera...";
        
        if (!MODEL_URL.includes("ISI_DENGAN_ID")) {
            model = await tmImage.load(MODEL_URL + "model.json", MODEL_URL + "metadata.json");
        }

        webcamStream = await navigator.mediaDevices.getUserMedia({
            video: { facingMode: "environment" },
            audio: false
        });
        video.srcObject = webcamStream;

        btnCapture.disabled = false;
        document.getElementById("btnStart").innerText = "Kamera Aktif";
        hasilKelas.innerText = "Siap Memotret";
    } catch (err) {
        alert("Gagal mengakses kamera. Pastikan izin kamera aktif dan dibuka via HTTPS/Localhost.");
        console.error(err);
    }
}

async function captureAndPredict() {
    const video = document.getElementById("webcam");
    const canvas = document.getElementById("snapshot");
    const ctx = canvas.getContext("2d");

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    video.style.display = "none";
    canvas.style.display = "block";
    isPhotoMode = true;
    document.getElementById("btnStart").innerText = "Foto Ulang";

    if (model) {
        const predictions = await model.predict(canvas);
        predictions.sort((a, b) => b.probability - a.probability);
        const terbaik = predictions[0];
        const persen = (terbaik.probability * 100).toFixed(1);

        tampilkanHasil(terbaik.className, persen);
    } else {
        analisisWarnaSederhana(ctx, canvas.width, canvas.height);
    }
}

function analisisWarnaSederhana(ctx, w, h) {
    const imgData = ctx.getImageData(w * 0.25, h * 0.25, w * 0.5, h * 0.5).data;
    let r = 0, g = 0, b = 0, count = 0;
    for (let i = 0; i < imgData.length; i += 4) {
        r += imgData[i]; g += imgData[i+1]; b += imgData[i+2];
        count++;
    }
    r = Math.round(r / count); g = Math.round(g / count); b = Math.round(b / count);
    const kecerahan = (r + g + b) / 3;

    const kondisi = kecerahan > 135 ? "Kering" : "Basah";
    const estimasi = `Terdeteksi Kondisi ${kondisi} (RGB: ${r},${g},${b})`;
    
    document.getElementById("hasilKelas").innerText = estimasi;
    document.getElementById("confidenceBar").style.width = "70%";
    document.getElementById("deskripsiCiri").innerHTML = 
        `<b>Catatan:</b> Masukkan URL model Teachable Machine di dalam file script.js agar AI dapat membedakan jenis <b>Cottonii</b> dan <b>Spinosum</b> secara otomatis.`;
}

function tampilkanHasil(namaKelas, persen) {
    document.getElementById("hasilKelas").innerText = `${namaKelas} (${persen}%)`;
    document.getElementById("confidenceBar").style.width = `${persen}%`;
    document.getElementById("deskripsiCiri").innerText = 
        ciriRumputLaut[namaKelas] || "Karakteristik visual terdeteksi berdasarkan sampel pelatihan.";
}