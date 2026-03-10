import { useConvexAuth } from "convex/react";
import { useEffect, useState } from "react";
import { useMutation } from "convex/react";
import { api } from "../convex/_generated/api";
import { useUser } from "@clerk/nextjs";
import { usePlanAccess } from "./use-plan-access";

export default function useStoreUser() {
  const { isLoading, isAuthenticated } = useConvexAuth();
  const { user } = useUser();
  const { isPro } = usePlanAccess();
  const [userId, setUserId] = useState(null);
  const storeUser = useMutation(api.users.store);
  const updatePlan = useMutation(api.users.updatePlan);

  useEffect(() => {
    if (!isAuthenticated) {
      return;
    }

    async function createUser() {
      const id = await storeUser();
      setUserId(id);

      // After storing the user, sync the plan from the Clerk client SDK
      // The Clerk client SDK reliably knows the user's plan via has({ plan: "pro" })
      const plan = isPro ? "pro" : "free";
      await updatePlan({ plan });
    }

    createUser();
    return () => setUserId(null);
  }, [isAuthenticated, storeUser, updatePlan, user, isPro]);

  return {
    isLoading: isLoading || (isAuthenticated && userId === null),
    isAuthenticated: isAuthenticated && userId !== null,
  };
}
