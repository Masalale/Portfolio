import type { ResolvedProject } from "@/lib/resolve-images";
import { FILL_STYLE } from "@/lib/img";

interface WorkCardProps {
    project: ResolvedProject;
    index: number;
    onOpen: (index: number) => void;
}

/**
 * Image-only portrait card in the My Work filmstrip. The title is shown in
 * the full-screen slideshow; the caption is only visible on mobile.
 *
 * The outer button keeps its layout box untouched (ScrollTrigger measures it
 * for the image parallax); the zoom-in morph transforms `.work-card-inner`.
 */
export function WorkCard({ project, index, onOpen }: WorkCardProps) {
    return (
        <button
            type="button"
            className="work-card"
            data-index={index}
            onClick={() => onOpen(index)}
            aria-label={`Open ${project.title}`}
        >
            <span className="work-card-inner">
                <img
                    src={project.image.src}
                    srcSet={project.image.srcSet}
                    sizes="(max-width: 768px) 90vw, 40vh"
                    alt=""
                    className="work-card-img"
                    style={FILL_STYLE}
                    decoding="async"
                    loading={index < 3 ? "eager" : "lazy"}
                    fetchPriority={index < 3 ? "high" : undefined}
                />
            </span>
            <span className="work-card-caption">{project.title}</span>
        </button>
    );
}
