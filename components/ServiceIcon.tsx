import { useId } from "react";
import type { ServiceIconName } from "@/lib/services";

/** Service icons: left half drawn, right half solid, like the mark. */
export function ServiceIcon({
  name,
  line = "var(--acorn)",
  solid = "var(--canopy)",
  detail = "var(--sapwood)",
  className,
}: {
  name: ServiceIconName;
  line?: string;
  solid?: string;
  detail?: string;
  className?: string;
}) {
  const id = useId();
  const left = `url(#${id}l)`;
  const right = `url(#${id}r)`;
  const shape = SHAPES[name];

  return (
    <svg viewBox="0 0 96 96" aria-hidden="true" className={className}>
      {name === "software" ? (
        <>
          <g data-half="line" fill="none" stroke={line} strokeWidth="8" strokeLinejoin="round" strokeLinecap="round">
            <path d="M34 24 12 48l22 24" />
          </g>
          <g data-half="solid">
            <path d="M58 20h10l24 28-24 28H58l18-28z" fill={solid} stroke={solid} strokeWidth="4" strokeLinejoin="round" />
          </g>
        </>
      ) : name === "erp" ? (
        <>
          <g data-half="line" fill="none" stroke={line} strokeWidth="7" strokeLinejoin="round" strokeLinecap="round">
            <path d="M45 10 12 26.5 45 43M12 46l33 16.5M12 65l33 16.5" />
          </g>
          <g data-half="solid">
            <path
              d="M53 9 86 25.5 53 42zM53 53 86 36.5V48L53 64.5zM53 74 86 57.5V69L53 85.5z"
              fill={solid}
              stroke={solid}
              strokeWidth="3"
              strokeLinejoin="round"
            />
          </g>
        </>
      ) : (
        shape && (
          <>
            <defs>
              <clipPath id={`${id}l`}>
                <rect width="45" height="96" />
              </clipPath>
              <clipPath id={`${id}r`}>
                <rect x="51" width="45" height="96" />
              </clipPath>
            </defs>
            <g data-half="line">
              <g clipPath={left} fill="none" stroke={line} strokeWidth="7">
                {shape.body}
                {shape.left}
              </g>
            </g>
            <g data-half="solid">
              <g clipPath={right} fill={solid} stroke={solid} strokeWidth="7">
                {shape.body}
              </g>
              <g clipPath={right} fill="none" stroke={detail} strokeWidth="6" strokeLinecap="round">
                {shape.right}
              </g>
            </g>
          </>
        )
      )}
    </svg>
  );
}

const SHAPES: Partial<
  Record<ServiceIconName, { body: React.ReactNode; left?: React.ReactNode; right?: React.ReactNode }>
> = {
  websites: {
    body: <rect x="8" y="16" width="80" height="64" rx="12" />,
    left: <path d="M8 36H88" />,
    right: (
      <>
        <path d="M56 36h32" strokeLinecap="butt" />
        <path d="M76 26h.01" strokeWidth="7" />
        <path d="M58 52h18M58 65h11" />
      </>
    ),
  },
  mobile: {
    body: <rect x="22" y="6" width="52" height="84" rx="12" />,
    left: <path d="M34 76h8" strokeLinecap="round" />,
    right: <path d="M54 22h9M54 35h9M54 48h5" />,
  },
  games: {
    body: (
      <path d="M28 26h40a22 22 0 0 1 21.6 26l-2.6 14a11.5 11.5 0 0 1-20.4 5L60 64H36l-6.6 7A11.5 11.5 0 0 1 9 66L6.4 52A22 22 0 0 1 28 26z" />
    ),
    left: <path d="M27 38v16M19 46h16" strokeLinecap="round" />,
    right: <path d="M66 52h.01M75 41h.01" strokeWidth="9" />,
  },
  solve: {
    body: (
      <>
        <path d="M48 8a30 30 0 0 1 18 54c-3 2.5-4 5-4 9H34c0-4-1-6.5-4-9A30 30 0 0 1 48 8z" />
        <path d="M38 84h20" />
      </>
    ),
    right: <path d="M58 26a14 14 0 0 1 6 10" />,
  },
};
