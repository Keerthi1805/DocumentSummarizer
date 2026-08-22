const API_BASE = import.meta.env.VITE_API_BASE_URL || '/api';

export async function summarizeDocument(file, length) {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('length', length);

  const response = await fetch(`${API_BASE}/summarize`, {
    method: 'POST',
    body: formData,
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.error || 'Something went wrong while summarizing this document.');
  }

  return data;
}
