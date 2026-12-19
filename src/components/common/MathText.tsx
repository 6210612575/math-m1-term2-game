import React from 'react';

interface MathTextProps {
  text: string;
  className?: string;
  highlightVariables?: boolean;
}

const FRACTION_REGEX =
  /(\([^()]+\)\s*\/\s*\([^()]+\)|\([^()]+\)\s*\/\s*[a-zA-Z0-9ก-ฮ+\-]+|[a-zA-Z0-9ก-ฮ+\-]+\s*\/\s*\([^()]+\)|[a-zA-Z0-9ก-ฮ+\-]+\s*\/\s*[a-zA-Z0-9ก-ฮ+\-]+)/g;

const VAR_REGEX = /((?<![a-zA-Z])x(?![a-zA-Z]))/g;

function renderHighlightedSegment(
  segment: string,
  highlightVariables: boolean,
  keyPrefix: string
): React.ReactNode {
  if (!highlightVariables) return segment;
  const tokens = segment.split(VAR_REGEX);
  return tokens.map((tok, i) =>
    tok === 'x' ? (
      <span
        key={`${keyPrefix}-v-${i}`}
        className="mx-0.5 font-extrabold text-amber-300 drop-shadow-[0_0_8px_rgba(252,211,77,0.35)]"
      >
        x
      </span>
    ) : (
      <React.Fragment key={`${keyPrefix}-t-${i}`}>{tok}</React.Fragment>
    )
  );
}

export const MathText: React.FC<MathTextProps> = ({
  text,
  className,
  highlightVariables = false,
}) => {
  const parts = text.split(FRACTION_REGEX);

  return (
    <span className={className}>
      {parts.map((part, idx) => {
        const match = part.match(
          /^(\([^()]+\)|[a-zA-Z0-9ก-ฮ+\-]+)\s*\/\s*(\([^()]+\)|[a-zA-Z0-9ก-ฮ+\-]+)$/
        );
        if (!match) {
          return (
            <React.Fragment key={idx}>
              {renderHighlightedSegment(part, highlightVariables, `p-${idx}`)}
            </React.Fragment>
          );
        }
        const num = match[1].replace(/^\((.*)\)$/, '$1');
        const den = match[2].replace(/^\((.*)\)$/, '$1');
        return (
          <span
            key={idx}
            className="mx-1 inline-flex flex-col items-center justify-center align-middle leading-none"
          >
            <span className="px-1 pb-0.5 text-[0.82em] font-semibold">
              {renderHighlightedSegment(num, highlightVariables, `n-${idx}`)}
            </span>
            <span className="w-full border-t border-current px-1 pt-0.5 text-center text-[0.82em] font-semibold">
              {renderHighlightedSegment(den, highlightVariables, `d-${idx}`)}
            </span>
          </span>
        );
      })}
    </span>
  );
};
