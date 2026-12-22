import type { MediaType } from "./types";

export const fetchData = async ({
  pageParam,
  mediaType,
  query,
}: {
  pageParam?: number;
  mediaType: MediaType;
  query?: string;
}) => {
  let data = [];

  try {
    let response;

    if (query) {
      response = await fetch(
        `/api/${mediaType === "photos" ? "photoSearch" : "videoSearch"}?query=${encodeURIComponent(query)}&page=${pageParam}`,
        { next: { revalidate: 3600 } }
      );
    } else {
      response = await fetch(`/api/${mediaType}?page=${pageParam}`);
    }

    if (!response.ok) {
      throw new Error(`Request failed with status ${response.status}`);
    }

    data = await response.json();
  } catch (error) {
    console.error("Internal server error:", error);
    throw error instanceof Error
      ? error
      : new Error("Unknown error occurred during fetchData");
  }

  let nextPage: number | null = null;
  if (data.next_page) {
    try {
      const url = new URL(data.next_page);
      const nextParam = url.searchParams.get("page");
      nextPage = nextParam ? parseInt(nextParam, 10) : null;
    } catch (e) {
      console.log(e);
      nextPage = null;
    }
  }

  return {
    data,
    nextPage,
  };
};
