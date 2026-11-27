import { MediaType } from "@/lib/types";
import PhotosSection from "./PhotosSection";
import VideosSection from "./VideosSection";

const ContentSection = ({ mediaType }: { mediaType: MediaType }) => {
  return (
    <div>{mediaType === "photos" ? <PhotosSection /> : <VideosSection />}</div>
  );
};

export default ContentSection;
