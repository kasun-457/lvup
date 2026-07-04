import { useEffect, useState } from "react";
import { isFirebaseEnabled } from "../firebase/config.js";
import { onAuthChanged } from "../firebase/auth.js";

const GUEST = { uid: "local", displayName: "게스트", isGuest: true };

export function useAuth() {
  const [state, setState] = useState(() =>
    isFirebaseEnabled ? { user: null, loading: true } : { user: GUEST, loading: false }
  );

  useEffect(() => {
    if (!isFirebaseEnabled) return;
    return onAuthChanged((user) => setState({ user, loading: false }));
  }, []);

  return state;
}
