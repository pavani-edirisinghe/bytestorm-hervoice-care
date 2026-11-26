import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { useTranslation } from "react-i18next";
import { Navigate, useLocation } from "react-router-dom";
import {
  apiLangToUi,
  type ApiAuthUser,
  type ApiLanguageCode,
  type ApiPatientProfile,
  type AuthSessionResponse,
} from "@hervoice/shared";
import { changeAppLanguage } from "../i18n/config";
import { patientApi, setOnUnauthorizedHandler } from "../services/patientApi";

interface AuthContextValue {
  loading: boolean;
  user: ApiAuthUser | null;
  patientProfile: ApiPatientProfile | null;
  sessionExpiredMessage: string | null;
  clearSessionExpiredMessage: () => void;
  refreshSession: () => Promise<AuthSessionResponse | null>;
  loginPatient: (identifier: string, password: string) => Promise<AuthSessionResponse>;
  registerPatient: (payload: {
    fullName: string;
    email?: string;
    phone?: string;
    password: string;
    preferredLanguage?: ApiLanguageCode;
    verificationChannel?: "EMAIL" | "PHONE";
  }) => Promise<{
    requiresVerification: boolean;
    channel: "EMAIL" | "PHONE";
    identifier: string;
    message: string;
    devVerificationCode?: string;
  }>;
  verifyPatient: (identifier: string, code: string) => Promise<AuthSessionResponse>;
  logout: () => Promise<void>;
  setPatientProfileLocal: (profile: ApiPatientProfile | null) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const { t } = useTranslation();
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<ApiAuthUser | null>(null);
  const [patientProfile, setPatientProfile] = useState<ApiPatientProfile | null>(null);
  const [sessionExpiredMessage, setSessionExpiredMessage] = useState<string | null>(null);

  const applySession = useCallback((res: AuthSessionResponse | null) => {
    if (!res?.user || res.user.role !== "PATIENT") {
      setUser(null);
      setPatientProfile(null);
      return;
    }
    setUser(res.user);
    setPatientProfile(res.patientProfile ?? null);
    setSessionExpiredMessage(null);
    if (res.patientProfile?.preferences?.preferredLanguage) {
      changeAppLanguage(apiLangToUi(res.patientProfile.preferences.preferredLanguage));
    }
  }, []);

  const refreshSession = useCallback(async () => {
    try {
      const res = await patientApi.getMe();
      applySession(res);
      return res;
    } catch {
      applySession(null);
      return null;
    } finally {
      setLoading(false);
    }
  }, [applySession]);

  useEffect(() => {
    setOnUnauthorizedHandler(() => {
      setUser(null);
      setPatientProfile(null);
      setSessionExpiredMessage(t("common.sessionExpired"));
    });
    void refreshSession();
    return () => setOnUnauthorizedHandler(null);
  }, [refreshSession, t]);

  const loginPatient = async (identifier: string, password: string) => {
    const res = await patientApi.loginPatient(identifier, password);
    applySession(res);
    return res;
  };

  const registerPatient = async (payload: {
    fullName: string;
    email?: string;
    phone?: string;
    password: string;
    preferredLanguage?: ApiLanguageCode;
    verificationChannel?: "EMAIL" | "PHONE";
  }) => {
    return patientApi.registerPatient(payload);
  };

  const verifyPatient = async (identifier: string, code: string) => {
    const res = await patientApi.verifyPatient(identifier, code);
    applySession(res);
    return res;
  };

  const logout = async () => {
    await patientApi.logout();
    applySession(null);
  };

  return (
    <AuthContext.Provider
      value={{
        loading,
        user,
        patientProfile,
        sessionExpiredMessage,
        clearSessionExpiredMessage: () => setSessionExpiredMessage(null),
        refreshSession,
        loginPatient,
        registerPatient,
        verifyPatient,
        logout,
        setPatientProfileLocal: setPatientProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}

export function RequirePatientAuth({
  children,
  allowGuest = false,
}: {
  children: ReactNode;
  allowGuest?: boolean;
}) {
  const { loading, user } = useAuth();
  const { t } = useTranslation();
  const location = useLocation();
  const isGuest =
    typeof window !== "undefined" &&
    window.sessionStorage.getItem("hervoice_guest_mode") === "1";

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#fcfdf9] text-[#103b34] text-sm font-medium">
        {t("common.checkingSessionPatient")}
      </div>
    );
  }

  if (user?.role === "PATIENT" || (allowGuest && isGuest)) {
    return <>{children}</>;
  }

  return (
    <Navigate
      to="/patient/auth?tab=signin"
      replace
      state={{ from: location.pathname }}
    />
  );
}
