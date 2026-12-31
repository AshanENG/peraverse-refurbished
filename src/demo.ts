import { organizerBase } from "./services";
export async function api(
  path: string,
  method = "GET",
  data?: unknown,
  visitor = false,
) {
  const token = sessionStorage.getItem(visitor ? "visitorToken" : "authToken");
  const response = await fetch(organizerBase + "/api/" + path, {
    method,
    headers: {
      Authorization: "Bearer " + (token || ""),
      ...(method === "GET" ? {} : { "Content-Type": "application/json" }),
    },
    body: method === "GET" ? undefined : JSON.stringify(data || {}),
  });
  if (!response.ok)
    throw Error(
      (await response.json().catch(() => ({}))).error ||
        "Request failed. Try again.",
    );
  if (response.status === 204) return null;
  return response.headers.get("content-type")?.includes("application/json")
    ? response.json()
    : response.blob();
}
