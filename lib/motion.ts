// One place to register GSAP and its plugins. Import from here, not from "gsap".
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { Flip } from "gsap/Flip";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";

gsap.registerPlugin(useGSAP, Flip, ScrollTrigger, SplitText);

/** False for visitors who ask their device to reduce motion. Check it before animating. */
export const canMove = () => window.matchMedia("(prefers-reduced-motion: no-preference)").matches;

export { Flip, gsap, ScrollTrigger, SplitText, useGSAP };
