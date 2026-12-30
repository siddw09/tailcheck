import * as THREE from "three";
import type { ILiveryOption } from "@/lib/db/models/LiveryAsset";

export type CommercialAtlasKind = "a320neo" | "a350" | "a380" | "b777";

export interface AirlineBrandSpec {
  title: string;
  titleColor: string;
  titleItalic?: boolean;
  fuselageColor: string;
  bellyColor: string;
  cheatlineColor: string;
  tailBaseColor: string;
  tailAccentColor: string;
  tailSecondaryColor?: string;
  engineColor: string;
  engineLipColor: string;
  hasBanditMask?: boolean;
  style:
    | "air_india"
    | "indigo"
    | "lufthansa"
    | "british_airways"
    | "cathay"
    | "emirates"
    | "singapore"
    | "qatar"
    | "ana"
    | "jal"
    | "turkish"
    | "generic";
}

const WHITE = "#F8FAFC";
const WING_GREY = "#CBD5E1";

export function getAirlineBrandSpec(livery: ILiveryOption): AirlineBrandSpec {
  switch (livery.id) {
    case "air-india-vista":
      return {
        title: "AIR INDIA",
        titleColor: "#E11D48",
        fuselageColor: WHITE,
        bellyColor: "#DC2626",
        cheatlineColor: "#D4AF37",
        tailBaseColor: "#DC2626",
        tailAccentColor: "#D4AF37",
        tailSecondaryColor: "#581C87",
        engineColor: "#DC2626",
        engineLipColor: "#D4AF37",
        hasBanditMask: true,
        style: "air_india",
      };
    case "indigo-six-e":
      return {
        title: "IndiGo",
        titleColor: "#1D4ED8",
        fuselageColor: WHITE,
        bellyColor: "#1E3A8A",
        cheatlineColor: "#0EA5E9",
        tailBaseColor: "#1E3A8A",
        tailAccentColor: "#FFFFFF",
        tailSecondaryColor: "#38BDF8",
        engineColor: "#1D4ED8",
        engineLipColor: "#E2E8F0",
        hasBanditMask: true,
        style: "indigo",
      };
    case "lufthansa-crane":
      return {
        title: "Lufthansa",
        titleColor: "#0F172A",
        fuselageColor: WHITE,
        bellyColor: WHITE,
        cheatlineColor: "#0F172A",
        tailBaseColor: "#0F172A",
        tailAccentColor: "#FACC15",
        engineColor: "#0F172A",
        engineLipColor: "#CBD5E1",
        hasBanditMask: true,
        style: "lufthansa",
      };
    case "british-airways-chatham":
      return {
        title: "BRITISH AIRWAYS",
        titleColor: "#1E3A8A",
        fuselageColor: WHITE,
        bellyColor: "#0F172A",
        cheatlineColor: "#DC2626",
        tailBaseColor: "#1D4ED8",
        tailAccentColor: "#DC2626",
        tailSecondaryColor: "#F8FAFC",
        engineColor: "#0F172A",
        engineLipColor: "#E2E8F0",
        style: "british_airways",
      };
    case "cathay-brushwing":
      return {
        title: "CATHAY PACIFIC",
        titleColor: "#006564",
        fuselageColor: WHITE,
        bellyColor: "#F1F5F9",
        cheatlineColor: "#64748B",
        tailBaseColor: "#006564",
        tailAccentColor: "#F8FAFC",
        tailSecondaryColor: "#94A3B8",
        engineColor: "#F8FAFC",
        engineLipColor: "#006564",
        hasBanditMask: true,
        style: "cathay",
      };
    case "emirates-classic":
      return {
        title: "Emirates",
        titleColor: "#C99A2E",
        titleItalic: true,
        fuselageColor: WHITE,
        bellyColor: WHITE,
        cheatlineColor: "#D4AF37",
        tailBaseColor: "#FFFFFF",
        tailAccentColor: "#DC2626",
        tailSecondaryColor: "#16A34A",
        engineColor: WHITE,
        engineLipColor: "#DC2626",
        style: "emirates",
      };
    case "singapore-kris":
      return {
        title: "SINGAPORE AIRLINES",
        titleColor: "#1E3A8A",
        fuselageColor: WHITE,
        bellyColor: WHITE,
        cheatlineColor: "#1E3A8A",
        tailBaseColor: "#1E3A8A",
        tailAccentColor: "#D4AF37",
        tailSecondaryColor: "#F59E0B",
        engineColor: WHITE,
        engineLipColor: "#1E3A8A",
        style: "singapore",
      };
    case "qatar-oryx":
      return {
        title: "QATAR",
        titleColor: "#6D1D3A",
        fuselageColor: "#F1F5F9",
        bellyColor: "#E2E8F0",
        cheatlineColor: "#6D1D3A",
        tailBaseColor: "#6D1D3A",
        tailAccentColor: "#CBD5E1",
        engineColor: "#6D1D3A",
        engineLipColor: "#CBD5E1",
        hasBanditMask: true,
        style: "qatar",
      };
    case "ana-triton-blue":
      return {
        title: "ANA",
        titleColor: "#1E3A8A",
        fuselageColor: WHITE,
        bellyColor: "#F1F5F9",
        cheatlineColor: "#0284C7",
        tailBaseColor: "#1E3A8A",
        tailAccentColor: "#0284C7",
        tailSecondaryColor: "#F8FAFC",
        engineColor: WHITE,
        engineLipColor: "#1E3A8A",
        style: "ana",
      };
    case "jal-tsurumaru":
      return {
        title: "JAPAN AIRLINES",
        titleColor: "#0F172A",
        fuselageColor: WHITE,
        bellyColor: WHITE,
        cheatlineColor: "#DC2626",
        tailBaseColor: WHITE,
        tailAccentColor: "#DC2626",
        engineColor: WHITE,
        engineLipColor: "#CBD5E1",
        style: "jal",
      };
    case "turkish-tulip":
      return {
        title: "TURKISH AIRLINES",
        titleColor: "#0F172A",
        fuselageColor: WHITE,
        bellyColor: WHITE,
        cheatlineColor: "#94A3B8",
        tailBaseColor: "#C8102E",
        tailAccentColor: "#FFFFFF",
        engineColor: WHITE,
        engineLipColor: "#CBD5E1",
        style: "turkish",
      };
    default:
      return {
        title: livery.airlineName.toUpperCase(),
        titleColor: livery.tailColor,
        fuselageColor: WHITE,
        bellyColor: livery.bellyColor ?? WHITE,
        cheatlineColor: livery.accentColor,
        tailBaseColor: livery.tailColor,
        tailAccentColor: livery.accentColor,
        engineColor: livery.engineColor,
        engineLipColor: livery.accentColor,
        style: "generic",
      };
  }
}

