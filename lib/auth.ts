import wretch from "wretch";
import * as SecureStore from "expo-secure-store";
import { router } from "expo-router";

// Base API setup
const api = wretch("https://app.doneright.co.nz").accept("application/json");

export type AdminDetails = {
    [key: string]: any;
};

export type UserDetails = {
    [key: string]: any;
};

const storeSecret = async (secret: string) => {
    await SecureStore.setItemAsync("secret_id", secret);
};

const getSecret = async () => {
    return await SecureStore.getItemAsync("secret_id");
};



const storeSession = async (token: string, admin_id?: string) => {
    await SecureStore.setItemAsync("sessionid", token);
}

const storeAdmin = async (admin: AdminDetails) => {
    await SecureStore.setItemAsync("admin", JSON.stringify(admin));
}

const getAdmin = async (): Promise<AdminDetails | null> => {
    const adminData = await SecureStore.getItemAsync("admin");
    if (!adminData) return null;
    try {
        return JSON.parse(adminData);
    } catch (e) {
        console.error("Error parsing admin data", e);
        return null;
    }
};

const storeToken = async (token: string, type: "access" | "refresh") => {
    await SecureStore.setItemAsync(type + "Token", token);
};

const getToken = async (type: "access" | "refresh") => {
    return await SecureStore.getItemAsync(type + "Token");
};

const removeTokens = async () => {
    await SecureStore.deleteItemAsync("accessToken");
    await SecureStore.deleteItemAsync("refreshToken");
    await SecureStore.deleteItemAsync("admin");
    await SecureStore.deleteItemAsync("sessionid");
    await SecureStore.deleteItemAsync("user_permissions");
    await SecureStore.deleteItemAsync("secret_id");
    // Add other removals
};

const login = (email: string, password: string) => {
    return api.post({ username: email, password }, "/auth/jwt/create/");
};

const logout = async () => {
    const refreshToken = await getToken("refresh");
    if (refreshToken) {
        // We catch error in case backend fails, but we still clear local storage
        try {
            await api.post({ refresh: refreshToken }, "/auth/logout/");
        } catch(e) { console.log(e) }
    }
    await removeTokens();
    router.replace("/(auth)/login");
};

const handleJWTRefresh = async () => {
    const refreshToken = await getToken("refresh");
    return api.post({ refresh: refreshToken }, "/auth/jwt/refresh/");
};

const createSession = async (access_token: string) => {
    if (!access_token) throw new Error("Access token missing.");
    
    try {
        const formData = new FormData();
        formData.append("access_token", access_token);
        
        // Note: wretch needs specific handling for FormData or use fetch directly
        // React Native's FormData works with fetch. Wretch usually handles it if configured or using .body(formData)
        
        // Using fetch for simplicity with FormData in RN if wretch behaves oddly
        const response = await fetch("https://app.doneright.co.nz/auth/generate_session/", {
            method: 'POST',
            body: formData,
        });
        
        if (!response.ok) {
            router.replace('/(auth)/login');
            return;
        }
        
        const data = await response.json();
        console.log("DEBUG: generate_session response:", JSON.stringify(data, null, 2));
        
        if (data.sessionid) {
            await storeAdmin(data.admin[0]);
            await storeSession(data.sessionid);
            if (data.token) {
                await storeSecret(data.token);
            }
            return data;
        } else {
            router.replace('/(auth)/login');
            return;
        }
    } catch (error) {
        console.error("Error creating session:", error);
        router.replace('/(auth)/login');
        return;
    }
};

export const AuthActions = () => {
    return {
        login,
        logout,
        handleJWTRefresh,
        storeToken,
        getToken,
        createSession,
        storeSession,
        storeAdmin,
        getAdmin,
        removeTokens,
        getSecret,
    };
};
