import { useState, useEffect, useRef, useCallback } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { ResolvedProject } from "@/lib/resolve-images";
import { WorkCard } from "@/components/ui/WorkCard";
import { ProjectSlideshow } from "@/components/ui/ProjectSlideshow";
import { getLenis } from "@/lib/smooth-scroll";
import { FILL_STYLE } from "@/lib/img";
import { Plus } from "lucide-react";

if (typeof window !== "undefined") {
    gsap.registerPlugin(ScrollTrigger);
}

// The pinned hero -> filmstrip sequence is desktop-only. At 768px and below
// the CSS stacks the cards vertically and tapping one opens the slideshow.
const DESKTOP = "(min-width: 769px)";

// The shrink and the card growth must not slow to a stop where the filmstrip
// takes over, or steady scrolling stalls for a moment at the seam. Lenis
// smoothing already softens the start and end of each scroll.
const SHRINK_EASE = "none";
const GROW_EASE = "none";
// Lenis already smooths the scroll. Extra scrub smoothing per phase only adds
// lag, and phases smoothed separately slow down where they meet.
const SCRUB: boolean | number = true;

interface OpenState {
    index: number;
    rect: DOMRect;
}

interface HorizontalWorkReelProps {
    projects: ResolvedProject[];
}

export function HorizontalWorkReel({ projects }: HorizontalWorkReelProps) {
    const sectionRef = useRef<HTMLElement>(null);
    const trackRef = useRef<HTMLDivElement>(null);
    const titleRef = useRef<HTMLHeadingElement>(null);
    const heroRef = useRef<HTMLButtonElement>(null);
    const heroInfoRef = useRef<HTMLDivElement>(null);
    const heroScrimRef = useRef<HTMLSpanElement>(null);
    const thumbsRef = useRef<HTMLDivElement>(null);
    const counterRef = useRef<HTMLDivElement>(null);
    const counterNumRef = useRef<HTMLSpanElement>(null);
    const centerRef = useRef<HTMLDivElement>(null);
    const heroUiRef = useRef<HTMLDivElement>(null);
    const introStRef = useRef<ScrollTrigger | null>(null);
    const zoomStRef = useRef<ScrollTrigger | null>(null);
    const travelStRef = useRef<ScrollTrigger | null>(null);

    const [open, setOpen] = useState<OpenState | null>(null);
    const count = projects.length;

    const cardAt = (index: number) =>
        trackRef.current?.querySelector<HTMLElement>(`.work-card[data-index="${index}"]`) ?? null;

    const openAt = useCallback(
        (index: number, rect?: DOMRect) => {
            const card = cardAt(index);
            const origin =
                rect ?? (card?.querySelector(".work-card-inner") ?? card)?.getBoundingClientRect();
            if (!origin) return;
            getLenis()?.stop();
            document.body.style.overflow = "hidden";
            setOpen({ index, rect: origin });
        },
        []
    );

    // Before the slideshow shrinks back into a card, move the page so that
    // card sits in the centre of the filmstrip, then report where it is.
    const getReturnRect = useCallback(
        (index: number): DOMRect | null => {
            const card = cardAt(index);
            if (!card) return null;

            const lenis = getLenis();
            const scrollTo = (y: number) => {
                if (lenis) lenis.scrollTo(y, { immediate: true, force: true });
                else window.scrollTo(0, y);
            };

            const travel = travelStRef.current;
            if (travel && window.matchMedia(DESKTOP).matches) {
                const t = count > 1 ? index / (count - 1) : 0;
                scrollTo(travel.start + t * (travel.end - travel.start));
                ScrollTrigger.update();
                // Skip any scrub lag so the card is already at rest. With
                // `scrub: true` there is no lag tween and nothing to skip.
                for (const st of [introStRef.current, zoomStRef.current, travel]) {
                    const lag = st?.getTween();
                    if (lag && typeof lag.progress === "function") lag.progress(1);
                }
            } else {
                const r = card.getBoundingClientRect();
                scrollTo(window.scrollY + r.top - (window.innerHeight - r.height) / 2);
            }
            return (card.querySelector(".work-card-inner") ?? card).getBoundingClientRect();
        },
        [count]
    );

    // The hero is clipped while it shrinks; open the slideshow from the part
    // that is visible
    const heroVisibleRect = () => {
        const hero = heroRef.current;
        if (!hero) return undefined;
        const r = hero.getBoundingClientRect();
        const frame = hero.querySelector<HTMLElement>(".work-hero-frame");
        // The browser shortens the inset like a margin (1 to 4 px values)
        const m = frame?.style.clipPath.match(/inset\(([^)]*?)(?:\s+round[^)]*)?\)/);
        const v = m ? m[1].trim().split(/\s+/).map(parseFloat) : [];
        if (!v.length || v.some(Number.isNaN)) return r;
        const [t, right = t, b = t, l = right] = v;
        return new DOMRect(r.left + l, r.top + t, r.width - l - right, r.height - t - b);
    };

    const handleClosed = useCallback(() => {
        setOpen(null);

        // The wheel flick that closed the slideshow keeps sending events
        // (trackpad momentum for a second or more). Hold the page still until
        // they stop, or the filmstrip drifts away as the card lands.
        const QUIET_MS = 200;
        const deadline = performance.now() + 1500;
        let timer = 0;
        const resume = () => {
            window.removeEventListener("wheel", onWheel);
            document.body.style.overflow = "";
            getLenis()?.start();
        };
        const onWheel = () => {
            window.clearTimeout(timer);
            timer = window.setTimeout(resume, performance.now() > deadline ? 0 : QUIET_MS);
        };
        window.addEventListener("wheel", onWheel, { passive: true });
        timer = window.setTimeout(resume, QUIET_MS);
    }, []);

    useEffect(() => {
        const section = sectionRef.current;
        const track = trackRef.current;
        const hero = heroRef.current;
        const heroInfo = heroInfoRef.current;
        const heroScrim = heroScrimRef.current;
        const thumbs = thumbsRef.current;
        const counter = counterRef.current;
        const counterNum = counterNumRef.current;
        const center = centerRef.current;
        const title = titleRef.current;
        const heroUi = heroUiRef.current;
        const heroImg = hero?.querySelector<HTMLElement>(".work-hero-img");
        const heroFrame = hero?.querySelector<HTMLElement>(".work-hero-frame");
        const heroMedia = hero?.querySelector<HTMLElement>(".work-hero-media");
        if (
            !section || !track || !hero || !heroInfo || !heroScrim || !thumbs || !counter || !counterNum ||
            !center || !title || !heroUi || !heroImg || !heroFrame || !heroMedia
        ) {
            return;
        }

        const cards = Array.from(track.querySelectorAll<HTMLElement>(".work-card"));
        const inners = cards.map((c) => c.querySelector<HTMLElement>(".work-card-inner") as HTMLElement);
        const thumbEls = Array.from(thumbs.querySelectorAll<HTMLElement>(".work-thumb"));
        const n = cards.length;
        if (n === 0) return;

        const mm = gsap.matchMedia();
        mm.add(DESKTOP, () => {
            const vw = () => section.clientWidth;
            const vh = () => section.clientHeight;
            const cardW = () => cards[0].offsetWidth;
            const cardH = () => cards[0].offsetHeight;
            const gap = () => parseFloat(getComputedStyle(track).columnGap) || 0;
            const startX = () => vw() / 2 - cardW() / 2;
            const travelDist = () => (n - 1) * (cardW() + gap());
            const introDist = () => window.innerHeight;
            const zoomDist = () => window.innerHeight * 1.5;
            const radius = () => parseFloat(getComputedStyle(inners[0]).borderTopLeftRadius) || 0;

            // Card 1 rests in the centre, so the hero shrinks into it with a
            // centred clip plus an image scale (composited, no per-frame
            // layout or image resampling). The scale takes the image from
            // its full-screen cover size to its card cover size.
            const imgW = Number(heroImg.getAttribute("width")) || 1;
            const imgH = Number(heroImg.getAttribute("height")) || 1;
            const cover = (w: number, h: number) => Math.max(w / imgW, h / imgH);
            const insetX = () => (vw() - cardW()) / 2;
            const insetY = () => (vh() - cardH()) / 2;

            // Offset from card i's resting centre to its thumbnail's centre
            const fromThumb = (i: number) => {
                const sr = section.getBoundingClientRect();
                const tr = thumbEls[i].getBoundingClientRect();
                const cx = startX() + i * (cardW() + gap()) + cardW() / 2;
                const cy = vh() / 2;
                return {
                    x: tr.left - sr.left + tr.width / 2 - cx,
                    y: tr.top - sr.top + tr.height / 2 - cy,
                    scale: tr.width / cardW(),
                };
            };

            let current = -1;
            const setCounter = (i: number) => {
                if (i === current) return;
                current = i;
                counterNum.textContent = String(i + 1);
            };
            setCounter(0);

            gsap.set(track, { x: startX });
            // Hide every card until the zoom brings it in. The staggered
            // fromTo below only applies its start state to the first target.
            gsap.set(inners, { autoAlpha: 0 });

            const pin = ScrollTrigger.create({
                trigger: section,
                start: "top top",
                end: () => `+=${introDist() + zoomDist() + travelDist()}`,
                pin: true,
                anticipatePin: 1,
                invalidateOnRefresh: true,
                refreshPriority: 1,
            });

            // Starts are anchored to the pin's own start: measured from the
            // section, they would land after its pin spacer.
            const zoomStart = () => pin.start + introDist();
            const travelStart = () => zoomStart() + zoomDist();

            // 0) Intro: the big "My Work" title shrinks away while the first
            //    project's image takes over the screen.
            const intro = gsap.timeline({
                scrollTrigger: {
                    trigger: section,
                    start: () => pin.start,
                    end: zoomStart,
                    scrub: SCRUB,
                    invalidateOnRefresh: true,
                },
            });
            intro
                .fromTo(title, { scale: 1, autoAlpha: 1 }, { scale: 0.35, autoAlpha: 0, duration: 0.75, ease: "power2.in" }, 0.05)
                // The first project's image grows out from the centre
                .fromTo(
                    hero,
                    { clipPath: "inset(50% 50% 50% 50% round 12px)" },
                    { clipPath: "inset(0% 0% 0% 0% round 0px)", duration: 0.65, ease: "power2.inOut" },
                    0.35
                )
                .fromTo(heroImg, { scale: 1.5 }, { scale: 1, duration: 0.65, ease: "power2.out" }, 0.35)
                .fromTo(heroUi, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.15, ease: "none" }, 0.85);
            introStRef.current = intro.scrollTrigger ?? null;

            // 1) Full-screen first project. Its title shows and holds; then
            //    the image shrinks into its card and the other cards grow out
            //    of the thumbnail strip.
            const zoom = gsap.timeline({
                scrollTrigger: {
                    trigger: section,
                    start: zoomStart,
                    end: travelStart,
                    scrub: SCRUB,
                    invalidateOnRefresh: true,
                },
            });
            zoom.fromTo(heroInfo, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.1, ease: "none" }, 0.08)
                .fromTo(heroScrim, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.1, ease: "none" }, 0.08)
                .to(heroInfo, { autoAlpha: 0, duration: 0.08, ease: "none" }, 0.38)
                .to(heroScrim, { autoAlpha: 0, duration: 0.15, ease: "none" }, 0.38)
                .fromTo(thumbs, { autoAlpha: 1 }, { autoAlpha: 0, duration: 0.2, ease: "none" }, 0.45)
                .fromTo(counter, { color: "#ffffff" }, { color: "#333333", duration: 0.15, ease: "none" }, 0.75)
                .fromTo(
                    heroFrame,
                    { clipPath: "inset(0px 0px 0px 0px round 0px)" },
                    {
                        clipPath: () =>
                            `inset(${insetY()}px ${insetX()}px ${insetY()}px ${insetX()}px round ${radius()}px)`,
                        duration: 0.6,
                        ease: SHRINK_EASE,
                    },
                    0.4
                )
                .fromTo(
                    heroMedia,
                    { scale: 1 },
                    { scale: () => cover(cardW(), cardH()) / cover(vw(), vh()), duration: 0.6, ease: SHRINK_EASE },
                    0.4
                )
                .fromTo(
                    inners.slice(1),
                    {
                        x: (i: number) => fromThumb(i + 1).x,
                        y: (i: number) => fromThumb(i + 1).y,
                        scale: (i: number) => fromThumb(i + 1).scale,
                        autoAlpha: 0,
                    },
                    // The last card lands exactly at 1, with the hero, so the
                    // timeline has no idle tail before the filmstrip moves
                    {
                        x: 0,
                        y: 0,
                        scale: 1,
                        autoAlpha: 1,
                        duration: 0.5 - 0.02 * (n - 2),
                        ease: GROW_EASE,
                        stagger: 0.02,
                    },
                    0.5
                )
                .fromTo(center, { autoAlpha: 0 }, { autoAlpha: 0.4, duration: 0.1, ease: "none" }, 0.9)
                .set(hero, { autoAlpha: 0 }, 1)
                .set(inners[0], { autoAlpha: 1 }, 1);
            zoomStRef.current = zoom.scrollTrigger ?? null;

            // 2) Filmstrip slides sideways; the counter follows the centred card
            const travel = gsap.fromTo(
                track,
                { x: startX },
                {
                    x: () => startX() - travelDist(),
                    ease: "none",
                    scrollTrigger: {
                        trigger: section,
                        start: travelStart,
                        end: () => travelStart() + travelDist(),
                        scrub: SCRUB,
                        invalidateOnRefresh: true,
                        onUpdate: (self) => setCounter(Math.round(self.progress * (n - 1))),
                    },
                }
            );
            travelStRef.current = travel.scrollTrigger ?? null;

            // Per-card image parallax while the filmstrip moves. The centred
            // card always sits at 50%, matching the hero and the slideshow.
            cards.forEach((card) => {
                const img = card.querySelector<HTMLElement>(".work-card-img");
                if (!img) return;
                gsap.fromTo(
                    img,
                    { objectPosition: "100% center" },
                    {
                        objectPosition: "0% center",
                        ease: "none",
                        scrollTrigger: {
                            trigger: card,
                            containerAnimation: travel,
                            start: "left right",
                            end: "right left",
                            scrub: true,
                        },
                    }
                );
            });

            return () => {
                introStRef.current = null;
                zoomStRef.current = null;
                travelStRef.current = null;
            };
        });

        return () => mm.revert();
    }, []);

    const first = projects[0];

    return (
        <>
            <section id="work" ref={sectionRef} className="horizontal-work-section">
                <h2 ref={titleRef} className="horizontal-work-title">
                    My Work
                </h2>

                <div ref={centerRef} className="work-center-indicator">
                    <Plus size={24} strokeWidth={1.5} />
                </div>

                <div ref={trackRef} className="horizontal-work-track">
                    {projects.map((project, index) => (
                        <WorkCard key={project.slug} project={project} index={index} onOpen={openAt} />
                    ))}
                </div>

                {/* Full-screen first project; shrinks into the first card on scroll */}
                <button
                    ref={heroRef}
                    type="button"
                    className="work-hero"
                    onClick={() => {
                        const rect = heroVisibleRect();
                        if (rect) openAt(0, rect);
                    }}
                    aria-label={`Open ${first.title}`}
                >
                    <span className="work-hero-frame">
                        <span
                            className="work-hero-media"
                            style={{ "--hero-ar": first.image.width / first.image.height } as React.CSSProperties}
                        >
                            <img
                                src={first.image.src}
                                srcSet={first.image.srcSet}
                                sizes="100vw"
                                alt=""
                                width={first.image.width}
                                height={first.image.height}
                                className="work-hero-img"
                                style={FILL_STYLE}
                                decoding="async"
                                loading="eager"
                                fetchPriority="high"
                            />
                        </span>
                        <span ref={heroScrimRef} className="work-hero-scrim" />
                    </span>
                </button>

                <div ref={heroInfoRef} className="work-hero-info" aria-hidden="true">
                    <span className="work-plus work-plus-left">+</span>
                    <p className="work-hero-title">{first.title}</p>
                    <span className="work-plus work-plus-right">+</span>
                </div>

                {/* Thumbnails and counter appear once the image has taken over */}
                <div ref={heroUiRef} className="work-hero-ui">
                    <div ref={thumbsRef} className="work-thumbs" aria-hidden="true">
                        {projects.map((project) => (
                            <span key={project.slug} className="work-thumb">
                                <img src={project.image.src} srcSet={project.image.srcSet} sizes="64px" alt="" style={FILL_STYLE} decoding="async" loading="lazy" />
                            </span>
                        ))}
                    </div>

                    <div ref={counterRef} className="work-counter" aria-hidden="true">
                        <span ref={counterNumRef}>1</span>&nbsp;—&nbsp;{count}
                    </div>
                </div>
            </section>


            {open && (
                <ProjectSlideshow
                    projects={projects}
                    startIndex={open.index}
                    originRect={open.rect}
                    getReturnRect={getReturnRect}
                    onClosed={handleClosed}
                />
            )}
        </>
    );
}
