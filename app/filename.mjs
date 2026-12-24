export function downloadName(name, now = new Date()) {
  const pair = (value) => String(value).padStart(2, "0");
  const date = [now.getDate(), now.getMonth() + 1, now.getFullYear() % 100]
    .map(pair)
    .join("");
  const time = pair(now.getHours()) + pair(now.getMinutes());
  return name.replace(/\.pdf$/i, "") + "-" + date + "-" + time + ".pdf";
}
