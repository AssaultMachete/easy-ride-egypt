const dateFmt = new Intl.DateTimeFormat("ar-EG", {
  weekday: "long",
  year: "numeric",
  month: "long",
  day: "numeric",
});

const dateShort = new Intl.DateTimeFormat("ar-EG", {
  year: "numeric",
  month: "long",
  day: "numeric",
});

export const formatDate = (d: Date | string) =>
  dateFmt.format(typeof d === "string" ? new Date(d) : d);

export const formatDateShort = (d: Date | string) =>
  dateShort.format(typeof d === "string" ? new Date(d) : d);

export const formatEGP = (n: number) =>
  new Intl.NumberFormat("ar-EG").format(n) + " جنيه مصري";

export const formatDuration = (mins: number) => {
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  if (h === 0) return `${m} دقيقة`;
  if (m === 0) return `${h} ساعة`;
  return `${h} ساعة و${m} دقيقة`;
};
