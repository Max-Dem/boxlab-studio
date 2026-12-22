import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Flip } from "gsap/Flip";
import { CustomEase } from "gsap/CustomEase";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger, Flip, CustomEase);
  CustomEase.create("boxEase", "0.16, 1, 0.3, 1");
  CustomEase.create("boxSharp", "0.76, 0, 0.24, 1");
}

export { gsap, ScrollTrigger, Flip, CustomEase };