export function detectCommercialAtlasKind(meshUrl: string): CommercialAtlasKind | null {
  const lower = meshUrl.toLowerCase();
  if (lower.includes("a320")) return "a320neo";
  if (lower.includes("a350")) return "a350";
  if (lower.includes("a380")) return "a380";
  if (lower.includes("b777") || lower.includes("777")) return "b777";
  return null;
}

function drawBillboardTitle(
  ctx: CanvasRenderingContext2D,
  text: string,
  cx: number,
  cy: number,
  maxWidth: number,
  fontSize: number,
  color: string,
  options?: { italic?: boolean; mirrorX?: boolean; mirrorY?: boolean }
) {
  ctx.save();
  ctx.translate(cx, cy);
  if (options?.mirrorX || options?.mirrorY) {
    ctx.scale(options?.mirrorX ? -1 : 1, options?.mirrorY ? -1 : 1);
  }
  const weight = 800;
  const style = options?.italic ? "italic " : "";
  ctx.font = `${style}${weight} ${fontSize}px Inter, system-ui, -apple-system, sans-serif`;
  ctx.fillStyle = color;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, 0, 0, maxWidth);
  ctx.restore();
}

function drawWindowRow(
  ctx: CanvasRenderingContext2D,
  x0: number,
  x1: number,
  y: number,
  winW: number,
  winH: number,
  gapSkip?: Array<{ from: number; to: number }>
) {
  ctx.save();
  ctx.fillStyle = "#1E293B";
  const step = winW * 2.05;
  for (let x = x0; x <= x1; x += step) {
    if (gapSkip?.some((g) => x >= g.from && x <= g.to)) continue;
    ctx.beginPath();
    ctx.roundRect(x - winW / 2, y - winH / 2, winW, winH, winW * 0.45);
    ctx.fill();
  }
  ctx.restore();
}

function drawDoor(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number
) {
  ctx.save();
  ctx.strokeStyle = "#475569";
  ctx.lineWidth = Math.max(1.2, w * 0.08);
  ctx.beginPath();
  ctx.roundRect(x - w / 2, y - h / 2, w, h, w * 0.18);
  ctx.stroke();
  ctx.fillStyle = "#1E293B";
  ctx.fillRect(x - w * 0.18, y - h * 0.25, w * 0.36, h * 0.14);
  ctx.restore();
}

