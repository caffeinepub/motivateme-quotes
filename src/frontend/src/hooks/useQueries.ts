import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { Category, LanguagePref, Quote } from "../backend.d";
import { useActor } from "./useActor";

export function useGetQuotes(
  categoryFilter: Category | null,
  languagePref: LanguagePref,
) {
  const { actor, isFetching } = useActor();
  return useQuery<Quote[]>({
    queryKey: ["quotes", categoryFilter, languagePref],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getQuotes(categoryFilter, languagePref);
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetQuoteOfTheDay() {
  const { actor, isFetching } = useActor();
  return useQuery<Quote | null>({
    queryKey: ["quoteOfTheDay"],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getQuoteOfTheDay();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetTopQuotes(limit: number) {
  const { actor, isFetching } = useActor();
  return useQuery<Quote[]>({
    queryKey: ["topQuotes", limit],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getTopQuotes(BigInt(limit));
    },
    enabled: !!actor && !isFetching,
  });
}

export function useSeedQuotes() {
  const { actor } = useActor();
  return useMutation({
    mutationFn: async () => {
      if (!actor) return;
      await actor.seedQuotes();
    },
  });
}

export function useLikeQuote() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (quoteId: bigint) => {
      if (!actor) return;
      await actor.likeQuote(quoteId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["quotes"] });
      queryClient.invalidateQueries({ queryKey: ["topQuotes"] });
    },
  });
}
