// "Follow the Research" logo using FTR.jpeg image
export function Logo({ size = "md" }: { size?: "sm" | "md" | "lg" }) {
  const imgH = size === "lg" ? 180 : size === "sm" ? 100 : 140;
  const subSize = size === "lg" ? "text-sm" : "text-xs";

  return (
    <div className="flex flex-col items-center gap-1">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/FTR.jpeg"
        alt="Follow the Research"
        height={imgH}
        style={{ height: imgH, width: "auto", display: "block" }}
      />
      <p className={`text-purple-400 font-medium ${subSize}`}>2026BA Superlatives</p>
    </div>
  );
}
