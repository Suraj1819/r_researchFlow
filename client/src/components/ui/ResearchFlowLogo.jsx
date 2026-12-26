export default function ResearchFlowLogo({
  size = 40,
  className = '',
  animated = false,
}) {
  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center
        overflow-hidden rounded-xl bg-white ${className}`}
      style={{
        width: size,
        height: size,
      }}
    >
      <img
        src="/researchFlow3.png"
        alt="ResearchFlow"
        width={size}
        height={size}
        draggable={false}
        decoding="async"
        className={`h-full w-full object-contain
          ${animated ? 'animate-pulse' : ''}`}
      />
    </span>
  );
}