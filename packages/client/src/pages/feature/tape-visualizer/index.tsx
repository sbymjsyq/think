import React, { useEffect, useMemo, useRef } from 'react';

import { SingleColumnLayout } from 'layouts/single-column';

interface VisualSegment {
  id: number;
  label: string;
  x: number;
  y: number;
  length: number;
  width: number;
  colorType: number;
  isTop: boolean;
  status?: string;
  allocation?: string;
}

interface TapeSegmentRaw {
  ID: number;
  TapeID: number;
  TapeCode?: string | null;
  TapeCodeNew: string | null;
  LengthNowNew: number | null;
  WidthChaoDaoNew: number | null;
  XPoint: number | null;
  YPoint: number | null;
  TapeColorType: number | null;
  TopTapeFlag: number | null;
  ZaiZhiPinStatusName: string | null;
  AllocationCode: string | null;
  ProcessName?: string | null;
  [key: string]: unknown;
}

const RAW_SEGMENTS: TapeSegmentRaw[] = [
  {
    ID: 1,
    TapeID: 105629,
    ParentTapeCode: null,
    ParentTapeID: null,
    TapeCode: 'WKF11020615aa',
    TapeCodeIn: 'WKF11020615aa',
    TapeCodeNew: 'WKF11020615aa',
    LengthNowNew: 100,
    WidthChaoDaoNew: 12,
    OutsideNew: null,
    InsideNew: null,
    OutsideNewAll: ' ',
    InsideNewAll: ' ',
    BillNo: '1_PMTL202509030001',
    OutTime: '2025-09-03 10:42:13',
    ProcessName: '应用材料部-倒带-裁剪',
    ParentLengthNowNew: null,
    ParentWidthChaoDaoNew: null,
    ParentOutsideNew: null,
    ParentInsideNew: null,
    XPoint: 0,
    YPoint: 0,
    TopTapeFlag: 1,
    FenQieIndex: -1,
    CJIndex: 1,
    XYPoint: '(0,0)',
    TapeColorType: 3,
    ChuChangBianHao: '',
    ERPMatCode: '2.88.012050',
    ZaiZhiPinStatusName: '否',
    AllocationCode: null,
  },
  {
    ID: 2,
    TapeID: 105630,
    ParentTapeCode: 'WKF11020615aa',
    ParentTapeID: 105629,
    TapeCode: 'WKF11020615aa-1',
    TapeCodeIn: null,
    TapeCodeNew: 'WKF11020615aa-1',
    LengthNowNew: 30,
    WidthChaoDaoNew: 12,
    OutsideNew: null,
    InsideNew: null,
    OutsideNewAll: ' ',
    InsideNewAll: ' ',
    BillNo: 'PMTL202509030001',
    OutTime: '2025-09-03 10:42:13',
    ProcessName: '应用材料部-倒带-裁剪',
    ParentLengthNowNew: null,
    ParentWidthChaoDaoNew: null,
    ParentOutsideNew: null,
    ParentInsideNew: null,
    XPoint: 0,
    YPoint: 0,
    TopTapeFlag: null,
    FenQieIndex: -1,
    CJIndex: null,
    XYPoint: '(0,0)',
    TapeColorType: 2,
    ChuChangBianHao: '',
    ERPMatCode: '2.88.012050',
    ZaiZhiPinStatusName: '在制品',
    AllocationCode: '应用材料部-镀铜1-1',
  },
  {
    ID: 3,
    TapeID: 105631,
    ParentTapeCode: 'WKF11020615aa',
    ParentTapeID: 105629,
    TapeCode: 'WKF11020615aa-2',
    TapeCodeIn: null,
    TapeCodeNew: 'WKF11020615aa-2',
    LengthNowNew: 30,
    WidthChaoDaoNew: 12,
    OutsideNew: null,
    InsideNew: null,
    OutsideNewAll: ' ',
    InsideNewAll: ' ',
    BillNo: 'PMTL202509030001',
    OutTime: '2025-09-03 10:42:13',
    ProcessName: '应用材料部-倒带-裁剪',
    ParentLengthNowNew: null,
    ParentWidthChaoDaoNew: null,
    ParentOutsideNew: null,
    ParentInsideNew: null,
    XPoint: 30,
    YPoint: 0,
    TopTapeFlag: null,
    FenQieIndex: -1,
    CJIndex: null,
    XYPoint: '(30,0)',
    TapeColorType: 2,
    ChuChangBianHao: '',
    ERPMatCode: '2.88.012050',
    ZaiZhiPinStatusName: '在制品',
    AllocationCode: '应用材料部-镀铜1-1',
  },
  {
    ID: 4,
    TapeID: 105632,
    ParentTapeCode: 'WKF11020615aa',
    ParentTapeID: 105629,
    TapeCode: 'WKF11020615aa-3',
    TapeCodeIn: null,
    TapeCodeNew: 'WKF11020615aa-3',
    LengthNowNew: 40,
    WidthChaoDaoNew: 12,
    OutsideNew: null,
    InsideNew: null,
    OutsideNewAll: ' ',
    InsideNewAll: ' ',
    BillNo: 'PMTL202509030001',
    OutTime: '2025-09-03 10:42:13',
    ProcessName: '应用材料部-倒带-裁剪',
    ParentLengthNowNew: null,
    ParentWidthChaoDaoNew: null,
    ParentOutsideNew: null,
    ParentInsideNew: null,
    XPoint: 60,
    YPoint: 0,
    TopTapeFlag: null,
    FenQieIndex: -1,
    CJIndex: null,
    XYPoint: '(60,0)',
    TapeColorType: 2,
    ChuChangBianHao: '',
    ERPMatCode: '2.88.012050',
    ZaiZhiPinStatusName: '在制品',
    AllocationCode: '应用材料部-镀铜1-1',
  },
] as const;

