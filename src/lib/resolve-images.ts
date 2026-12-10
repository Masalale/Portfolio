import { getImage } from "astro:assets";
import type { ImageMetadata } from "astro";
import type { Project } from "@/data/projects";

// Server-only: imported from .astro frontmatter, never from a React island.

export type ResolvedImage = { src: string; srcSet: string; width: number; height: number };

export type ResolvedProject = Omit<Project, "image" | "gallery"> & {
  image: ResolvedImage;
  gallery?: ResolvedImage[];
};

const WIDTHS = [128, 256, 640, 1080, 1920];

async function resolveImage(image: ImageMetadata): Promise<ResolvedImage> {
  const widths = WIDTHS.filter((w) => w <= image.width);
  if (image.width < 1920 && !widths.includes(image.width)) widths.push(image.width);

  const result = await getImage({ src: image, format: "webp", quality: 85, widths });
  const largest = result.srcSet.values[result.srcSet.values.length - 1];

  return {
    src: largest?.url ?? result.src,
    srcSet: result.srcSet.attribute,
    width: image.width,
    height: image.height,
  };
}

export async function resolveProjects(projects: Project[]): Promise<ResolvedProject[]> {
  return Promise.all(
    projects.map(async ({ image, gallery, ...rest }) => ({
      ...rest,
      image: await resolveImage(image),
      ...(gallery ? { gallery: await Promise.all(gallery.map(resolveImage)) } : {}),
    }))
  );
}
