// const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL;

// if (!API_BASE_URL) {
//     throw new Error("NEXT_PUBLIC_API_BASE_URL is not configured");
// }

// export async function apiRequest<T>(
//     endpoint: string,
//     options: RequestInit = {}
// ): Promise<T> {
//     const isFormData = options.body instanceof FormData;

//     const response = await fetch(`${API_BASE_URL}${endpoint}`, {
//         ...options, credentials: "include", headers: {
//             ...(isFormData ? {} : { "Content-Type": "application/json" }),
//             ...options.headers,
//         },
//     });

//     if (!response.ok) {
//         const errorMessage = await response.text();
//         throw new Error(
//             errorMessage || `API request failed: ${response.status}`
//         );
//     }

//     if (response.status == 204) {
//         return undefined as T;
//     }

//     return response.json() as Promise<T>;
// }





// const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL;

const API_BASE_URL = "/backend-api";

if (!API_BASE_URL) {
  throw new Error("BACKEND_API_URL is not configured.");
}

export async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const isFormData = options.body instanceof FormData;

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    credentials: options.credentials ?? "include",
    signal: options.signal,
    headers: {
      ...(isFormData ? {} : { "Content-Type": "application/json" }),
      ...options.headers,
    },
  });

  if (!response.ok) {
    const errorMessage = await response.text();
    throw new Error(
      errorMessage || `API request failed: ${response.status}`
    );
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return response.json() as Promise<T>;
}
