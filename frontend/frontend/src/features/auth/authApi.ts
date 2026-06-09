import { api, setAuthToken, clearAuthToken } from "../../services/api";

/* =========================
   SIGN IN
   ========================= */
export function signin(data: { email: string; password: string }) {
    return api.post("/auth/signin", data).then((res) => {
        // ✅ backend retourne "token"
        setAuthToken(res.data.token);

        return res;
    });
}

/* =========================
   CURRENT USER
   ========================= */
export function getMe() {
    return api.get("/auth/me");
}

/* =========================
   FORGOT PASSWORD
   ========================= */
export function forgotPassword(email: string) {
    return api.post("/auth/forgot-password", { email });
}

/* =========================
   CHANGE PASSWORD BY CODE
   ========================= */
export function changePasswordByCode(data: {
    email: string;
    code: string;
    newPassword: string;
}) {
    return api.post("/auth/change-password-by-code", data);
}

/* =========================
   LOGOUT
   ========================= */
export function logout() {
    clearAuthToken();
}