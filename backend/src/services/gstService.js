import axios from 'axios';

const gstApi = axios.create({
    baseURL : "https://www.gstinapi.in/v1",
    headers: {
    "x-api-key": process.env.GSTIN_API_KEY,
    "Content-Type": "application/json",
  },
  timeout: 15000,
}
);

export async function fetchGSTDetails(gstin) {
  try {
    const response = await gstApi.get(`/gstin/${gstin}?include=profile`);
    return response.data;
  } catch (error) {
    const providerStatus = error.response?.status;
    const providerMessage = error.response?.data?.error || error.response?.data?.message;
    console.error("GST provider request failed", {
      status: providerStatus || null,
      code: error.code || null,
      message: providerMessage || error.message,
    });

    if (providerStatus === 401 || providerStatus === 403) {
      const configError = new Error("GST verification API key is invalid or not authorized. Check GSTIN_API_KEY in the backend deployment environment.");
      configError.status = 503;
      throw configError;
    }
    if (providerStatus === 402) {
      const creditsError = new Error("GST verification provider has no available lookup credits.");
      creditsError.status = 503;
      throw creditsError;
    }
    if (providerStatus === 429) {
      const limitError = new Error("GST verification provider is rate limiting requests. Please try again shortly.");
      limitError.status = 503;
      throw limitError;
    }
    if (providerStatus === 404) {
      const notFoundError = new Error("This GSTIN was not found in the GST database. Check the number and try again.");
      notFoundError.status = 400;
      throw notFoundError;
    }
    if (providerStatus === 400) {
      const invalidGstinError = new Error(providerMessage || "The GST provider rejected this GSTIN. Check the number and try again.");
      invalidGstinError.status = 400;
      throw invalidGstinError;
    }
    const upstreamError = new Error("GST verification provider is temporarily unavailable. Please try again shortly.");
    upstreamError.status = 502;
    throw upstreamError;
  }
}
