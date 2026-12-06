import { useQuery } from "@tanstack/react-query";

async function fetchDestinations() {
  const response = await fetch(`${import.meta.env.BASE_URL}data/destinations.json`);

  if (!response.ok) {
    throw new Error("Could not load destinations.");
  }

  return response.json();
}

export function useDestinations() {
  return useQuery({
    queryKey: ["destinations"],
    queryFn: fetchDestinations,
  });
}
