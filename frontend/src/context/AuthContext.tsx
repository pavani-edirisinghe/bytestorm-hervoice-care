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
  type ApiAdminProfile,
  type ApiAuthUser,
  type ApiDoctorProfile,
  type AuthSessionResponse,
} from "@hervoice/shared";
import { changeAppLanguage } from "../i18n/config";
import { doctorAdminApi, setOnUnauthorizedHandler } from "../services/doctorAdminApi";

interface AuthContextValue {
  loading: boolean;
  user: ApiAuthUser | null;
  doctorProfile: ApiDoctorProfile | null;
  adminProfile: ApiAdminProfile | null;
  sessionExpiredMessage: string | null;
  clearSessionExpiredMessage: () => void;
  refreshSession: () => Promise<AuthSessionResponse | null>;
  loginDoctor: (identifier: string, password: string) => Promise<AuthSessionResponse>;
  loginClinicAdmin: (
    identifier: string,
    password: string,
  ) => Promise<AuthSessionResponse>;
  logout: () => Promise<void>;
  setDoctorProfileLocal: (profile: ApiDoctorProfile | null) => void;
  setAdminProfileLocal: (profile: ApiAdminProfile | null) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const { t } = useTranslation();
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<ApiAuthUser | null>(null);
  const [doctorProfile, setDoctorProfile] = useState<ApiDoctorProfile | null>(null);
  const [adminProfile, setAdminProfile] = useState<ApiAdminProfile | null>(null);
  const [sessionExpiredMessage, setSessionExpiredMessage] = useState<string | null>(
    null,
  );

  const applySession = useCallback((res: AuthSessionResponse | null) => {
    if (
      !res?.user ||
      (res.user.role !== "DOCTOR" && res.user.role !== "CLINIC_ADMIN")
    ) {
      setUser(null);
      setDoctorProfile(null);
      setAdminProfile(null);
      return;
    }

    setUser(res.user);
    setDoctorProfile(res.doctorProfile ?? null);
    setAdminProfile(res.adminProfile ?? null);
    setSessionExpiredMessage(null);

    if (res.user.role === "DOCTOR" && res.doctorProfile?.preferredLanguage) {
      changeAppLanguage(apiLangToUi(res.doctorProfile.preferredLanguage));
    } else if (
      res.user.role === "CLINIC_ADMIN" &&
      res.adminProfile?.preferredLanguage
    ) {
      changeAppLanguage(apiLangToUi(res.adminProfile.preferredLanguage));
    }
  }, []);

  const refreshSession = useCallback(async () => {
    try {
      const res = await doctorAdminApi.getMe();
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
      setDoctorProfile(null);
      setAdminProfile(null);
      setSessionExpiredMessage(t("common.sessionExpired"));
    });
    void refreshSession();
    return () => setOnUnauthorizedHandler(null);
  }, [refreshSession, t]);

  const loginDoctor = async (identifier: string, password: string) => {
    const res = await doctorAdminApi.loginDoctor(identifier, password);
    applySession(res);
    return res;
  };

  const loginClinicAdmin = async (identifier: string, password: string) => {
    const res = await doctorAdminApi.loginClinicAdmin(identifier, password);
    applySession(res);
    return res;
  };

  const logout = async () => {
    await doctorAdminApi.logout();
    applySession(null);
  };

  return (
    <AuthContext.Provider
      value={{
        loading,
        user,
        doctorProfile,
        adminProfile,
        sessionExpiredMessage,
        clearSessionExpiredMessage: () => setSessionExpiredMessage(null),
        refreshSession,
        loginDoctor,
        loginClinicAdmin,
        logout,
        setDoctorProfileLocal: setDoctorProfile,
        setAdminProfileLocal: setAdminProfile,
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

export function RequireDoctorAuth({ children }: { children: ReactNode }) {
  const { loading, user } = useAuth();
  const { t } = useTranslation();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f6f9f4] text-[#103b34] text-sm font-medium">
        {t("common.checkingSessionDoctor")}
      </div>
    );
  }

  if (user?.role !== "DOCTOR") {
    return (
      <Navigate
        to="/doctor/sign-in"
        replace
        state={{ from: `${location.pathname}${location.search}` }}
      />
    );
  }

  return <>{children}</>;
}

export function RequireAdminAuth({ children }: { children: ReactNode }) {
  const { loading, user } = useAuth();
  const { t } = useTranslation();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f6f9f4] text-[#103b34] text-sm font-medium">
        {t("common.checkingSessionAdmin")}
      </div>
    );
  }

  if (user?.role !== "CLINIC_ADMIN") {
    return (
      <Navigate
        to="/admin/sign-in"
        replace
        state={{ from: `${location.pathname}${location.search}` }}
      />
    );
  }

  return <>{children}</>;
}
