export function hasTeamMemberPhoto(image: string | null | undefined): image is string {
  if (!image) return false;
  const filename = image.split("?")[0].split("/").pop()?.toLowerCase();
  return Boolean(filename && filename !== "noimageimage.svg" && filename !== "no-image-available.svg");
}

export function getTeamMemberInitials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => Array.from(part)[0]?.toUpperCase() ?? "")
    .join("");
}
