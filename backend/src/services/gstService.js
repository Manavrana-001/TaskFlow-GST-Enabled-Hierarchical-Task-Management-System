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
  const response = await gstApi.get(
    `/gstin/${gstin}?include=profile`
  );

  return response.data;
}
