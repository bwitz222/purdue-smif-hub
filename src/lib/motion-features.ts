// framer-motion's DOM feature set (animations, variants, exit, hover/tap/focus
// and in-view gestures), loaded on demand by <LazyMotion> in __root.tsx. Kept in
// its own module so the dynamic import splits the animation engine out of the
// main bundle; `m` components render statically until it arrives.
import { domAnimation } from "framer-motion";

export default domAnimation;
