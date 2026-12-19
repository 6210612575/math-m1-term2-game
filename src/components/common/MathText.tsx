import React from 'react';

interface MathTextProps {
  text: string;
  className?: string;
}

const FRACTION_REGEX = /(\([^()]+\)\s*\/\s*\([^()]+\)|\([^()]+\)\s*\/\s*[a-zA-Z0-9ก-ฮ+\-]+|[a-zA-Z0-9ก-ฮ+\-]+\s*\/\s*\([^()]+\)|[a-zA-Z0-9ก-ฮ+\-]+\s*\/\s*[a-zA-Z0-9ก-ฮ+\-]+)/g;

export const MathText: React.FC<MathTextProps> = ({ text, className }) => {
  const parts = text.split(FRACTION_REGEX);

  return (
    <span className={className}>
      {parts.map((part, idx) => {
        const match = part.match(
          /^(\([^()]+\)|[a-zA-Z0-9ก-ฮ+\-]+)\s*\/\s*(\([^()]+\)|[a-zA-Z0-9ก-ฮ+\-]+)$/
        );
        if (!match) {
          return <React.Fragment key={idx}>{part}</React.Fragment>;
        }
        const num = match[1].replace(/^\((.*)\)$/, '$1');
        const den = match[2].replace(/^\((.*)\)$/, '$1');
        return (
          <span
            key={idx}
            className="mx-1 inline-flex flex-col items-center justify-center align-middle leading-none"
          >
            <span className="px-1 pb-0.5 text-[0.82em] font-semibold">{num}</span>
            <span className="w-full border-t border-current px-1 pt-0.5 text-center text-[0.82em] font-semibold">
              {den}
            </span>
          </span>
        );
      })}
    </span>
  );
};
