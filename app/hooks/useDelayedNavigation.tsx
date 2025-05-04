import { useNavigation } from "@remix-run/react";
import { useEffect, useState } from "react";

/**
 * A hook that delays showing loading states to prevent flickering on fast navigations
 * @param delay Time in milliseconds to wait before showing loading state
 */
export function useDelayedNavigation(delay: number = 400) {
  const navigation = useNavigation();
  const [showLoading, setShowLoading] = useState(false);

  useEffect(() => {
    if (navigation.state === "loading") {
      const timer = setTimeout(() => {
        setShowLoading(true);
      }, delay);

      return () => clearTimeout(timer);
    } else {
      setShowLoading(false);
    }
  }, [navigation.state, delay]);

  return {
    isNavigating: navigation.state !== "idle",
    showLoading: showLoading && navigation.state === "loading"
  };
}