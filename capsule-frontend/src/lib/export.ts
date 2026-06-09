"use client";

import html2canvas from "html2canvas";
import { jsPDF } from "jspdf";
import JSZip from "jszip";
import type { WeeklyCapsule } from "@/lib/api";

export async function exportPng(elementId: string, filename: string) {
  const el = document.getElementById(elementId);
  if (!el) throw new Error("Export target not found");
  const canvas = await html2canvas(el, {
    backgroundColor: "#0a0a0f",
    scale: 2,
    useCORS: true,
  });
  const link = document.createElement("a");
  link.download = filename;
  link.href = canvas.toDataURL("image/png");
  link.click();
}

export async function exportPdf(elementId: string, capsule: WeeklyCapsule) {
  const el = document.getElementById(elementId);
  if (!el) throw new Error("Export target not found");
  const canvas = await html2canvas(el, { scale: 2, useCORS: true });
  const img = canvas.toDataURL("image/png");
  const pdf = new jsPDF({ orientation: "portrait", unit: "px", format: "a4" });
  const w = pdf.internal.pageSize.getWidth();
  const h = (canvas.height * w) / canvas.width;
  pdf.setFontSize(18);
  pdf.text(capsule.title, 20, 30);
  pdf.setFontSize(10);
  const lines = pdf.splitTextToSize(capsule.story, w - 40);
  pdf.text(lines, 20, 50);
  pdf.addImage(img, "PNG", 0, 80, w, Math.min(h, 500));
  pdf.save(`${capsule.title.replace(/\s+/g, "-")}.pdf`);
}

export async function exportZip(capsule: WeeklyCapsule) {
  const zip = new JSZip();
  zip.file(
    "story.txt",
    `${capsule.title}\n\n${capsule.story}\n\n${capsule.vibe_summary}`,
  );
  zip.file("mood-data.json", JSON.stringify(capsule.mood_distribution, null, 2));
  zip.file("memories.json", JSON.stringify(capsule.elements_layout, null, 2));
  if (capsule.playlist) {
    zip.file("playlist.txt", capsule.playlist.track_names.join("\n"));
  }
  const blob = await zip.generateAsync({ type: "blob" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = `capsule-${capsule.id}.zip`;
  link.click();
}

export function exportStoryTxt(capsule: WeeklyCapsule) {
  const blob = new Blob(
    [`# ${capsule.title}\n\n${capsule.story}\n\n— ${capsule.vibe_summary}`],
    { type: "text/plain" },
  );
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = `${capsule.title.replace(/\s+/g, "-")}-story.txt`;
  link.click();
}
