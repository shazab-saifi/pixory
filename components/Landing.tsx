import { MediaType } from "@/lib/types";
import ContentSection from "./ContentSection";
import Header from "./Header";
import NavbarScroll from "./NavbarScroll";

const Landing = ({ mediaType }: { mediaType: MediaType }) => {
  return (
    <div>
      <Header mediaType={mediaType} />
      <NavbarScroll mediaType={mediaType} />
      <ContentSection mediaType={mediaType} />
    </div>
  );
};

export default Landing;
