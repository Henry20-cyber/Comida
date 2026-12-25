import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { supabase } from "../lib/supabase";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);

  const mountedRef = useRef(false);
  const generationRef = useRef(0);
  const verificationRef = useRef(null);

  const applySignedOut = useCallback(() => {
    generationRef.current += 1;
    verificationRef.current = null;
    setUser(null);
    setIsAdmin(false);
    setLoading(false);
  }, []);

  const verifyAdmin = useCallback(() => {
    const generation = generationRef.current;

    if (
      verificationRef.current &&
      verificationRef.current.generation === generation
    ) {
      return verificationRef.current.promise;
    }

    const promise = (async () => {
      try {
        const { data: userData, error: userError } =
          await supabase.auth.getUser();

        if (
          !mountedRef.current ||
          generation !== generationRef.current
        ) {
          return;
        }

        if (userError || !userData?.user) {
          setUser(null);
          setIsAdmin(false);
          return;
        }

        setUser(userData.user);

        const { data, error } = await supabase.rpc(
          "is_current_user_admin",
        );

        if (
          !mountedRef.current ||
          generation !== generationRef.current
        ) {
          return;
        }

        setIsAdmin(!error && data === true);
      } catch (error) {
        if (
          mountedRef.current &&
          generation === generationRef.current
        ) {
          setUser(null);
          setIsAdmin(false);
        }

        console.error("Administrator verification failed:", error);
      } finally {
        if (
          mountedRef.current &&
          generation === generationRef.current
        ) {
          setLoading(false);
        }
      }
    })();

    verificationRef.current = { generation, promise };

    promise.finally(() => {
      if (verificationRef.current?.promise === promise) {
        verificationRef.current = null;
      }
    });

    return promise;
  }, []);

  useEffect(() => {
    mountedRef.current = true;
    let initialEventHandled = false;

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (!mountedRef.current) return;

      if (event === "INITIAL_SESSION") {
        if (initialEventHandled) return;
        initialEventHandled = true;

        if (!session) {
          applySignedOut();
          return;
        }

        void verifyAdmin();
        return;
      }

      // Supabase can emit queued initialization events (such as SIGNED_IN)
      // before INITIAL_SESSION. INITIAL_SESSION is the single initial check.
      if (!initialEventHandled) return;

      if (event === "SIGNED_OUT") {
        applySignedOut();
        return;
      }

      if (event === "SIGNED_IN" || event === "USER_UPDATED") {
        void verifyAdmin();
      }
    });

    return () => {
      mountedRef.current = false;
      generationRef.current += 1;
      verificationRef.current = null;
      subscription.unsubscribe();
    };
  }, [applySignedOut, verifyAdmin]);

  async function login(email, password) {
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) throw error;

    await verifyAdmin();
  }

  async function logout() {
    const { error } = await supabase.auth.signOut();

    if (error) throw error;

    applySignedOut();
  }

  return (
    <AuthContext.Provider
      value={{ user, isAdmin, loading, login, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
