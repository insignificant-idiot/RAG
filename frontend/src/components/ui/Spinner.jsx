import React from "react";

export default function Spinner({
  size = "md",
  label = "Loading...",
  centered = false,
}) {
  const sizes = {
    sm: "h-4 w-4 border-2",
    md: "h-6 w-6 border-2",
    lg: "h-8 w-8 border-[3px]",
    xl: "h-12 w-12 border-4",
  };

  const content = (
    <div className="flex items-center gap-3">
      <div
        className={`
          ${sizes[size] || sizes.md}
          animate-spin
          rounded-full
          border-zinc-800
          border-t-white
        `}
      />

      {label && <span className="text-sm text-zinc-400">{label}</span>}
    </div>
  );

  if (centered) {
    return (
      <div className="flex min-h-50 items-center justify-center">
        {content}
      </div>
    );
  }

  return content;
}
