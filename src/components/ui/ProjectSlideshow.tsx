import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import Lenis from "lenis";
import { ArrowDown, ArrowLeft, ExternalLink, Github } from "lucide-react";
import type { ResolvedProject } from "@/lib/resolve-images";
import { getIcon } from "@/utils/getIcon";
import { FILL_STYLE } from "@/lib/img";

interface ProjectSlideshowProps {
    projects: ResolvedProject[];
    startIndex: number;
    /** Where the clicked card (or hero) is on screen; the slide grows from it */
    originRect: DOMRect;
    /** Scrolls the page to the card for `index` and returns its rect to shrink into */
    getReturnRect: (index: number) => DOMRect | null;
    onClosed: () => void;
}

const SLIDE_MS = 1.1;

/**
 * Full-screen project slideshow (wipe between projects, centred title,
 * counter and thumbnail strip) with a project view that opens on top.
 */
export function ProjectSlideshow({ projects, startIndex, originRect, getReturnRect, onClosed }: ProjectSlideshowProps) {
    const n = projects.length;
    const [index, setIndex] = useState(startIndex);
    const [detailOpen, setDetailOpen] = useState(false);

    const rootRef = useRef<HTMLDivElement>(null);
    const bgRef = useRef<HTMLDivElement>(null);
    const uiRef = useRef<HTMLDivElement>(null);
    const titleRef = useRef<HTMLButtonElement>(null);
    const slideRefs = useRef<(HTMLDivElement | null)[]>([]);
    const detailRef = useRef<HTMLDivElement>(null);
    const busy = useRef(true); // locked until the open animation ends
    const indexRef = useRef(startIndex);

    // Grow the clicked card into the full-screen slide
    useLayoutEffect(() => {
        const slide = slideRefs.current[startIndex];
        if (!slide) return;
        rootRef.current?.focus({ preventScroll: true });

        const ctx = gsap.context(() => {
            gsap.set(slide, { autoAlpha: 1, zIndex: 2 });
            gsap.fromTo(bgRef.current, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.45, ease: "power2.out" });
            // Cards have no scrim, so darken gradually instead of on the first frame
            gsap.fromTo(
                slide.querySelector(".slideshow-scrim"),
                { opacity: 0 },
                { opacity: 1, duration: 0.9, ease: "power2.inOut" }
            );
            gsap.fromTo(
                slide,
                {
                    left: originRect.left,
                    top: originRect.top,
                    width: originRect.width,
                    height: originRect.height,
                    borderRadius: 8,
                },
                {
                    left: 0,
                    top: 0,
                    width: window.innerWidth,
                    height: window.innerHeight,
                    borderRadius: 0,
                    duration: 0.9,
                    ease: "power3.inOut",
                    onComplete: () => {
                        gsap.set(slide, { clearProps: "left,top,width,height,borderRadius" });
                        busy.current = false;
                    },
                }
            );
            gsap.fromTo(
                uiRef.current ? Array.from(uiRef.current.children) : [],
                { autoAlpha: 0, y: 16 },
                { autoAlpha: 1, y: 0, duration: 0.6, ease: "power2.out", stagger: 0.05, delay: 0.55 }
            );
        }, rootRef);

        return () => ctx.revert();
        // Runs once on mount; the origin is fixed for this opening
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const goTo = useCallback(
        (target: number, dir: 1 | -1) => {
            const from = indexRef.current;
            if (busy.current || target === from) return;
            const cur = slideRefs.current[from];
            const nxt = slideRefs.current[target];
            if (!cur || !nxt) return;
            busy.current = true;

            const startClip = dir > 0 ? "inset(0% 0% 0% 100%)" : "inset(0% 100% 0% 0%)";
            const nxtImg = nxt.querySelector(".slideshow-img");

            gsap.set(cur, { zIndex: 2 });
            gsap.set(nxt, { autoAlpha: 1, zIndex: 3, clipPath: startClip });

            gsap.timeline({
                defaults: { duration: SLIDE_MS, ease: "power3.inOut" },
                onComplete: () => {
                    gsap.set(cur, { autoAlpha: 0, zIndex: 1 });
                    gsap.set(nxt, { zIndex: 2, clearProps: "clipPath" });
                    busy.current = false;
                },
            })
                .to(nxt, { clipPath: "inset(0% 0% 0% 0%)" }, 0)
                .fromTo(nxtImg, { scale: 1.08 }, { scale: 1 }, 0)
                .to(titleRef.current, { autoAlpha: 0, y: -12, duration: 0.35, ease: "power2.in" }, 0)
                .add(() => {
                    indexRef.current = target;
                    setIndex(target);
                }, 0.4)
                .fromTo(
                    titleRef.current,
                    { autoAlpha: 0, y: 12 },
                    { autoAlpha: 1, y: 0, duration: 0.55, ease: "power2.out" },
                    0.45
                );
        },
        []
    );

    const step = useCallback(
        (dir: 1 | -1) => goTo((indexRef.current + dir + n) % n, dir),
        [goTo, n]
    );

    const close = useCallback(() => {
        if (busy.current) return;
        busy.current = true;
        const i = indexRef.current;
        const slide = slideRefs.current[i];
        gsap.to(uiRef.current, { autoAlpha: 0, duration: 0.25 });

        const rect = getReturnRect(i);
        if (!slide || !rect) {
            onClosed();
            return;
        }
        // End looking exactly like the card (no scrim, same shadow) so the
        // hand-over to the filmstrip has no visible pop
        gsap.to(slide, {
            left: rect.left,
            top: rect.top,
            width: rect.width,
            height: rect.height,
            borderRadius: 8,
            boxShadow: "0 10px 40px rgba(17, 16, 15, 0.12)",
            duration: 0.85,
            ease: "power3.inOut",
            onComplete: onClosed,
        });
        gsap.to(slide.querySelector(".slideshow-scrim"), { opacity: 0, duration: 0.7, ease: "power2.inOut" });
        gsap.to(bgRef.current, { autoAlpha: 0, duration: 0.45, delay: 0.35, ease: "power2.in" });
    }, [getReturnRect, onClosed]);

    // Project view: slides up over the slideshow
    const openDetail = useCallback(() => {
        if (busy.current) return;
        setDetailOpen(true);
    }, []);

    useLayoutEffect(() => {
        if (!detailOpen || !detailRef.current) return;
        const panel = detailRef.current;
        busy.current = true;
        gsap.fromTo(
            panel,
            { yPercent: 100 },
            {
                yPercent: 0,
                duration: 0.8,
                ease: "power3.out",
                onComplete: () => {
                    // A transform would trap the fixed back button and minimap
                    gsap.set(panel, { clearProps: "transform" });
                    busy.current = false;
                },
            }
        );
    }, [detailOpen]);

    const closeDetail = useCallback(() => {
        const panel = detailRef.current;
        if (busy.current || !panel) return;
        busy.current = true;
        gsap.to(panel, {
            yPercent: 100,
            duration: 0.6,
            ease: "power3.in",
            onComplete: () => {
                busy.current = false;
                setDetailOpen(false);
            },
        });
    }, []);

    // Wheel, keys and swipes: up/down returns to the filmstrip, left/right switches project
    useEffect(() => {
        const root = rootRef.current;
        if (!root) return;

        const onWheel = (e: WheelEvent) => {
            if (detailOpen) return;
            if (Math.abs(e.deltaY) >= Math.abs(e.deltaX)) {
                if (Math.abs(e.deltaY) >= 20) close();
            } else if (Math.abs(e.deltaX) >= 20) {
                step(e.deltaX > 0 ? 1 : -1);
            }
        };

        const onKey = (e: KeyboardEvent) => {
            if (e.key === "Escape") {
                e.preventDefault();
                if (detailOpen) closeDetail();
                else close();
                return;
            }
            if (detailOpen) return;
            if (e.key === "ArrowRight") step(1);
            else if (e.key === "ArrowLeft") step(-1);
            else if (["ArrowUp", "ArrowDown", "PageUp", "PageDown"].includes(e.key)) close();
            else if (e.key === "Enter") openDetail();
        };

        let sx = 0;
        let sy = 0;
        const onDown = (e: PointerEvent) => {
            sx = e.clientX;
            sy = e.clientY;
        };
        const onUp = (e: PointerEvent) => {
            if (detailOpen || e.pointerType === "mouse") return;
            const dx = e.clientX - sx;
            const dy = e.clientY - sy;
            if (Math.max(Math.abs(dx), Math.abs(dy)) < 50) return;
            if (Math.abs(dx) > Math.abs(dy)) step(dx < 0 ? 1 : -1);
            else close();
        };

        root.addEventListener("wheel", onWheel, { passive: true });
        window.addEventListener("keydown", onKey);
        root.addEventListener("pointerdown", onDown);
        root.addEventListener("pointerup", onUp);
        return () => {
            root.removeEventListener("wheel", onWheel);
            window.removeEventListener("keydown", onKey);
            root.removeEventListener("pointerdown", onDown);
            root.removeEventListener("pointerup", onUp);
        };
    }, [detailOpen, step, close, closeDetail, openDetail]);

    const project = projects[index];

    return (
        <div
            ref={rootRef}
            className="slideshow"
            role="dialog"
            aria-modal="true"
            aria-label={`${project.title} (${index + 1} of ${n})`}
            tabIndex={-1}
            data-lenis-prevent
        >
            <div ref={bgRef} className="slideshow-bg" />

            {projects.map((p, i) => (
                <div
                    key={p.slug}
                    ref={(el) => {
                        slideRefs.current[i] = el;
                    }}
                    className="slideshow-slide"
                    onClick={openDetail}
                >
                    <img
                        src={p.image.src}
                        srcSet={p.image.srcSet}
                        sizes="100vw"
                        alt=""
                        className="slideshow-img"
                        style={FILL_STYLE}
                        decoding="async"
                        loading={i === startIndex ? "eager" : "lazy"}
                        fetchPriority={i === startIndex ? "high" : undefined}
                    />
                    <span className="slideshow-scrim" />
                </div>
            ))}

            <div ref={uiRef} className="slideshow-ui">
                <button type="button" className="slideshow-plus slideshow-plus-left" onClick={() => step(-1)} aria-label="Previous project">
                    +
                </button>
                <button ref={titleRef} type="button" className="slideshow-title" onClick={openDetail}>
                    <span className="slideshow-title-text">{project.title}</span>
                    <span className="slideshow-title-hint">View project</span>
                </button>
                <button type="button" className="slideshow-plus slideshow-plus-right" onClick={() => step(1)} aria-label="Next project">
                    +
                </button>

                <div className="slideshow-counter" aria-hidden="true">
                    {index + 1}&nbsp;—&nbsp;{n}
                </div>

                <div className="slideshow-thumbs">
                    {projects.map((p, i) => (
                        <button
                            key={p.slug}
                            type="button"
                            className={`slideshow-thumb${i === index ? " is-active" : ""}`}
                            onClick={() => goTo(i, i > indexRef.current ? 1 : -1)}
                            aria-label={`Show ${p.title}`}
                        >
                            <img src={p.image.src} srcSet={p.image.srcSet} sizes="64px" alt="" style={FILL_STYLE} decoding="async" loading="lazy" />
                        </button>
                    ))}
                </div>
            </div>

            {detailOpen && (
                <ProjectView ref={detailRef} project={project} index={index} total={n} onBack={closeDetail} />
            )}
        </div>
    );
}

interface ProjectViewProps {
    project: ResolvedProject;
    index: number;
    total: number;
    onBack: () => void;
    ref: React.Ref<HTMLDivElement>;
}

function ProjectView({ project, index, total, onBack, ref }: ProjectViewProps) {
    const images = [project.image, ...(project.gallery ?? [])];
    const hasGallery = images.length > 1;
    const scrollerRef = useRef<HTMLDivElement | null>(null);
    const contentRef = useRef<HTMLDivElement>(null);
    const lenisRef = useRef<Lenis | null>(null);
    const [active, setActive] = useState(0);

    const setRefs = (el: HTMLDivElement | null) => {
        scrollerRef.current = el;
        if (typeof ref === "function") ref(el);
        else if (ref) (ref as React.RefObject<HTMLDivElement | null>).current = el;
    };

    // Smooth-scroll the view with its own Lenis (the page's one is stopped)
    // and highlight the minimap item nearest the middle of the screen
    useEffect(() => {
        const wrapper = scrollerRef.current;
        const content = contentRef.current;
        if (!wrapper || !content) return;

        const lenis = new Lenis({
            wrapper,
            content,
            autoRaf: true,
            duration: 1.2,
            easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
            smoothWheel: true,
        });
        lenisRef.current = lenis;

        if (hasGallery) {
            const items = Array.from(content.querySelectorAll<HTMLElement>("[data-pv-item]"));
            lenis.on("scroll", () => {
                const mid = window.innerHeight / 2;
                let best = 0;
                let bestDist = Infinity;
                items.forEach((el, i) => {
                    const r = el.getBoundingClientRect();
                    const d = Math.abs(r.top + r.height / 2 - mid);
                    if (d < bestDist) {
                        bestDist = d;
                        best = i;
                    }
                });
                setActive(best);
            });
        }

        return () => {
            lenis.destroy();
            lenisRef.current = null;
        };
    }, [hasGallery]);

    const scrollToItem = (i: number) => {
        const el = contentRef.current?.querySelectorAll<HTMLElement>("[data-pv-item]")[i];
        const wrapper = scrollerRef.current;
        if (!el || !wrapper) return;
        // Centre each screenshot (the first item starts at the top)
        const offset = i === 0 ? 0 : Math.min(0, -(wrapper.clientHeight - el.offsetHeight) / 2);
        lenisRef.current?.scrollTo(el, { offset });
    };

    return (
        <div ref={setRefs} className="pv" data-lenis-prevent>
            <button type="button" className="pv-back" onClick={onBack}>
                <ArrowLeft size={16} />
                Back
            </button>
            <div className="pv-counter" aria-hidden="true">
                {index + 1}&nbsp;—&nbsp;{total}
            </div>

            <div ref={contentRef}>
                <section className="pv-hero" data-pv-item>
                    <div className="pv-hero-media">
                        <img
                            src={project.image.src}
                            srcSet={project.image.srcSet}
                            sizes="62vw"
                            alt={project.title}
                            className="pv-hero-img"
                            style={FILL_STYLE}
                            decoding="async"
                            loading="lazy"
                        />
                    </div>
                    <div className="pv-hero-info">
                        <span className="pv-category">{project.category}</span>
                        <h2 className="pv-title">{project.title}</h2>
                        <p className="pv-desc">{project.description}</p>
                        <ul className="pv-tech">
                            {project.technologies.map((tech) => {
                                const Icon = getIcon(tech.icon);
                                return (
                                    <li key={tech.name}>
                                        <Icon size={15} />
                                        {tech.name}
                                    </li>
                                );
                            })}
                        </ul>
                        <div className="pv-actions">
                            {project.github && (
                                <a href={project.github} target="_blank" rel="noopener noreferrer" className="pv-btn primary">
                                    <Github size={17} />
                                    GitHub
                                </a>
                            )}
                            {project.live && (
                                <a href={project.live} target="_blank" rel="noopener noreferrer" className="pv-btn secondary">
                                    <ExternalLink size={17} />
                                    Live site
                                </a>
                            )}
                        </div>
                        {hasGallery && (
                            <span className="pv-scroll">
                                Scroll down
                                <ArrowDown size={14} />
                            </span>
                        )}
                    </div>
                </section>

                {hasGallery && (
                    <section className="pv-gallery">
                        {images.slice(1).map((img, i) => (
                            <figure key={i} data-pv-item>
                                <img
                                    src={img.src}
                                    srcSet={img.srcSet}
                                    sizes="(max-width: 768px) 100vw, 1100px"
                                    alt={`${project.title} screenshot ${i + 2}`}
                                    width={img.width}
                                    height={img.height}
                                    decoding="async"
                                    loading="lazy"
                                    style={{ color: "transparent", width: "100%", height: "auto" }}
                                />
                            </figure>
                        ))}
                    </section>
                )}
            </div>

            {hasGallery && (
                <nav className="pv-minimap" aria-label="Screenshots">
                    {images.map((img, i) => (
                        <button
                            key={i}
                            type="button"
                            className={i === active ? "is-active" : undefined}
                            onClick={() => scrollToItem(i)}
                            aria-label={`Go to screenshot ${i + 1}`}
                        >
                            <img src={img.src} srcSet={img.srcSet} sizes="56px" alt="" style={FILL_STYLE} decoding="async" loading="lazy" />
                        </button>
                    ))}
                </nav>
            )}
        </div>
    );
}
