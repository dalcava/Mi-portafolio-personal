const mobileQuery = '(max-width: 799px), (max-width: 900px) and (max-height: 500px)';

export function slideScrollRange(swiper, container, defaultStart) {
    const step = window.innerHeight * 1.2;
    if (!window.matchMedia(mobileQuery).matches || !container) return { start: defaultStart, step };

    const panel = swiper.el.closest('.Works');
    const track = panel.parentElement;
    const trackTop = container.scrollTop + track.getBoundingClientRect().top
        - container.getBoundingClientRect().top;
    const first = trackTop + parseFloat(getComputedStyle(track).paddingTop);
    const intervals = Math.max(1, swiper.slidesGrid.length - 1);
    const margin = container.clientHeight * 0.25;
    const last = trackTop + track.clientHeight - panel.offsetHeight - margin;
    const start = Math.max(first, Math.min(defaultStart, last - intervals * step));
    return { start, step: Math.max(1, Math.min(step, (last - start) / intervals)) };
}

export function bindMobileSwiperScroll(swiper, container, start) {
    const mobile = window.matchMedia(mobileQuery);
    let dragging = false;
    let mounted = true;

    function syncPosition() {
        if (!mounted || !mobile.matches || !container) return;
        const range = slideScrollRange(swiper, container, start);
        const top = range.start + swiper.realIndex * range.step;
        container.scrollTo({ top, behavior: 'instant' });
    }

    function beginDrag() {
        dragging = mobile.matches;
    }

    function finishDrag() {
        if (!dragging) return;
        dragging = false;
        // Swiper resolves the destination slide after emitting touchEnd.
        queueMicrotask(syncPosition);
    }

    swiper.on('sliderFirstMove', beginDrag);
    swiper.on('touchEnd', finishDrag);
    swiper.on('navigationNext navigationPrev', syncPosition);
    return () => {
        mounted = false;
        swiper.off('sliderFirstMove', beginDrag);
        swiper.off('touchEnd', finishDrag);
        swiper.off('navigationNext navigationPrev', syncPosition);
    };
}
