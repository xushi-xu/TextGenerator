// components/payment/QRCode.tsx
// 装饰用二维码（纯 SVG，不接真实二维码生成库）
// ----------------------------------------------------
// 真实项目：npm install qrcode.react，传入 qrCodeUrl 即可
// 这里只画一个有"二维码感"的占位 SVG，演示效果
// ----------------------------------------------------

interface QRCodeProps {
  size?: number;
}

/** 用确定性随机生成的网格图案，每次渲染都一样（避免 hydration mismatch） */
function generatePattern(size: number, seed: number): boolean[][] {
  const grid: boolean[][] = [];
  let s = seed;
  // 简单的 LCG 伪随机
  const next = () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
  for (let i = 0; i < size; i++) {
    const row: boolean[] = [];
    for (let j = 0; j < size; j++) {
      row.push(next() > 0.5);
    }
    grid.push(row);
  }
  return grid;
}

const QRCode = ({ size = 180 }: QRCodeProps) => {
  const cells = 25;
  const cellSize = size / cells;
  const pattern = generatePattern(cells, 12345);

  return (
    <div
      className="bg-white p-3 rounded-xl shadow-md inline-block"
      style={{ width: size + 24, height: size + 24 }}
    >
      <svg width={size} height={size} viewBox={`0 0 ${cells} ${cells}`} fill="black">
        {pattern.map((row, i) =>
          row.map((on, j) =>
            on ? <rect key={`${i}-${j}`} x={j} y={i} width={1} height={1} /> : null
          )
        )}
        {/* 三个角的「定位标记」 - 真实二维码必备 */}
        {[
          [0, 0],
          [0, cells - 7],
          [cells - 7, 0],
        ].map(([x, y]) => (
          <g key={`${x}-${y}`}>
            <rect x={x} y={y} width={7} height={7} fill="black" />
            <rect x={x + 1} y={y + 1} width={5} height={5} fill="white" />
            <rect x={x + 2} y={y + 2} width={3} height={3} fill="black" />
          </g>
        ))}
      </svg>
    </div>
  );
};

export default QRCode;
