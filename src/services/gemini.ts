import { GoogleGenerativeAI } from "@google/generative-ai";

/**
 * ==============================================================================
 * GEMINI API KEY CONFIGURATION
 * ==============================================================================
 * 
 * PASTE GEMINI API KEY SINI:
 */
const MANUAL_API_KEY = "AIzaSyC4B19bgO36d4q-xGSknchC91jKoPxkPAg";
/**
 * ==============================================================================
 */

// Safe fallback to platform injected environment variable so the app runs smoothly in preview
const apiKey = MANUAL_API_KEY || ((import.meta as any).env?.VITE_GEMINI_API_KEY) || "";

// We will try in sequence to fallback to available models if the user's API Key doesn't support gemini-1.5-flash
const MODELS_TO_TRY = [
  "gemini-1.5-flash",
  "gemini-1.5-flash-latest",
  "gemini-2.5-flash",
  "gemini-3.5-flash",
  "gemini-2.5-flash-image",
  "gemini-2.0-flash",
  "gemini-1.5-pro"
];

const getGenAIInstance = () => {
  if (!apiKey) {
    throw new Error(
      "Gemini API Key tidak terkonfigurasi. Silakan tempel API Key Anda di file 'src/services/gemini.ts' pada variabel MANUAL_API_KEY."
    );
  }
  return new GoogleGenerativeAI(apiKey);
};

/**
 * Helper to execute generation with sequence of fallback models
 */
async function generateContentWithFallback(
  callFn: (model: any) => Promise<any>
): Promise<string> {
  const genAI = getGenAIInstance();
  let lastError: any = null;

  for (const modelName of MODELS_TO_TRY) {
    try {
      console.log(`Mengusahakan pemanggilan AI dengan model: ${modelName}`);
      const model = genAI.getGenerativeModel({ model: modelName });
      const result = await callFn(model);
      const text = result.response.text();
      if (text) {
        console.log(`Berhasil menggunakan model: ${modelName}`);
        return text;
      }
    } catch (err: any) {
      console.warn(`Model ${modelName} gagal:`, err);
      lastError = err;

      // If it's a specific user-error / setup-error (e.g., API key missing entirely), bubble up
      if (err.message && err.message.includes("API Key tidak terkonfigurasi")) {
        throw err;
      }
    }
  }

  // If all models failed, provide a clean combined error
  const printableError = lastError?.message || String(lastError);
  throw new Error(
    `Gagal memproses dengan Gemini AI (Seluruh model pencoba gagal).\n\nDetail Kesalahan Terakhir:\n${printableError}\n\nSaran: Pastikan API Key yang Anda masukkan valid dan memiliki kuota/akses ke model Gemini di Google AI Studio.`
  );
}

/**
 * INSTRUKSI 4.2: Executive SitRep Generator
 * Fungsi menerima array insiden (ForensicReport) dan merangkumnya menjadi 
 * Executive Situation Report mingguan sepanjang 2 paragraf dengan nada profesional & mendesak.
 */
export async function generateSitRep(incidentData: any[]): Promise<string> {
  try {
    // Format the incident reports as a concise text list to send to Gemini
    const formattedIncidents = incidentData.map((rep, idx) => {
      return `${idx + 1}. Case ID: ${rep.caseId} | Tanggal: ${rep.timestamp || rep.date} | Tool: ${rep.toolUsed} | Severity: ${rep.severity} | Status: ${rep.status}\n   Deskripsi: ${rep.description || 'Tidak ada deskripsi'}\n   Analisis Forensik: ${rep.analysisResult || 'N/A'}`;
    }).join("\n");

    const prompt = `Anda adalah seorang Chief Information Security Officer (CISO) senior di terminal komando CLI.
Berikut adalah daftar kasus insiden keamanan siber (Forensic Reports) yang terjadi di komando Blue Team regional kami:

${formattedIncidents}

ATURAN FORMATTING WAJIB (STRICT RAW CLI TEXT):
1. DILARANG KERAS menggunakan simbol Markdown apapun (seperti bintang/asterisk, hashtag, underscore, tabel, atau cetak tebal/miring). Teks harus 100% plain text polos.
2. JANGAN MENGELUH ATAU MENYEBUTKAN JIKA DATA DESKRIPSI KOSONG. Jika deskripsi minim, sintesiskan dan elaborasi sendiri dampak bisnisnya berdasarkan kombinasi tingkat 'Severity' dan 'Tool'.
3. Gunakan angka dan kurung siku untuk judul bagian, contoh: [1] RINGKASAN EKSEKUTIF TERPADU.
4. Gunakan tanda strip (-) murni untuk list/poin.

Tugas Anda:
Tulis "Executive Situation Report (SitRep)" yang PANJANG, KOMPREHENSIF, dan SANGAT MENDETAIL.
Gunakan nada yang sangat profesional, objektif, namun mendesak (urgent), yang ditujukan untuk direksi dan stakeholder eksekutif tingkat tinggi (Board of Directors).

Laporan HARUS mencakup 4 bagian berikut secara berurutan:

[1] RINGKASAN EKSEKUTIF TERPADU
(Bahas analisis situasi keseluruhan secara ekstensif, efisiensi tim, dan gambaran umum postur keamanan saat ini)

[2] METRIK DAN INTENSITAS ANCAMAN
(Bedah frekuensi serangan, severity tertinggi, dan elaborasi vektor ancaman utama berdasarkan 'Tool' yang digunakan)

[3] ANALISIS RISIKO BISNIS DAN DAMPAK STRATEGIS
(Jelaskan ancaman sistemik dan potensi dampaknya terhadap stabilitas operasi bisnis, kerugian finansial, atau kedaulatan digital regional secara meyakinkan)

[4] REKOMENDASI TAKTIS DAN AGENDA MITIGASI
(Berikan poin-poin langkah strategis mitigasi yang mendesak, seruan audit ledger forensik ke depan, serta penegasan status siaga tim)

Gunakan Bahasa Indonesia yang sangat formal, taktis, dan berbobot ala konsultan cybersecurity enterprise.`;

    return await generateContentWithFallback(async (model) => {
      return await model.generateContent(prompt);
    });
  } catch (error: any) {
    console.error("Error in generateSitRep:", error);
    throw error;
  }
}
