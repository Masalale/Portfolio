"use client";

import Image from "next/image";
import type { Project } from "@/data/projects";

interface WorkCardProps {
    project: Project;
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
                <Image
                    src={project.image}
                    alt=""
                    fill
                    className="work-card-img"
                    sizes="(max-width: 768px) 90vw, 40vh"
                    priority={index < 3}
                />
            </span>
            <span className="work-card-caption">{project.title}</span>
        </button>
    );
}
