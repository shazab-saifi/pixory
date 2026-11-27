"use client";

import React, { useRef, useState } from "react";
import OptionsSection from "./OptionsSection";
import { useMotionValueEvent, useScroll } from "motion/react";
import Navbar2 from "./Navbar/Navbar2";
import { MediaType } from "@/lib/types";
import { useRouter } from "next/navigation";

const NavbarScroll = ({ mediaType }: { mediaType: MediaType }) => {
  const ref = useRef<HTMLDivElement | null>(null);
  const [isNavbarVisible, setIsNavbarVisible] = useState<boolean>();
  const router = useRouter();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "start start"],
  });

  useMotionValueEvent(scrollYProgress, "change", (latest) => {
    if (latest === 1) {
      setIsNavbarVisible(true);
    } else {
      setIsNavbarVisible(false);
    }
  });

  return (
    <div>
      <OptionsSection
        containerRef={ref}
        layoutId="select-active"
        mediaType={mediaType}
        onMediaTypeChange={(nextMediaType) =>
          router.push(`/?type=${nextMediaType}`, { scroll: false })
        }
      />
      {isNavbarVisible && <Navbar2 />}
    </div>
  );
};

export default NavbarScroll;