function drawCockpitMask(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  hasBanditMask: boolean,
  noseLeft: boolean
) {
  ctx.save();
  ctx.translate(x, y);
  if (!noseLeft) ctx.scale(-1, 1);

  if (hasBanditMask) {
    ctx.fillStyle = "#0F172A";
    ctx.beginPath();
    ctx.moveTo(-w * 0.65, h * 0.35);
    ctx.quadraticCurveTo(-w * 0.1, -h * 0.65, w * 0.65, -h * 0.42);
    ctx.lineTo(w * 0.72, h * 0.32);
    ctx.quadraticCurveTo(w * 0.05, h * 0.62, -w * 0.65, h * 0.35);
    ctx.closePath();
    ctx.fill();
  }

  // Three angled cockpit panes
  ctx.fillStyle = "#1E293B";
  ctx.strokeStyle = "#64748B";
  ctx.lineWidth = Math.max(1, h * 0.06);
  const panes = [
    [-w * 0.42, h * 0.18, -w * 0.08, -h * 0.32, w * 0.08, -h * 0.3, -w * 0.05, h * 0.24],
    [w * 0.04, h * 0.24, w * 0.16, -h * 0.28, w * 0.36, -h * 0.24, w * 0.32, h * 0.22],
    [w * 0.38, h * 0.2, w * 0.42, -h * 0.2, w * 0.58, -h * 0.12, w * 0.58, h * 0.18],
  ];
  for (const [x1, y1, x2, y2, x3, y3, x4, y4] of panes) {
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.lineTo(x3, y3);
    ctx.lineTo(x4, y4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
}

function drawTailArtwork(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  brand: AirlineBrandSpec,
  mirrorX = false
) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();

  if (mirrorX) {
    ctx.translate(x + w / 2, y + h / 2);
    ctx.scale(-1, 1);
    ctx.translate(-(x + w / 2), -(y + h / 2));
  }

  ctx.fillStyle = brand.tailBaseColor;
  ctx.fillRect(x, y, w, h);

  switch (brand.style) {
    case "air_india": {
      // Bold Vista diagonal ribbons: bright red, aubergine purple, and crisp gold window arc
      ctx.fillStyle = "#581C87";
      ctx.beginPath();
      ctx.moveTo(x + w * 0.48, y + h);
      ctx.lineTo(x + w, y + h * 0.08);
      ctx.lineTo(x + w, y + h);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = "#DC2626";
      ctx.beginPath();
      ctx.moveTo(x, y + h * 0.25);
      ctx.lineTo(x + w * 0.82, y);
      ctx.lineTo(x + w * 0.38, y + h);
      ctx.lineTo(x, y + h);
      ctx.closePath();
      ctx.fill();

      // Gold Vista diagonal chevron frame
      ctx.strokeStyle = "#D4AF37";
      ctx.lineWidth = Math.max(8, w * 0.055);
      ctx.beginPath();
      ctx.moveTo(x + w * 0.16, y + h * 0.92);
      ctx.lineTo(x + w * 0.68, y + h * 0.14);
      ctx.lineTo(x + w * 0.92, y + h * 0.14);
      ctx.stroke();

      // Subtle inner gold highlight stripe
      ctx.strokeStyle = "#F5D061";
      ctx.lineWidth = Math.max(3, w * 0.02);
      ctx.beginPath();
      ctx.moveTo(x + w * 0.28, y + h * 0.96);
      ctx.lineTo(x + w * 0.82, y + h * 0.16);
      ctx.stroke();
      break;
    }
    case "indigo": {
      // Crisp white leading edge + navy field + iconic 6E sky-blue dot motif
      ctx.fillStyle = "#FFFFFF";
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + w * 0.45, y);
      ctx.lineTo(x + w * 0.12, y + h);
      ctx.lineTo(x, y + h);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = "#38BDF8";
      const dots = [
        [0.42, 0.38],
        [0.52, 0.34],
        [0.62, 0.30],
        [0.48, 0.48],
        [0.58, 0.44],
        [0.68, 0.40],
        [0.74, 0.50],
      ];
      for (const [dx, dy] of dots) {
        ctx.beginPath();
        ctx.arc(x + w * dx, y + h * dy, w * 0.032, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }
    case "lufthansa": {
      // Deep navy tail + crisp yellow crane medallion
      ctx.strokeStyle = "#FACC15";
      ctx.lineWidth = Math.max(4, w * 0.032);
      ctx.beginPath();
      ctx.arc(x + w * 0.62, y + h * 0.42, w * 0.15, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = "#FACC15";
      ctx.beginPath();
      ctx.moveTo(x + w * 0.50, y + h * 0.45);
      ctx.lineTo(x + w * 0.74, y + h * 0.34);
      ctx.lineTo(x + w * 0.62, y + h * 0.46);
      ctx.lineTo(x + w * 0.70, y + h * 0.51);
      ctx.closePath();
      ctx.fill();
      break;
    }
    case "british_airways": {
      // Chatham Dockyard waving Union Jack ribbons
      ctx.fillStyle = "#DC2626";
      ctx.beginPath();
      ctx.moveTo(x, y + h * 0.62);
      ctx.quadraticCurveTo(x + w * 0.5, y + h * 0.45, x + w, y + h * 0.68);
      ctx.lineTo(x + w, y + h * 0.88);
      ctx.quadraticCurveTo(x + w * 0.5, y + h * 0.68, x, y + h * 0.85);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = "#FFFFFF";
      ctx.beginPath();
      ctx.moveTo(x + w * 0.12, y + h * 0.18);
      ctx.lineTo(x + w * 0.92, y + h * 0.42);
      ctx.lineTo(x + w * 0.92, y + h * 0.52);
      ctx.lineTo(x + w * 0.08, y + h * 0.28);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = "#DC2626";
      ctx.beginPath();
      ctx.moveTo(x + w * 0.12, y + h * 0.21);
      ctx.lineTo(x + w * 0.92, y + h * 0.45);
      ctx.lineTo(x + w * 0.92, y + h * 0.49);
      ctx.lineTo(x + w * 0.09, y + h * 0.25);
      ctx.closePath();
      ctx.fill();
      break;
    }
    case "cathay": {
      // Jade green fin with bold white brushwing sweep
      ctx.fillStyle = "#F8FAFC";
      ctx.beginPath();
      ctx.moveTo(x + w * 0.22, y + h * 0.86);
      ctx.quadraticCurveTo(x + w * 0.48, y + h * 0.35, x + w * 0.92, y + h * 0.24);
      ctx.quadraticCurveTo(x + w * 0.56, y + h * 0.48, x + w * 0.36, y + h * 0.90);
      ctx.closePath();
      ctx.fill();
      break;
    }
    case "emirates": {
      // 2023 refreshed waving UAE flag ribbons
      const bands: Array<[string, number, number]> = [
        ["#DC2626", 0.0, 0.28],
        ["#16A34A", 0.28, 0.50],
        ["#FFFFFF", 0.50, 0.72],
        ["#0F172A", 0.72, 1.0],
      ];
      for (const [color, t0, t1] of bands) {
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.moveTo(x, y + h * t0);
        ctx.quadraticCurveTo(x + w * 0.5, y + h * (t0 + 0.07), x + w, y + h * Math.max(0, t0 - 0.04));
        ctx.lineTo(x + w, y + h * Math.min(1, t1 - 0.04));
        ctx.quadraticCurveTo(x + w * 0.5, y + h * (t1 + 0.07), x, y + h * t1);
        ctx.closePath();
        ctx.fill();
      }
      break;
    }
    case "singapore": {
      // Deep navy with gold SilverKris bird sweep
      ctx.fillStyle = "#D4AF37";
      ctx.beginPath();
      ctx.moveTo(x + w * 0.20, y + h * 0.72);
      ctx.lineTo(x + w * 0.88, y + h * 0.22);
      ctx.lineTo(x + w * 0.66, y + h * 0.52);
      ctx.lineTo(x + w * 0.82, y + h * 0.60);
      ctx.lineTo(x + w * 0.44, y + h * 0.62);
      ctx.closePath();
      ctx.fill();
      break;
    }
    case "qatar": {
      ctx.fillStyle = "#CBD5E1";
      ctx.beginPath();
      ctx.arc(x + w * 0.62, y + h * 0.48, w * 0.19, Math.PI * 0.65, Math.PI * 1.9);
      ctx.lineWidth = Math.max(6, w * 0.045);
      ctx.strokeStyle = "#CBD5E1";
      ctx.stroke();
      break;
    }
    case "ana": {
      ctx.fillStyle = "#0284C7";
      ctx.beginPath();
      ctx.moveTo(x, y + h * 0.7);
      ctx.lineTo(x + w, y + h * 0.15);
      ctx.lineTo(x + w, y + h * 0.35);
      ctx.lineTo(x, y + h * 0.9);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#FFFFFF";
      ctx.beginPath();
      ctx.moveTo(x + w * 0.35, y + h * 0.78);
      ctx.lineTo(x + w * 0.92, y + h * 0.44);
      ctx.lineTo(x + w * 0.92, y + h * 0.58);
      ctx.lineTo(x + w * 0.48, y + h * 0.82);
      ctx.closePath();
      ctx.fill();
      break;
    }
    case "jal": {
      // Red Tsurumaru crane disc on pure white tail
      ctx.fillStyle = "#DC2626";
      ctx.beginPath();
      ctx.arc(x + w * 0.62, y + h * 0.48, w * 0.21, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#FFFFFF";
      ctx.lineWidth = Math.max(4, w * 0.03);
      ctx.beginPath();
      ctx.moveTo(x + w * 0.48, y + h * 0.48);
      ctx.quadraticCurveTo(x + w * 0.62, y + h * 0.26, x + w * 0.76, y + h * 0.48);
      ctx.moveTo(x + w * 0.62, y + h * 0.30);
      ctx.lineTo(x + w * 0.62, y + h * 0.64);
      ctx.stroke();
      break;
    }
    case "turkish": {
      ctx.fillStyle = "#FFFFFF";
      ctx.beginPath();
      ctx.arc(x + w * 0.62, y + h * 0.48, w * 0.19, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#C8102E";
      ctx.beginPath();
      ctx.arc(x + w * 0.67, y + h * 0.46, w * 0.14, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    default: {
      ctx.fillStyle = brand.tailAccentColor;
      ctx.beginPath();
      ctx.moveTo(x, y + h * 0.75);
      ctx.lineTo(x + w, y + h * 0.2);
      ctx.lineTo(x + w, y + h * 0.42);
      ctx.lineTo(x, y + h);
      ctx.closePath();
      ctx.fill();
    }
  }
  ctx.restore();
}

function paintFuselageBand(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  brand: AirlineBrandSpec,
  options: {
    bellyStartRatio: number;
    bellyAtTop?: boolean;
    titleYRatio: number;
    titleXRatio: number;
    titleFontSize: number;
    titleMaxWidth: number;
    mirrorX: boolean;
    mirrorY?: boolean;
    drawWindows?: () => void;
    drawMask?: () => void;
  }
) {
  // Glossy aircraft white fuselage base
  ctx.fillStyle = brand.fuselageColor;
  ctx.fillRect(x, y, w, h);

  // Belly fairing paint
  if (options.bellyAtTop) {
    const bellyEndY = y + h * (1 - options.bellyStartRatio);
    if (brand.bellyColor !== brand.fuselageColor) {
      ctx.fillStyle = brand.bellyColor;
      ctx.fillRect(x, y, w, bellyEndY - y);
    }
    if (brand.style !== "lufthansa" && brand.style !== "jal") {
      ctx.strokeStyle = brand.cheatlineColor;
      ctx.lineWidth = Math.max(3, h * 0.028);
      ctx.beginPath();
      ctx.moveTo(x, bellyEndY);
      ctx.lineTo(x + w, bellyEndY);
      ctx.stroke();
    }
  } else {
    const bellyY = y + h * options.bellyStartRatio;
    if (brand.bellyColor !== brand.fuselageColor) {
      ctx.fillStyle = brand.bellyColor;
      ctx.beginPath();
      ctx.moveTo(x, bellyY + h * 0.08);
      if (brand.style === "air_india") {
        // Sweeping Air India Vista wave across belly & upswept rear
        ctx.quadraticCurveTo(x + w * 0.48, bellyY - h * 0.04, x + w, bellyY - h * 0.16);
      } else if (brand.style === "british_airways") {
        ctx.lineTo(x + w, bellyY + h * 0.04);
      } else {
        ctx.quadraticCurveTo(x + w * 0.5, bellyY + h * 0.02, x + w, bellyY + h * 0.08);
      }
      ctx.lineTo(x + w, y + h);
      ctx.lineTo(x, y + h);
      ctx.closePath();
      ctx.fill();
    }

    // Gold / accent cheatline ribbon
    ctx.strokeStyle = brand.cheatlineColor;
    ctx.lineWidth = Math.max(3, h * 0.028);
    ctx.beginPath();
    if (brand.style === "air_india") {
      ctx.moveTo(x, bellyY + h * 0.08);
      ctx.quadraticCurveTo(x + w * 0.48, bellyY - h * 0.04, x + w, bellyY - h * 0.16);
      ctx.stroke();
    } else if (brand.style === "singapore") {
      ctx.moveTo(x, bellyY - h * 0.11);
      ctx.lineTo(x + w, bellyY - h * 0.11);
      ctx.stroke();
      ctx.strokeStyle = "#D4AF37";
      ctx.lineWidth = Math.max(2, h * 0.018);
      ctx.beginPath();
      ctx.moveTo(x, bellyY - h * 0.085);
      ctx.lineTo(x + w, bellyY - h * 0.085);
      ctx.stroke();
    } else if (brand.style === "british_airways") {
      ctx.moveTo(x + w * 0.16, bellyY - h * 0.06);
      ctx.quadraticCurveTo(x + w * 0.30, bellyY - h * 0.12, x + w * 0.42, bellyY - h * 0.06);
      ctx.stroke();
    } else if (brand.style === "ana") {
      ctx.strokeStyle = "#0284C7";
      ctx.lineWidth = Math.max(4, h * 0.045);
      ctx.moveTo(x, bellyY - h * 0.10);
      ctx.lineTo(x + w, bellyY - h * 0.10);
      ctx.stroke();
      ctx.strokeStyle = "#1E3A8A";
      ctx.beginPath();
      ctx.moveTo(x, bellyY - h * 0.055);
      ctx.lineTo(x + w, bellyY - h * 0.055);
      ctx.stroke();
    } else if (brand.style === "qatar") {
      // Swept burgundy tail transition on rear fuselage
      ctx.fillStyle = "#6D1D3A";
      ctx.beginPath();
      ctx.moveTo(x + w * 0.52, y + h);
      ctx.quadraticCurveTo(x + w * 0.72, y + h * 0.30, x + w, y + h * 0.05);
      ctx.lineTo(x + w, y + h);
      ctx.closePath();
      ctx.fill();
    } else if (brand.style === "turkish") {
      ctx.strokeStyle = "#94A3B8";
      ctx.lineWidth = Math.max(3, h * 0.03);
      ctx.moveTo(x + w * 0.35, bellyY - h * 0.02);
      ctx.quadraticCurveTo(x + w * 0.65, y + h * 0.3, x + w, y + h * 0.15);
      ctx.stroke();
    } else if (brand.style !== "lufthansa" && brand.style !== "jal") {
      ctx.moveTo(x, bellyY + h * 0.04);
      ctx.lineTo(x + w, bellyY + h * 0.04);
      ctx.stroke();
    }
  }

  options.drawWindows?.();
  options.drawMask?.();

  // Bold airline billboard title on forward fuselage
  drawBillboardTitle(
    ctx,
    brand.title,
    x + w * options.titleXRatio,
    y + h * options.titleYRatio,
    options.titleMaxWidth,
    options.titleFontSize,
    brand.titleColor,
    {
      italic: brand.titleItalic,
      mirrorX: options.mirrorX,
      mirrorY: options.mirrorY,
    }
  );
}

function paintA320NeoAtlas(
  ctx: CanvasRenderingContext2D,
  baseImg: CanvasImageSource | null,
  brand: AirlineBrandSpec,
  W: number,
  H: number
) {
  ctx.fillStyle = WHITE;
  ctx.fillRect(0, 0, W, H);

  // Preserve original detailed grey wings & turbine fans first
  if (baseImg) {
    ctx.drawImage(baseImg, 0, 0, W, H);
  }

  // Clean satin aircraft grey over flat sky-blue flaps/stabs, engine pylon blob & wing tips
  ctx.fillStyle = WING_GREY;
  ctx.fillRect(W * 0.50, 0, W * 0.32, H * 0.17);
  ctx.fillRect(0, H * 0.11, W * 0.15, H * 0.11); // remove dark blue KLM pylon blob near wing root
  ctx.fillRect(W * 0.62, H * 0.35, W * 0.24, H * 0.22);
  ctx.fillRect(0, H * 0.77, W * 0.21, H * 0.23); // engine pylon/fairing box
  ctx.fillRect(W * 0.65, H * 0.72, W * 0.19, H * 0.18);

  // Upper tail fin (starboard/right)
  drawTailArtwork(ctx, W * 0.70, 0, W * 0.28, H * 0.23, brand, false);
  // Lower tail fin (port/left)
  drawTailArtwork(ctx, W * 0.70, H * 0.39, W * 0.28, H * 0.23, brand, false);

  // Starboard fuselage side (y: 0.205..0.415) — nose left, tail right
  paintFuselageBand(ctx, 0, H * 0.205, W * 0.98, H * 0.21, brand, {
    bellyStartRatio: 0.62,
    titleXRatio: 0.29,
    titleYRatio: 0.29,
    titleFontSize: 40,
    titleMaxWidth: W * 0.28,
    mirrorX: false,
    drawWindows: () => {
      drawWindowRow(ctx, W * 0.18, W * 0.72, H * 0.296, 5.5, 9, [
        { from: W * 0.73, to: W * 0.78 },
      ]);
      drawDoor(ctx, W * 0.155, H * 0.30, 19, 38);
      drawDoor(ctx, W * 0.757, H * 0.30, 19, 38);
    },
    drawMask: () =>
      drawCockpitMask(ctx, W * 0.068, H * 0.275, 58, 28, !!brand.hasBanditMask, true),
  });

  // Port fuselage side (y: 0.58..0.785) — nose left, tail right
  paintFuselageBand(ctx, 0, H * 0.58, W * 0.98, H * 0.205, brand, {
    bellyStartRatio: 0.62,
    titleXRatio: 0.29,
    titleYRatio: 0.29,
    titleFontSize: 40,
    titleMaxWidth: W * 0.28,
    mirrorX: true,
    drawWindows: () => {
      drawWindowRow(ctx, W * 0.18, W * 0.72, H * 0.669, 5.5, 9, [
        { from: W * 0.73, to: W * 0.78 },
      ]);
      drawDoor(ctx, W * 0.158, H * 0.673, 19, 38);
      drawDoor(ctx, W * 0.768, H * 0.673, 19, 38);
    },
    drawMask: () =>
      drawCockpitMask(ctx, W * 0.068, H * 0.648, 58, 28, !!brand.hasBanditMask, true),
  });

  // Engine cowling wrap (bottom center dark blue region)
  ctx.fillStyle = brand.engineColor;
  ctx.fillRect(W * 0.45, H * 0.89, W * 0.23, H * 0.11);
  // Crisp gold/accent intake lip band along leading edge
  ctx.fillStyle = brand.engineLipColor;
  ctx.fillRect(W * 0.45, H * 0.89, W * 0.23, H * 0.032);

  // Engine intake lip ring (x: 0.53..0.65, y: 0.77..0.88)
  ctx.fillStyle = brand.engineLipColor;
  ctx.beginPath();
  ctx.arc(W * 0.59, H * 0.825, W * 0.065, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#1E293B";
  ctx.beginPath();
  ctx.arc(W * 0.59, H * 0.825, W * 0.043, 0, Math.PI * 2);
  ctx.fill();

  // Keep engine fan blades pristine from base image
  if (baseImg) {
    ctx.drawImage(
      baseImg,
      W * 0.21,
      H * 0.79,
      W * 0.265,
      H * 0.16,
      W * 0.21,
      H * 0.79,
      W * 0.265,
      H * 0.16
    );
  }
}

function paintA350Atlas(
  ctx: CanvasRenderingContext2D,
  baseImg: CanvasImageSource | null,
  brand: AirlineBrandSpec,
  W: number,
  H: number
) {
  // Pure glossy aircraft white canvas (eliminates dark Airbus navy root!)
  ctx.fillStyle = WHITE;
  ctx.fillRect(0, 0, W, H);

  // Clean satin grey wings & horizontal stabilizers
  ctx.fillStyle = WING_GREY;
  ctx.fillRect(W * 0.72, H * 0.57, W * 0.28, H * 0.14); // hstab
  ctx.fillRect(W * 0.89, H * 0.02, W * 0.11, H * 0.39); // slender wing strip

  // Upper & rear fuselage chevron region (was dark navy on stock A350)
  ctx.fillStyle = WHITE;
  ctx.fillRect(W * 0.31, H * 0.54, W * 0.69, H * 0.46);

  // Tail fin artwork (both sides live at x: 0.69..1.0, y: 0.40..0.58)
  drawTailArtwork(ctx, W * 0.68, H * 0.40, W * 0.32, H * 0.19, brand, false);

  // Port upper fuselage panel (y: 0.02..0.19) — A350 UVs have inverted vertical orientation
  paintFuselageBand(ctx, 0, H * 0.02, W * 0.71, H * 0.17, brand, {
    bellyStartRatio: 0.80,
    bellyAtTop: true,
    titleXRatio: 0.36,
    titleYRatio: 0.64,
    titleFontSize: 40,
    titleMaxWidth: W * 0.28,
    mirrorX: true,
    mirrorY: true,
    drawWindows: () => {
      drawWindowRow(ctx, W * 0.22, W * 0.69, H * 0.095, 5, 9, [
        { from: W * 0.39, to: W * 0.44 },
      ]);
      drawDoor(ctx, W * 0.18, H * 0.10, 18, 36);
      drawDoor(ctx, W * 0.415, H * 0.10, 18, 36);
    },
    drawMask: () =>
      drawCockpitMask(ctx, W * 0.075, H * 0.135, 52, 24, !!brand.hasBanditMask, true),
  });

  // Starboard upper fuselage panel (y: 0.21..0.38) — A350 UVs have inverted vertical orientation
  paintFuselageBand(ctx, 0, H * 0.21, W * 0.71, H * 0.17, brand, {
    bellyStartRatio: 0.80,
    bellyAtTop: true,
    titleXRatio: 0.36,
    titleYRatio: 0.64,
    titleFontSize: 40,
    titleMaxWidth: W * 0.28,
    mirrorX: false,
    mirrorY: true,
    drawWindows: () => {
      drawWindowRow(ctx, W * 0.22, W * 0.69, H * 0.28, 5, 9, [
        { from: W * 0.39, to: W * 0.44 },
      ]);
      drawDoor(ctx, W * 0.18, H * 0.285, 18, 36);
      drawDoor(ctx, W * 0.415, H * 0.285, 18, 36);
    },
    drawMask: () =>
      drawCockpitMask(ctx, W * 0.075, H * 0.265, 52, 24, !!brand.hasBanditMask, true),
  });

  // Preserve crisp original A350 black bandit cockpit mask from embedded atlas
  if (baseImg) {
    ctx.drawImage(
      baseImg,
      W * 0.03,
      H * 0.115,
      W * 0.09,
      H * 0.055,
      W * 0.03,
      H * 0.115,
      W * 0.09,
      H * 0.055
    );
    ctx.drawImage(
      baseImg,
      W * 0.03,
      H * 0.23,
      W * 0.09,
      H * 0.06,
      W * 0.03,
      H * 0.23,
      W * 0.09,
      H * 0.06
    );
  }

  // Crown / upper fuselage roof stays pure glossy aircraft white
  ctx.fillStyle = brand.fuselageColor;
  ctx.fillRect(0, H * 0.38, W * 0.71, H * 0.14);

  // Lower fuselage window rows (y: 0.62..0.95) — keep spine & crown pure glossy white
  ctx.fillStyle = brand.fuselageColor;
  ctx.fillRect(0, H * 0.62, W * 0.48, H * 0.34);
  drawWindowRow(ctx, W * 0.02, W * 0.42, H * 0.695, 5, 9);
  drawDoor(ctx, W * 0.445, H * 0.70, 18, 36);
  drawWindowRow(ctx, W * 0.02, W * 0.42, H * 0.865, 5, 9);
  drawDoor(ctx, W * 0.435, H * 0.87, 18, 36);

  // Engine cowling wrap & intake lip
  ctx.fillStyle = brand.engineColor;
  ctx.fillRect(W * 0.71, H * 0.135, W * 0.185, H * 0.185);
  ctx.fillStyle = brand.engineLipColor;
  ctx.fillRect(W * 0.71, H * 0.135, W * 0.185, H * 0.022);
  ctx.fillStyle = WING_GREY;
  ctx.fillRect(W * 0.71, 0, W * 0.105, H * 0.115);

  // Intake lip ring (x: 0.745..0.805, y: 0.33..0.39)
  ctx.fillStyle = brand.engineLipColor;
  ctx.beginPath();
  ctx.arc(W * 0.775, H * 0.36, W * 0.032, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#1E293B";
  ctx.beginPath();
  ctx.arc(W * 0.775, H * 0.36, W * 0.02, 0, Math.PI * 2);
  ctx.fill();

  // Preserve original turbine fan blade & spinner
  if (baseImg) {
    ctx.drawImage(
      baseImg,
      W * 0.805,
      H * 0.01,
      W * 0.13,
      H * 0.13,
      W * 0.805,
      H * 0.01,
      W * 0.13,
      H * 0.13
    );
  }
}

function paintA380Atlas(
  ctx: CanvasRenderingContext2D,
  baseImg: CanvasImageSource | null,
  brand: AirlineBrandSpec,
  W: number,
  H: number
) {
  ctx.fillStyle = WHITE;
  ctx.fillRect(0, 0, W, H);
  if (baseImg) {
    ctx.drawImage(baseImg, 0, 0, W, H);
  }

  // Keep wings clean satin grey
  ctx.fillStyle = WING_GREY;
  ctx.fillRect(W * 0.46, 0, W * 0.19, H * 0.13);

  // Tail fins (upper + lower right)
  drawTailArtwork(ctx, W * 0.67, 0, W * 0.33, H * 0.31, brand, false);
  drawTailArtwork(ctx, W * 0.67, H * 0.24, W * 0.33, H * 0.29, brand, false);

  // Double-deck fuselage band (y: 0.42..0.595)
  paintFuselageBand(ctx, 0, H * 0.42, W * 0.82, H * 0.175, brand, {
    bellyStartRatio: 0.76,
    titleXRatio: 0.35,
    titleYRatio: 0.22,
    titleFontSize: 34,
    titleMaxWidth: W * 0.3,
    mirrorX: true,
    drawWindows: () => {
      drawWindowRow(ctx, W * 0.18, W * 0.76, H * 0.478, 4.5, 7);
      drawWindowRow(ctx, W * 0.12, W * 0.70, H * 0.511, 4.5, 7);
      drawDoor(ctx, W * 0.105, H * 0.515, 13, 27);
      drawDoor(ctx, W * 0.24, H * 0.515, 13, 27);
      drawDoor(ctx, W * 0.30, H * 0.482, 13, 27);
      drawDoor(ctx, W * 0.56, H * 0.482, 13, 27);
      drawDoor(ctx, W * 0.70, H * 0.515, 13, 27);
    },
    drawMask: () =>
      drawCockpitMask(ctx, W * 0.04, H * 0.502, 34, 16, !!brand.hasBanditMask, true),
  });

  // Engine cowling wrap (x: 0.13..0.34, y: 0.02..0.13)
  ctx.fillStyle = brand.engineColor;
  ctx.fillRect(W * 0.13, H * 0.015, W * 0.20, H * 0.11);
  ctx.fillStyle = brand.engineLipColor;
  ctx.fillRect(W * 0.13, H * 0.015, W * 0.022, H * 0.11);
  ctx.fillStyle = WING_GREY;
  ctx.fillRect(W * 0.13, H * 0.0, W * 0.29, H * 0.02);

  if (baseImg) {
    ctx.drawImage(
      baseImg,
      0,
      0,
      W * 0.12,
      H * 0.12,
      0,
      0,
      W * 0.12,
      H * 0.12
    );
  }
}

function paintB777Atlas(
  ctx: CanvasRenderingContext2D,
  baseImg: CanvasImageSource | null,
  brand: AirlineBrandSpec,
  W: number,
  H: number
) {
  ctx.fillStyle = WHITE;
  ctx.fillRect(0, 0, W, H);
  // Start with the super crisp Boeing 777 white paintkit (preserves doors, grey wings, stabilizers, rivets!)
  if (baseImg) {
    ctx.drawImage(baseImg, 0, 0, W, H);
  }

  // Left (port) fuselage side: y 0.14..0.255 (nose LEFT, tail RIGHT)
  paintFuselageBand(ctx, 0, H * 0.14, W * 0.88, H * 0.118, brand, {
    bellyStartRatio: 0.72,
    titleXRatio: 0.27,
    titleYRatio: 0.27,
    titleFontSize: 56,
    titleMaxWidth: W * 0.28,
    mirrorX: false,
    drawWindows: () => {
      drawWindowRow(ctx, W * 0.11, W * 0.80, H * 0.193, 6, 12, [
        { from: W * 0.22, to: W * 0.25 },
        { from: W * 0.435, to: W * 0.46 },
        { from: W * 0.625, to: W * 0.65 },
      ]);
      drawDoor(ctx, W * 0.092, H * 0.196, 26, 54);
      drawDoor(ctx, W * 0.236, H * 0.196, 26, 54);
      drawDoor(ctx, W * 0.448, H * 0.196, 26, 54);
      drawDoor(ctx, W * 0.635, H * 0.196, 26, 54);
      drawDoor(ctx, W * 0.812, H * 0.196, 26, 54);
    },
    drawMask: () =>
      drawCockpitMask(ctx, W * 0.033, H * 0.188, 66, 30, !!brand.hasBanditMask, true),
  });
  drawTailArtwork(ctx, W * 0.825, H * 0.02, W * 0.17, H * 0.165, brand, false);

  // Right (starboard) fuselage side: y 0.395..0.505 (tail LEFT, nose RIGHT)
  paintFuselageBand(ctx, W * 0.12, H * 0.395, W * 0.88, H * 0.112, brand, {
    bellyStartRatio: 0.72,
    titleXRatio: 0.73,
    titleYRatio: 0.27,
    titleFontSize: 56,
    titleMaxWidth: W * 0.28,
    mirrorX: false,
    drawWindows: () => {
      drawWindowRow(ctx, W * 0.20, W * 0.89, H * 0.435, 6, 12, [
        { from: W * 0.35, to: W * 0.38 },
        { from: W * 0.54, to: W * 0.57 },
        { from: W * 0.75, to: W * 0.78 },
      ]);
      drawDoor(ctx, W * 0.188, H * 0.44, 26, 54);
      drawDoor(ctx, W * 0.365, H * 0.44, 26, 54);
      drawDoor(ctx, W * 0.555, H * 0.44, 26, 54);
      drawDoor(ctx, W * 0.765, H * 0.44, 26, 54);
      drawDoor(ctx, W * 0.908, H * 0.44, 26, 54);
    },
    drawMask: () =>
      drawCockpitMask(ctx, W * 0.967, H * 0.432, 66, 30, !!brand.hasBanditMask, false),
  });
  drawTailArtwork(ctx, 0, H * 0.265, W * 0.175, H * 0.165, brand, true);

  // Engine cowling panels (x: 0.25..0.64, y: 0.00..0.13)
  ctx.fillStyle = brand.engineColor;
  ctx.fillRect(W * 0.25, 0, W * 0.39, H * 0.135);
  // Gold / accent intake lip strip on leading edge
  ctx.fillStyle = brand.engineLipColor;
  ctx.fillRect(W * 0.25, 0, W * 0.025, H * 0.135);
  ctx.fillRect(W * 0.615, 0, W * 0.025, H * 0.135);
  ctx.fillRect(W * 0.25, H * 0.118, W * 0.39, H * 0.017);
}

export interface PaintedLiveryMaps {
  map: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
  dispose: () => void;
}

const mapCache = new Map<string, PaintedLiveryMaps>();

export function buildLiveryTextureMaps(
  kind: CommercialAtlasKind,
  baseTexture: THREE.Texture | null | undefined,
  livery: ILiveryOption
): PaintedLiveryMaps {
  const cacheKey = `${kind}::${livery.id}::${livery.tailColor}::${livery.engineColor}`;
  const cached = mapCache.get(cacheKey);
  if (cached) return cached;

  const size = kind === "b777" ? 2048 : 1024;
  const colorCanvas = document.createElement("canvas");
  colorCanvas.width = size;
  colorCanvas.height = size;
  const ctx = colorCanvas.getContext("2d");

  const baseImg = (baseTexture?.image as CanvasImageSource | undefined) ?? null;
  const brand = getAirlineBrandSpec(livery);

  if (ctx) {
    if (kind === "a320neo") paintA320NeoAtlas(ctx, baseImg, brand, size, size);
    else if (kind === "a350") paintA350Atlas(ctx, baseImg, brand, size, size);
    else if (kind === "a380") paintA380Atlas(ctx, baseImg, brand, size, size);
    else paintB777Atlas(ctx, baseImg, brand, size, size);
  }

  // Per-pixel roughness map: glossy white fuselage (0.22), satin grey wings (0.36)
  const roughCanvas = document.createElement("canvas");
  roughCanvas.width = 512;
  roughCanvas.height = 512;
  const rctx = roughCanvas.getContext("2d");
  if (rctx) {
    // 0.22 * 255 = 56
    rctx.fillStyle = "rgb(56, 56, 56)";
    rctx.fillRect(0, 0, 512, 512);
    // Satin aircraft grey wing regions: 0.36 * 255 = 92
    rctx.fillStyle = "rgb(92, 92, 92)";
    if (kind === "b777") {
      rctx.fillRect(0, 256, 512, 256);
    } else if (kind === "a320neo") {
      rctx.fillRect(0, 0, 355, 108);
      rctx.fillRect(0, 208, 355, 92);
    } else if (kind === "a380") {
      rctx.fillRect(0, 302, 512, 210);
    } else if (kind === "a350") {
      rctx.fillRect(368, 290, 144, 72);
      rctx.fillRect(456, 10, 56, 200);
    }
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  map.flipY = false;
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;
  map.needsUpdate = true;

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.flipY = false;
  roughnessMap.needsUpdate = true;

  const result: PaintedLiveryMaps = {
    map,
    roughnessMap,
    dispose: () => {
      map.dispose();
      roughnessMap.dispose();
    },
  };
  mapCache.set(cacheKey, result);
  return result;
}