const CANVAS_PADDING = 48;
const MAX_CANVAS_WIDTH = 900;
const MAX_CANVAS_HEIGHT = 320;

const COLOR_MAP: Record<number, { fill: string; label: string }> = {
  1: { fill: '#f6ad55', label: '其他' },
  2: { fill: '#68d391', label: '裁剪子卷' },
  3: { fill: '#63b3ed', label: '母卷 / 底图' },
};

const DEFAULT_COLOR = { fill: '#a0aec0', label: '未分类' };

const hexToRgba = (hex: string, alpha: number) => {
  const sanitized = hex.replace('#', '');
  const normalized =
    sanitized.length === 3
      ? sanitized
          .split('')
          .map((char) => `${char}${char}`)
          .join('')
      : sanitized;

  const bigint = parseInt(normalized, 16);
  const r = (bigint >> 16) & 255;
  const g = (bigint >> 8) & 255;
  const b = bigint & 255;

  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
};

const createPath = (
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number
) => {
  const r = Math.min(radius, width / 2, height / 2);

  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + width - r, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + r);
  ctx.lineTo(x + width, y + height - r);
  ctx.quadraticCurveTo(x + width, y + height, x + width - r, y + height);
  ctx.lineTo(x + r, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
};

const TapeVisualizerPage = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const segments = useMemo<VisualSegment[]>(
    () =>
      RAW_SEGMENTS.map((item) => ({
        id: item.ID,
        label:
          item.TapeCodeNew ??
          (typeof item.TapeCode === 'string' && item.TapeCode.trim().length ? item.TapeCode : `卷-${item.ID}`),
        x: Number(item.XPoint ?? 0),
        y: Number(item.YPoint ?? 0),
        length: Number(item.LengthNowNew ?? 0),
        width: Number(item.WidthChaoDaoNew ?? 0),
        colorType: Number(item.TapeColorType ?? 0),
        isTop: item.TopTapeFlag === 1,
        status: item.ZaiZhiPinStatusName ?? undefined,
        allocation: item.AllocationCode ?? undefined,
      })),
    []
  );

  const bounds = useMemo(() => {
    if (!segments.length) {
      return null;
    }

    return segments.reduce(
      (acc, segment) => {
        const x2 = segment.x + segment.length;
        const y2 = segment.y + segment.width;

        return {
          minX: Math.min(acc.minX, segment.x),
          minY: Math.min(acc.minY, segment.y),
          maxX: Math.max(acc.maxX, x2),
          maxY: Math.max(acc.maxY, y2),
        };
      },
      {
        minX: segments[0].x,
        minY: segments[0].y,
        maxX: segments[0].x + segments[0].length,
        maxY: segments[0].y + segments[0].width,
      }
    );
  }, [segments]);

  const baseSegment = useMemo(() => segments.find((segment) => segment.isTop) ?? null, [segments]);

  const childSegments = useMemo(() => segments.filter((segment) => !segment.isTop), [segments]);

  const scale = useMemo(() => {
    if (!bounds) {
      return 1;
    }

    const width = Math.max(bounds.maxX - bounds.minX, 1);
    const height = Math.max(bounds.maxY - bounds.minY, 1);

    const widthScale = MAX_CANVAS_WIDTH / width;
    const heightScale = MAX_CANVAS_HEIGHT / height;

    return Math.min(widthScale, heightScale, 8);
  }, [bounds]);

  const displayWidth = useMemo(() => {
    if (!bounds) {
      return CANVAS_PADDING * 2;
    }

    return (bounds.maxX - bounds.minX) * scale + CANVAS_PADDING * 2;
  }, [bounds, scale]);

  const displayHeight = useMemo(() => {
    if (!bounds) {
      return CANVAS_PADDING * 2;
    }

    return (bounds.maxY - bounds.minY) * scale + CANVAS_PADDING * 2 + 40;
  }, [bounds, scale]);

  useEffect(() => {
    const canvas = canvasRef.current;

    if (!canvas || !bounds) {
      return;
    }

    const context = canvas.getContext('2d');

    if (!context) {
      return;
    }

    const dpr = window.devicePixelRatio || 1;

    canvas.width = displayWidth * dpr;
    canvas.height = displayHeight * dpr;
    canvas.style.width = `${displayWidth}px`;
    canvas.style.height = `${displayHeight}px`;

    if (typeof context.resetTransform === 'function') {
      context.resetTransform();
    }

    context.scale(dpr, dpr);
    context.clearRect(0, 0, displayWidth, displayHeight);

    context.fillStyle = '#f8fafc';
    context.fillRect(0, 0, displayWidth, displayHeight);

    const drawingWidth = (bounds.maxX - bounds.minX) * scale;
    const drawingHeight = (bounds.maxY - bounds.minY) * scale;

    const areaStartX = CANVAS_PADDING;
    const areaStartY = CANVAS_PADDING;

    // draw optional grid lines for the shared coordinate system
    const gridStep = Math.max(10, Math.round(drawingWidth / 10));

    context.save();
    context.strokeStyle = '#e2e8f0';
    context.lineWidth = 1;
    for (let offset = 0; offset <= drawingWidth; offset += gridStep) {
      context.beginPath();
      context.moveTo(areaStartX + offset, areaStartY);
      context.lineTo(areaStartX + offset, areaStartY + drawingHeight);
      context.stroke();
    }
    context.restore();

    context.save();
    context.strokeStyle = '#cbd5f5';
    context.lineWidth = 1;
    context.strokeRect(areaStartX, areaStartY, drawingWidth, drawingHeight);
    context.restore();

    const drawSegment = (segment: VisualSegment, options?: { skipLabel?: boolean }) => {
      const { skipLabel } = options ?? {};

      const x = areaStartX + (segment.x - bounds.minX) * scale;
      const y = areaStartY + (segment.y - bounds.minY) * scale;
      const width = Math.max(segment.length * scale, 1);
      const height = Math.max(segment.width * scale, 1);
      const color = COLOR_MAP[segment.colorType]?.fill ?? DEFAULT_COLOR.fill;

      const fillColor = segment.isTop ? hexToRgba(color, 0.35) : hexToRgba(color, 0.9);
      const strokeColor = segment.isTop ? '#2c5282' : '#276749';

      const radius = Math.min(height / 3, 12);

      context.save();
      context.fillStyle = fillColor;
      createPath(context, x, y, width, height, radius);
      context.fill();
      context.restore();

      context.save();
      createPath(context, x, y, width, height, radius);
      context.lineWidth = segment.isTop ? 2 : 1.4;
      context.strokeStyle = strokeColor;
      context.stroke();
      context.restore();

      if (skipLabel) {
        return;
      }

      const infoLines = [segment.status, segment.allocation].filter(Boolean) as string[];
      const hasExtraLines = infoLines.length > 0;
      const baseFontSize = Math.max(12, Math.min(16, height * 0.6));

      context.save();
      context.fillStyle = '#1a202c';
      context.textAlign = 'center';
      context.textBaseline = 'middle';
      context.font = `${baseFontSize}px 'Segoe UI', 'PingFang SC', 'Microsoft YaHei', sans-serif`;
      const verticalOffset = hasExtraLines ? -baseFontSize * 0.35 : 0;
      context.fillText(segment.label, x + width / 2, y + height / 2 + verticalOffset);

      if (hasExtraLines) {
        const infoFontSize = Math.max(10, Math.min(12, height * 0.45));
        context.font = `${infoFontSize}px 'Segoe UI', 'PingFang SC', 'Microsoft YaHei', sans-serif`;
        infoLines.forEach((line, index) => {
          context.fillText(line, x + width / 2, y + height / 2 + infoFontSize * (index + 0.4));
        });
      }

      context.restore();
    };

    if (baseSegment) {
      drawSegment(baseSegment, { skipLabel: true });
    }

    childSegments.forEach((segment) => {
      drawSegment(segment);
    });

    if (baseSegment) {
      const { label, length, width } = baseSegment;
      context.save();
      context.fillStyle = '#2d3748';
      context.textAlign = 'left';
      context.textBaseline = 'middle';
      context.font = "14px 'Segoe UI', 'PingFang SC', 'Microsoft YaHei', sans-serif";
      context.fillText(`母卷：${label}（长度 ${length}，宽度 ${width}）`, CANVAS_PADDING, CANVAS_PADDING - 20);
      context.restore();
    }

    // y axis describing the shared width coordinate
    const yAxisX = areaStartX - 12;
    const yTickPositions = new Set<number>();
    yTickPositions.add(bounds.minY);
    yTickPositions.add(bounds.maxY);
    segments.forEach((segment) => {
      yTickPositions.add(segment.y);
      yTickPositions.add(segment.y + segment.width);
    });

    const sortedYTicks = Array.from(yTickPositions).sort((a, b) => a - b);

    context.save();
    context.strokeStyle = '#4a5568';
    context.lineWidth = 1;
    context.beginPath();
    context.moveTo(yAxisX, areaStartY);
    context.lineTo(yAxisX, areaStartY + drawingHeight);
    context.stroke();

    context.textAlign = 'right';
    context.textBaseline = 'middle';
    context.font = "11px 'Segoe UI', 'PingFang SC', 'Microsoft YaHei', sans-serif";
    context.fillStyle = '#2d3748';

    sortedYTicks.forEach((value) => {
      const tickY = areaStartY + (value - bounds.minY) * scale;
      context.beginPath();
      context.moveTo(yAxisX - 4, tickY);
      context.lineTo(yAxisX, tickY);
      context.stroke();
      context.fillText(`${value}`, yAxisX - 6, tickY);
    });

    context.textAlign = 'center';
    context.textBaseline = 'bottom';
    context.font = "12px 'Segoe UI', 'PingFang SC', 'Microsoft YaHei', sans-serif";
    context.fillText('宽度', yAxisX - 20, areaStartY - 8);

    context.restore();

    // axis along the length direction to highlight the shared coordinate system
    const axisY = areaStartY + drawingHeight + 12;
    const tickHeight = 6;

    context.save();
    context.strokeStyle = '#4a5568';
    context.lineWidth = 1;
    context.beginPath();
    context.moveTo(areaStartX, axisY);
    context.lineTo(areaStartX + drawingWidth, axisY);
    context.stroke();

    const tickPositions = new Set<number>();
    tickPositions.add(bounds.minX);
    tickPositions.add(bounds.maxX);
    segments.forEach((segment) => {
      tickPositions.add(segment.x);
      tickPositions.add(segment.x + segment.length);
    });

    const sortedTicks = Array.from(tickPositions).sort((a, b) => a - b);

    context.textAlign = 'center';
    context.textBaseline = 'top';
    context.font = "11px 'Segoe UI', 'PingFang SC', 'Microsoft YaHei', sans-serif";
    context.fillStyle = '#2d3748';

    sortedTicks.forEach((value) => {
      const tickX = areaStartX + (value - bounds.minX) * scale;
      context.beginPath();
      context.moveTo(tickX, axisY);
      context.lineTo(tickX, axisY + tickHeight);
      context.stroke();
      context.fillText(`${value}`, tickX, axisY + tickHeight + 2);
    });

    context.textAlign = 'right';
    context.textBaseline = 'bottom';
    context.font = "12px 'Segoe UI', 'PingFang SC', 'Microsoft YaHei', sans-serif";
    context.fillText('长度', areaStartX + drawingWidth, axisY + tickHeight + 18);

    context.restore();
  }, [baseSegment, bounds, childSegments, displayHeight, displayWidth, scale, segments]);

  const legendEntries = useMemo(() => {
    const typeMap = new Map<number, { fill: string; label: string }>();

    segments.forEach((segment) => {
      const existing = typeMap.get(segment.colorType);
      if (!existing) {
        typeMap.set(segment.colorType, COLOR_MAP[segment.colorType] ?? DEFAULT_COLOR);
      }
    });

    const entries = Array.from(typeMap.entries()).map(([type, config]) => ({
      type,
      ...config,
    }));

    const baseType = baseSegment?.colorType;

    return entries.sort((a, b) => {
      if (typeof baseType === 'number') {
        if (a.type === baseType && b.type !== baseType) {
          return -1;
        }

        if (b.type === baseType && a.type !== baseType) {
          return 1;
        }
      }

      return a.type - b.type;
    });
  }, [baseSegment, segments]);

  return (
    <SingleColumnLayout>
      <div className="container" style={{ padding: '24px 0', color: '#1a202c' }}>
        <h1 style={{ fontSize: 24, marginBottom: 12 }}>长带裁剪可视化</h1>
        <p style={{ marginBottom: 20, lineHeight: 1.6 }}>
          将后端传入的母卷与子卷数据放到同一个坐标系上进行渲染，母卷作为底图，子卷按照裁剪坐标覆叠到母卷上，方便直观查看分切后的布局。
        </p>

        <div
          style={{
            overflowX: 'auto',
            padding: '12px 12px 0',
            background: '#edf2f7',
            borderRadius: 12,
          }}
        >
          <canvas
            ref={canvasRef}
            width={Math.round(displayWidth)}
            height={Math.round(displayHeight)}
            style={{
              display: 'block',
              maxWidth: '100%',
              margin: '0 auto',
              borderRadius: 12,
              border: '1px solid #cbd5e0',
              background: '#fff',
              boxShadow: 'inset 0 0 0 1px rgba(255, 255, 255, 0.6)',
            }}
          />
        </div>

        <div
          style={{
            display: 'flex',
            gap: 16,
            flexWrap: 'wrap',
            marginTop: 16,
          }}
        >
          {legendEntries.map((entry) => {
            const color = entry ? entry.fill : DEFAULT_COLOR.fill;
            return (
              <div key={entry.type} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 14 }}>
                <span
                  style={{
                    display: 'inline-block',
                    width: 16,
                    height: 16,
                    borderRadius: 4,
                    background: hexToRgba(color, entry.type === baseSegment?.colorType ? 0.45 : 0.9),
                    border: '1px solid rgba(113, 128, 150, 0.4)',
                  }}
                />
                <span>{entry?.label ?? DEFAULT_COLOR.label}</span>
              </div>
            );
          })}
        </div>

        <div style={{ marginTop: 24 }}>
          <h2 style={{ fontSize: 18, marginBottom: 12 }}>数据明细</h2>
          <div style={{ overflowX: 'auto', borderRadius: 12, border: '1px solid #e2e8f0' }}>
            <table
              style={{
                width: '100%',
                borderCollapse: 'collapse',
                minWidth: 640,
                background: '#fff',
              }}
            >
              <thead>
                <tr style={{ background: '#f7fafc' }}>
                  <th style={{ padding: '12px 16px', textAlign: 'left', fontWeight: 600 }}>卷号</th>
                  <th style={{ padding: '12px 16px', textAlign: 'right', fontWeight: 600 }}>起点 X</th>
                  <th style={{ padding: '12px 16px', textAlign: 'right', fontWeight: 600 }}>起点 Y</th>
                  <th style={{ padding: '12px 16px', textAlign: 'right', fontWeight: 600 }}>长度</th>
                  <th style={{ padding: '12px 16px', textAlign: 'right', fontWeight: 600 }}>宽度</th>
                  <th style={{ padding: '12px 16px', textAlign: 'left', fontWeight: 600 }}>状态</th>
                  <th style={{ padding: '12px 16px', textAlign: 'left', fontWeight: 600 }}>当前工序</th>
                </tr>
              </thead>
              <tbody>
                {segments.map((segment) => {
                  const raw = RAW_SEGMENTS.find((item) => item.ID === segment.id);
                  return (
                    <tr key={segment.id} style={{ borderTop: '1px solid #edf2f7' }}>
                      <td style={{ padding: '12px 16px' }}>
                        {segment.label}
                        {segment.isTop ? (
                          <span
                            style={{
                              marginLeft: 8,
                              fontSize: 12,
                              padding: '2px 6px',
                              borderRadius: 8,
                              background: '#ebf8ff',
                              color: '#2b6cb0',
                            }}
                          >
                            母卷
                          </span>
                        ) : null}
                      </td>
                      <td style={{ padding: '12px 16px', textAlign: 'right' }}>{segment.x}</td>
                      <td style={{ padding: '12px 16px', textAlign: 'right' }}>{segment.y}</td>
                      <td style={{ padding: '12px 16px', textAlign: 'right' }}>{segment.length}</td>
                      <td style={{ padding: '12px 16px', textAlign: 'right' }}>{segment.width}</td>
                      <td style={{ padding: '12px 16px' }}>{segment.status ?? '—'}</td>
                      <td style={{ padding: '12px 16px' }}>{raw?.ProcessName ?? '—'}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </SingleColumnLayout>
  );
};

export default TapeVisualizerPage;
