export const opacity = {
    initial: {
        opacity: 0
    },
    enter: {
        opacity: 0.75,
        transition: {duration: 1, delay: 0.2}
    },
}

// Slide away with a transform, not `top`: moving `top` counts as a layout shift on every
// frame, which on slow phones added up to most of the page's CLS score.
export const slideUp = {
    initial: {
        y: 0
    },
    exit: {
        y: "-100vh",
        transition: {duration: 0.8, ease: [0.76, 0, 0.24, 1], delay: 0.2}
    }
}