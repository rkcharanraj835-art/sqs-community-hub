import { createContext, useEffect, useRef, useState } from "react";
import { supabase, supabaseConfigured } from "../lib/supabase";
import { createProfile, getProfile } from "../features/profile/services/profileService";

const AuthContext = createContext(null);
export default AuthContext;

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [profileLoading, setProfileLoading] = useState(true);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState("");
  const profileRequest = useRef(0);

  const refreshUser = async () => {
    if (!supabaseConfigured) return null;

    const { data, error } = await supabase.auth.getSession();
    if (error) throw error;

    const currentUser = data.session?.user ?? null;
    setUser(currentUser);
    if (!currentUser) {
      setProfile(null);
      setProfileLoading(false);
      return null;
    }

    setProfileLoading(true);
    try {
      let currentProfile = await getProfile(currentUser.id);
      if (!currentProfile) {
        await createProfile(currentUser);
        currentProfile = await getProfile(currentUser.id);
      }
      setProfile(currentProfile);
      return currentProfile;
    } finally {
      setProfileLoading(false);
    }
  };

  useEffect(() => {
    if (!supabaseConfigured) {
      setAuthError("Member sign-in is not configured for this deployment.");
      setLoading(false);
      return undefined;
    }

    let active = true;

    const loadProfile = async (currentUser, requestId) => {
      if (!currentUser) {
        if (active && requestId === profileRequest.current) {
          setProfile(null);
          setProfileLoading(false);
        }
        return;
      }

      try {
        let currentProfile = await getProfile(currentUser.id);
        if (!currentProfile) {
          await createProfile(currentUser);
          currentProfile = await getProfile(currentUser.id);
        }

        if (active && requestId === profileRequest.current) {
          setProfile(currentProfile);
          setAuthError("");
        }
      } catch (error) {
        console.error("Unable to load the signed-in member profile.", error);
        if (active && requestId === profileRequest.current) {
          setProfile(null);
          setAuthError("Your account is signed in, but its profile could not be loaded.");
        }
      } finally {
        if (active && requestId === profileRequest.current) setProfileLoading(false);
      }
    };

    const applySession = (session) => {
      const currentUser = session?.user ?? null;
      const requestId = ++profileRequest.current;
      setUser(currentUser);
      setProfileLoading(Boolean(currentUser));
      setAuthError("");
      void loadProfile(currentUser, requestId);
    };

    const { data: authListener } = supabase.auth.onAuthStateChange((_event, session) => {
      // Defer profile requests until the auth callback releases Supabase's lock.
      window.setTimeout(() => {
        if (active) applySession(session);
      }, 0);
    });

    supabase.auth.getSession()
      .then(({ data, error }) => {
        if (error) throw error;
        if (active) {
          applySession(data.session);
          setLoading(false);
        }
      })
      .catch((error) => {
        console.error("Unable to restore the member session.", error);
        if (active) {
          setUser(null);
          setProfile(null);
          setAuthError("Member sign-in could not be checked. Refresh the page to try again.");
          setLoading(false);
        }
      });

    return () => {
      active = false;
      authListener.subscription.unsubscribe();
    };
  }, []);

  return (
    <AuthContext.Provider
      value={{ user, profile, loading, profileLoading, authError, refreshUser, setProfile }}
    >
      {children}
    </AuthContext.Provider>
  );
}
