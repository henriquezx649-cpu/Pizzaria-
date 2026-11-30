import { useState } from 'react';
import { MenuItem } from '../types/menu';

interface MenuCardVisualProps {
  item: MenuItem;
}

export function MenuCardVisual({ item }: MenuCardVisualProps) {
  const [imgFailed, setImgFailed] = useState(false);

  if (item.image && !imgFailed) {
    return (
      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-t-xl bg-[#1C1B19]">
        <div className="h-full w-full transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.05]">
          <img
            src={item.image}
            alt={item.name}
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className={`h-full w-full object-cover ${item.imageClassName ?? ''}`}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="relative aspect-[4/3] w-full overflow-hidden rounded-t-xl bg-[#191816] flex items-center justify-center p-6">
      <div
        aria-hidden="true"
        className="absolute inset-0 opacity-25"
        style={{
          backgroundImage: `radial-gradient(circle at 50% 45%, ${item.accentColor}, transparent 72%)`,
        }}
      />
      <div className="relative flex flex-col items-center text-center">
        <CulinaryPlateSVG type={item.illustrationType} accent={item.accentColor} />
        <span className="mt-3 text-[11px] font-medium tracking-widest uppercase text-[#D6D3CD]">
          {item.categoryLabel} · {item.prepNote}
        </span>
      </div>
    </div>
  );
}

function CulinaryPlateSVG({
  type,
  accent,
}: {
  type?: MenuItem['illustrationType'];
  accent: string;
}) {
  if (type === 'guarana') {
    return (
      <svg
        width="84"
        height="84"
        viewBox="0 0 84 84"
        fill="none"
        aria-hidden="true"
        className="transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-105"
      >
        <circle cx="42" cy="42" r="36" stroke="#3A3834" strokeWidth="1" strokeDasharray="3 3" />
        <path
          d="M35 16h14l3 14v35a4 4 0 0 1-4 4H36a4 4 0 0 1-4-4V30l3-14Z"
          stroke="#F8F7F4"
          strokeWidth="1.5"
        />
        <rect x="32" y="37" width="20" height="12" fill={accent} fillOpacity="0.85" />
        <circle cx="42" cy="43" r="3" fill="#F8F7F4" />
      </svg>
    );
  }

  if (type === 'esfiha') {
    return (
      <svg
        width="88"
        height="88"
        viewBox="0 0 88 88"
        fill="none"
        aria-hidden="true"
        className="transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-105"
      >
        <circle cx="44" cy="44" r="33" stroke="#F8F7F4" strokeWidth="1.5" />
        <circle cx="44" cy="44" r="23" fill={accent} fillOpacity="0.35" stroke="#D6D3CD" strokeWidth="1.2" />
        <circle cx="38" cy="40" r="3" fill="#F8F7F4" fillOpacity="0.85" />
        <circle cx="50" cy="42" r="2.5" fill="#F8F7F4" fillOpacity="0.85" />
        <circle cx="44" cy="51" r="3" fill="#F8F7F4" fillOpacity="0.85" />
      </svg>
    );
  }

  if (type === 'combo') {
    return (
      <svg
        width="96"
        height="88"
        viewBox="0 0 96 88"
        fill="none"
        aria-hidden="true"
        className="transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-105"
      >
        <circle cx="38" cy="46" r="26" stroke="#F8F7F4" strokeWidth="1.5" />
        <circle cx="38" cy="46" r="20" stroke="#78756E" strokeWidth="1" strokeDasharray="4 3" />
        <circle cx="31" cy="39" r="3.5" fill="#B91C1C" />
        <circle cx="45" cy="41" r="3" fill="#F8F7F4" />
        <circle cx="38" cy="53" r="3.5" fill="#B91C1C" />
        <path
          d="M70 22h10l2 10v32a3 3 0 0 1-3 3h-8a3 3 0 0 1-3-3V32l2-10Z"
          stroke="#F8F7F4"
          strokeWidth="1.5"
        />
        <rect x="68" y="38" width="14" height="10" fill={accent} fillOpacity="0.9" />
      </svg>
    );
  }

  return (
    <svg
      width="92"
      height="92"
      viewBox="0 0 92 92"
      fill="none"
      aria-hidden="true"
      className="transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:rotate-6 group-hover:scale-105"
    >
      <circle cx="46" cy="46" r="34" stroke="#F8F7F4" strokeWidth="1.5" />
      <circle cx="46" cy="46" r="27" stroke="#78756E" strokeWidth="1" strokeDasharray="4 3" />
      <line x1="46" y1="19" x2="46" y2="73" stroke="#3A3834" strokeWidth="1" />
      <line x1="19" y1="46" x2="73" y2="46" stroke="#3A3834" strokeWidth="1" />
      <circle cx="36" cy="34" r="4.5" fill={accent} fillOpacity="0.85" />
      <circle cx="57" cy="36" r="3.5" fill="#F8F7F4" fillOpacity="0.85" />
      <circle cx="35" cy="56" r="3.5" fill="#F8F7F4" fillOpacity="0.85" />
      <circle cx="56" cy="56" r="4.5" fill={accent} fillOpacity="0.85" />
      <circle cx="46" cy="46" r="5" stroke="#F8F7F4" strokeWidth="1.2" />
    </svg>
  );
}
