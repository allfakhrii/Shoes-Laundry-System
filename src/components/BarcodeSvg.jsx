export function BarcodeSvg({ value }) {
  // Pola batang deterministik berbasis id_pesanan untuk pratinjau barcode tag
  const chars = String(value || 'ORD-0001').split('');
  const bars = [];
  let x = 8;

  chars.forEach((char, idx) => {
    const code = char.charCodeAt(0);
    const widths = [
      (code % 3) + 1,
      ((code >> 2) % 2) + 1,
      ((code >> 4) % 3) + 1,
      1,
    ];

    widths.forEach((w, step) => {
      if (step % 2 === 0) {
        bars.push({ x, width: w * 2, key: `${idx}-${step}` });
      }
      x += w * 2 + 2;
    });
  });

  const totalWidth = Math.max(x + 8, 180);

  return (
    <svg
      width={totalWidth}
      height="68"
      viewBox={`0 0 ${totalWidth} 68`}
      role="img"
      aria-label={`Barcode ${value}`}
    >
      <rect width={totalWidth} height="68" fill="#ffffff" />
      {bars.map((bar) => (
        <rect
          key={bar.key}
          x={bar.x}
          y="6"
          width={bar.width}
          height="46"
          fill="#162660"
        />
      ))}
    </svg>
  );
}
