import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useLate } from "./use-late";
import { useAppStore, useAuthStore } from "@/stores";
import { useEffect } from "react";

export const profileKeys = {
  all: ["profiles"] as const,
  detail: (id: string) => ["profiles", id] as const,
};

/**
 * Hook to fetch all profiles
 */
export function useProfiles() {
  const late = useLate();
  const sessionVersion = useAuthStore((state) => state.sessionVersion);

  const query = useQuery({
    queryKey: profileKeys.all,
    queryFn: async () => {
      if (!late) throw new Error("Not authenticated");
      const { data, error } = await late.profiles.listProfiles();
      if (error) throw error;
      return data;
    },
    enabled: !!late,
  });

  const profiles = query.data?.profiles as { _id: string }[] | undefined;
  useEffect(() => {
    if (!profiles || useAuthStore.getState().sessionVersion !== sessionVersion) {
      return;
    }

    const { defaultProfileId, setDefaultProfileId } = useAppStore.getState();
    if (!profiles.some((profile) => profile._id === defaultProfileId)) {
      const firstProfileId = profiles[0]?._id ?? null;
      if (firstProfileId !== defaultProfileId) {
        setDefaultProfileId(firstProfileId);
      }
    }
  }, [profiles, sessionVersion]);

  return query;
}

/**
 * Hook to get the current profile ID (from store or first profile)
 */
export function useCurrentProfileId(): string | undefined {
  const defaultProfileId = useAppStore((state) => state.defaultProfileId);
  const { data } = useProfiles();
  const profiles = data?.profiles as { _id: string }[] | undefined;
  return (profiles?.find((profile) => profile._id === defaultProfileId) ?? profiles?.[0])?._id;
}

/**
 * Hook to fetch a single profile
 */
export function useProfile(profileId: string) {
  const late = useLate();

  return useQuery({
    queryKey: profileKeys.detail(profileId),
    queryFn: async () => {
      if (!late) throw new Error("Not authenticated");
      const { data, error } = await late.profiles.getProfile({
        path: { profileId },
      });
      if (error) throw error;
      return data;
    },
    enabled: !!late && !!profileId,
  });
}

/**
 * Hook to create a profile
 */
export function useCreateProfile() {
  const late = useLate();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (name: string) => {
      if (!late) throw new Error("Not authenticated");
      const { data, error } = await late.profiles.createProfile({
        body: { name },
      });
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: profileKeys.all });
    },
  });
}

/**
 * Hook to update a profile
 */
export function useUpdateProfile() {
  const late = useLate();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      profileId,
      name,
      timezone,
    }: {
      profileId: string;
      name?: string;
      timezone?: string;
    }) => {
      if (!late) throw new Error("Not authenticated");
      const { data, error } = await late.profiles.updateProfile({
        path: { profileId },
        body: { name, timezone },
      });
      if (error) throw error;
      return data;
    },
    onSuccess: (_, { profileId }) => {
      queryClient.invalidateQueries({ queryKey: profileKeys.all });
      queryClient.invalidateQueries({ queryKey: profileKeys.detail(profileId) });
    },
  });
}
