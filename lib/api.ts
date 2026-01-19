import wretch, { Wretch, WretchError } from "wretch";
import { AuthActions } from "./auth";
import { router } from "expo-router";

const { handleJWTRefresh, storeToken, getToken } = AuthActions();

let isRedirecting = false;

export const api = async () => {
    const token = await getToken("access");

    return wretch("https://app.doneright.co.nz")
        .auth(token ? `Bearer ${token}` : "")
        .catcher(401, async (error: WretchError, request: Wretch) => {
            console.error("401 Unauthorized: Attempting token refresh...");

            try {
                const refresh = await getToken("refresh");
                if (!refresh) {
                    console.error("No refresh token. Redirecting to login.");
                    if (!isRedirecting) {
                        isRedirecting = true;
                        router.replace("/(auth)/login");
                    }
                    throw error;
                }

                const response = await handleJWTRefresh();
                const { access } = await response.json() as { access: string };
                
                await storeToken(access, "access");
                
                return request
                    .auth(`Bearer ${access}`)
                    .fetch()
                    .unauthorized(() => {
                        console.error("Unauthorized after refresh.");
                        if (!isRedirecting) {
                            isRedirecting = true;
                            router.replace("/(auth)/login");
                        }
                    })
                    .json();

            } catch (err) {
                 console.error("Token refresh failed", err);
                 if (!isRedirecting) {
                     isRedirecting = true;
                     router.replace("/(auth)/login");
                 }
                 throw err;
            }
        });
};

export const fetcher = async (url: string) => {
    return (await api()).get(url).json();
};

export const poster = async (url: string, body: any) => {
    // Use native fetch to ensure FormData is handled correctly in React Native
    const token = await getToken("access");
    const headers: any = {};
    
    if (token) {
        headers["Authorization"] = `Bearer ${token}`;
    }
    
    // Do NOT set Content-Type for FormData, functionality relies on browser/network stack setting boundary
    
    const response = await fetch(url, {
        method: 'POST',
        headers: headers,
        body: body
    });

    if (!response.ok) {
        // Handle non-200, potentially throw or return error
        const text = await response.text();
        throw new Error(`Request failed with status ${response.status}: ${text}`);
    }

    return await response.json();
};
