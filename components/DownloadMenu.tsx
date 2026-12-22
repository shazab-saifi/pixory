import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { useThanksDialog } from "@/lib/store";
import { PhotoURLsTypes, VideoFile } from "@/lib/types";
import { createDownloadFilename, handleDownload } from "@/lib/utils";
import { Download } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

type DownloadOption = {
  description: string;
  label: string;
  value: string;
};

type DownloadMenuProps = {
  src: PhotoURLsTypes | VideoFile[];
  mediaId: number;
  creatorName: string;
};

const photoDownloadOptions: DownloadOption[] = [
  { label: "Original", description: "Full resolution", value: "original" },
  { label: "Large", description: "High-resolution image", value: "large" },
  {
    label: "Portrait",
    description: "Optimized for vertical layouts",
    value: "portrait",
  },
  {
    label: "Landscape",
    description: "Optimized for horizontal layouts",
    value: "landscape",
  },
];

const DownloadMenu = ({ src, mediaId, creatorName }: DownloadMenuProps) => {
  const downloadOptions = useMemo<DownloadOption[]>(() => {
    if (!Array.isArray(src)) return photoDownloadOptions;

    return ["uhd", "hd"]
      .map((quality) => {
        const file = src.find((videoFile) => videoFile.quality === quality);

        return file
          ? {
              description: `${file.width} × ${file.height}`,
              label: quality.toUpperCase(),
              value: quality,
            }
          : null;
      })
      .filter((option): option is DownloadOption => option !== null);
  }, [src]);

  const defaultSize = downloadOptions[0]?.value;
  const [selectedSize, setSelectedSize] = useState(defaultSize);
  const showThanksDialog = useThanksDialog((s) => s.showThanksDialog);

  useEffect(() => {
    setSelectedSize(defaultSize);
  }, [defaultSize, mediaId]);

  const openThanks = () => {
    const section = Array.isArray(src) ? "videoSection" : "photoSection";
    showThanksDialog(section, null);
  };

  const handleDownloadClick = () => {
    if (!src || !selectedSize) return;

    let url = "";

    if (Array.isArray(src)) {
      url = src.find((file) => file.quality === selectedSize)?.link ?? "";
    } else {
      url =
        src[selectedSize as keyof NonNullable<PhotoURLsTypes>] ?? src.original;
    }

    if (!url) return;

    handleDownload({
      url,
      filename: createDownloadFilename({
        id: mediaId,
        creatorName,
        isVideo: Array.isArray(src),
      }),
      onStart: openThanks,
    });
  };

  return (
    <div className="w-full min-w-65 space-y-3">
      <div className="space-y-2">
        <p className="text-sm font-semibold text-gray-700">Choose a size</p>
        <RadioGroup
          aria-label="Choose a download size"
          className="gap-0 rounded-xl border border-gray-200"
          name={`download-size-${mediaId}`}
          onValueChange={setSelectedSize}
          value={selectedSize}
        >
          {downloadOptions.map(({ description, label, value }) => {
            const isSelected = selectedSize === value;

            return (
              <label
                className={`relative -mx-px flex cursor-pointer items-center justify-between px-4 py-3 text-left first:rounded-t-xl last:rounded-b-xl ${
                  isSelected
                    ? "z-10 scale-[1.04] rounded-xl border-2 border-green-400 bg-green-100 px-[15px] py-[11px]"
                    : "border-b border-gray-200 last:border-b-0"
                }`}
                key={value}
              >
                <span>
                  <span className="block text-xs font-semibold text-gray-800">
                    {label}
                  </span>
                  <span className="block text-xs text-gray-500">
                    {description}
                  </span>
                </span>
                <RadioGroupItem value={value} />
              </label>
            );
          })}
        </RadioGroup>
      </div>
      <button
        className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-green-500 px-4 py-2 font-semibold text-white transition-colors hover:bg-green-600 disabled:cursor-not-allowed disabled:bg-gray-300"
        disabled={!src || !selectedSize}
        onClick={handleDownloadClick}
        type="button"
      >
        <Download aria-hidden="true" className="size-4" />
        Free Download
      </button>
    </div>
  );
};

export default DownloadMenu;
