interface BookStackIllustrationProps {
  compact?: boolean;
}

export function BookStackIllustration({
  compact = false,
}: BookStackIllustrationProps) {
  const widthClass = compact ? "w-[220px] md:w-[260px]" : "w-full max-w-[460px]";

  if (compact) {
    return (
      <svg
        viewBox="0 0 280 155"
        fill="none"
        className={widthClass}
        aria-hidden="true"
      >
        <rect x="8" y="42" width="38" height="106" rx="4" fill="#94AAFF" />
        <rect x="16" y="58" width="22" height="3" rx="1.5" fill="#17264F" fillOpacity="0.65" />
        <rect x="16" y="65" width="22" height="3" rx="1.5" fill="#17264F" fillOpacity="0.65" />

        <rect x="52" y="18" width="34" height="130" rx="4" fill="#2F54C7" />
        <rect x="59" y="34" width="20" height="3" rx="1.5" fill="#94AAFF" fillOpacity="0.8" />
        <rect x="59" y="41" width="20" height="3" rx="1.5" fill="#94AAFF" fillOpacity="0.8" />

        <rect x="92" y="58" width="46" height="90" rx="4" fill="#E5A65F" />
        <rect x="102" y="75" width="26" height="3" rx="1.5" fill="#17264F" fillOpacity="0.65" />
        <rect x="102" y="82" width="26" height="3" rx="1.5" fill="#17264F" fillOpacity="0.65" />

        <rect x="144" y="36" width="26" height="112" rx="4" fill="#F1D7AA" />
        <rect x="150" y="51" width="14" height="3" rx="1.5" fill="#17264F" fillOpacity="0.65" />
        <rect x="150" y="58" width="14" height="3" rx="1.5" fill="#17264F" fillOpacity="0.65" />

        <rect x="176" y="8" width="44" height="140" rx="4" fill="#B4C3FF" />
        <rect x="186" y="24" width="24" height="3" rx="1.5" fill="#17264F" fillOpacity="0.7" />
        <rect x="186" y="31" width="24" height="3" rx="1.5" fill="#17264F" fillOpacity="0.7" />

        <rect x="226" y="48" width="38" height="100" rx="4" fill="#4567D6" />
        <rect x="234" y="64" width="22" height="3" rx="1.5" fill="#B4C3FF" fillOpacity="0.8" />
        <rect x="234" y="71" width="22" height="3" rx="1.5" fill="#B4C3FF" fillOpacity="0.8" />

        <rect x="0" y="146" width="280" height="4" rx="2" fill="#B4C3FF" fillOpacity="0.9" />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 460 185"
      fill="none"
      className={widthClass}
      aria-hidden="true"
    >
      <rect x="6" y="44" width="42" height="132" rx="4" fill="#8BA5FF" />
      <rect x="14" y="62" width="26" height="3" rx="1.5" fill="#17264F" fillOpacity="0.6" />
      <rect x="14" y="69" width="26" height="3" rx="1.5" fill="#17264F" fillOpacity="0.6" />

      <rect x="54" y="18" width="38" height="158" rx="4" fill="#294BB8" />
      <rect x="62" y="36" width="22" height="3" rx="1.5" fill="#B4C3FF" fillOpacity="0.8" />
      <rect x="62" y="43" width="22" height="3" rx="1.5" fill="#B4C3FF" fillOpacity="0.8" />

      <rect x="98" y="64" width="58" height="112" rx="4" fill="#E5A65F" />
      <rect x="110" y="82" width="34" height="3" rx="1.5" fill="#17264F" fillOpacity="0.6" />
      <rect x="110" y="89" width="34" height="3" rx="1.5" fill="#17264F" fillOpacity="0.6" />

      <rect x="162" y="42" width="32" height="134" rx="4" fill="#F1D7AA" />
      <rect x="169" y="58" width="18" height="3" rx="1.5" fill="#17264F" fillOpacity="0.6" />
      <rect x="169" y="65" width="18" height="3" rx="1.5" fill="#17264F" fillOpacity="0.6" />

      <rect x="200" y="8" width="50" height="168" rx="4" fill="#B4C3FF" />
      <rect x="210" y="25" width="30" height="3" rx="1.5" fill="#17264F" fillOpacity="0.65" />
      <rect x="210" y="32" width="30" height="3" rx="1.5" fill="#17264F" fillOpacity="0.65" />

      <rect x="256" y="46" width="34" height="130" rx="4" fill="#4567D6" />
      <rect x="263" y="64" width="20" height="3" rx="1.5" fill="#B4C3FF" fillOpacity="0.8" />
      <rect x="263" y="71" width="20" height="3" rx="1.5" fill="#B4C3FF" fillOpacity="0.8" />

      <rect x="296" y="28" width="60" height="148" rx="4" fill="#768EF0" />
      <rect x="308" y="46" width="36" height="3" rx="1.5" fill="#17264F" fillOpacity="0.65" />
      <rect x="308" y="53" width="36" height="3" rx="1.5" fill="#17264F" fillOpacity="0.65" />

      <rect x="362" y="78" width="38" height="98" rx="4" fill="#E5A65F" />
      <rect x="370" y="95" width="22" height="3" rx="1.5" fill="#17264F" fillOpacity="0.6" />
      <rect x="370" y="102" width="22" height="3" rx="1.5" fill="#17264F" fillOpacity="0.6" />

      <rect x="406" y="52" width="44" height="124" rx="4" fill="#405EBC" />
      <rect x="415" y="70" width="26" height="3" rx="1.5" fill="#B4C3FF" fillOpacity="0.8" />
      <rect x="415" y="77" width="26" height="3" rx="1.5" fill="#B4C3FF" fillOpacity="0.8" />

      <rect x="0" y="174" width="460" height="4" rx="2" fill="#B4C3FF" fillOpacity="0.85" />
    </svg>
  );
}
