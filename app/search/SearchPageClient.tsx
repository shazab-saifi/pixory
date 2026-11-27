"use client";

import Navbar2 from "@/components/Navbar/Navbar2";
import OptionsSection from "@/components/OptionsSection";
import PhotosSection from "@/components/PhotosSection";
import VideosSection from "@/components/VideosSection";
import { MediaType } from "@/lib/types";
import { useRouter, useSearchParams } from "next/navigation";

const SearchPageClient = () => {
  const searchParams = useSearchParams();
  const router = useRouter();
  const query = searchParams.get("query") || undefined;
  const mediaType: MediaType =
    searchParams.get("type") === "videos" ? "videos" : "photos";

  const handleMediaTypeChange = (nextMediaType: MediaType) => {
    const params = new URLSearchParams();

    if (query) params.set("query", query);
    params.set("type", nextMediaType);
    router.push(`/search?${params.toString()}`);
  };

  return (
    <div>
      <Navbar2 />
      <div className="mt-17 xl:mt-25">
        <OptionsSection
          layoutId="search-active"
          mediaType={mediaType}
          onMediaTypeChange={handleMediaTypeChange}
        />
      </div>
      {mediaType === "photos" ? (
        <PhotosSection query={query} />
      ) : (
        <VideosSection query={query} />
      )}
    </div>
  );
};

export default SearchPageClient;
