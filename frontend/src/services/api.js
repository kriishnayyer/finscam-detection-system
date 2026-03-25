const API_BASE_URL = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

async function handleResponse(response) {
  if (!response.ok) {
    const contentType = response.headers.get("content-type") || "";
    const payload = contentType.includes("application/json")
      ? await response.json()
      : await response.text();
    throw new Error(payload.detail || payload || "Request failed");
  }

  if (response.status === 204) {
    return null;
  }

  return response.json();
}

export const api = {
  async analyzeTranscript(payload) {
    const response = await fetch(`${API_BASE_URL}/analyze`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });
    return handleResponse(response);
  },

  async transcribeChunk(blob, chunkIndex = 0, language = "") {
    const formData = new FormData();
    formData.append("file", blob, `chunk-${chunkIndex}.webm`);
    formData.append("chunk_index", String(chunkIndex));
    if (language) {
      formData.append("language", language);
    }

    const response = await fetch(`${API_BASE_URL}/transcribe`, {
      method: "POST",
      body: formData,
    });
    return handleResponse(response);
  },

  async processAudio(file, source = "upload", language = "") {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("source", source);
    formData.append("save_case", "true");
    if (language) {
      formData.append("language", language);
    }

    const response = await fetch(`${API_BASE_URL}/process-audio`, {
      method: "POST",
      body: formData,
    });
    return handleResponse(response);
  },

  async getStats() {
    const response = await fetch(`${API_BASE_URL}/stats`);
    return handleResponse(response);
  },

  async getCases(limit = 25) {
    const response = await fetch(`${API_BASE_URL}/cases?limit=${limit}`);
    return handleResponse(response);
  },

  async getCase(caseId) {
    const response = await fetch(`${API_BASE_URL}/cases/${caseId}`);
    return handleResponse(response);
  },

  async getDemoScenarios() {
    const response = await fetch(`${API_BASE_URL}/demo-scenarios`);
    return handleResponse(response);
  },

  async downloadCasesCsv() {
    const response = await fetch(`${API_BASE_URL}/cases/export`);
    if (!response.ok) {
      throw new Error("Failed to download case export");
    }
    return response.blob();
  },
};

