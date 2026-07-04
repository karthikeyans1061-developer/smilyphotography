/* ============================================================
   SMILY PHOTOGRAPHY - MAIN JAVASCRIPT
   Features: Navbar, Hero Slider, Counters, Gallery Filter,
             Lightbox, Testimonials Swiper, Scroll Effects,
             Form Validation, Floating Buttons, Loading Screen
   ============================================================ */

'use strict';

/* ============================================================
   1. LOADING SCREEN
   ============================================================ */
window.addEventListener('load', () => {
    const loadingScreen = document.getElementById('loading-screen');
    if (loadingScreen) {
        setTimeout(() => {
            loadingScreen.classList.add('hide');
            setTimeout(() => loadingScreen.remove(), 700);
        }, 2000);
    }
});

/* ============================================================
   2. SCROLL PROGRESS BAR
   ============================================================ */
function updateScrollProgress() {
    const scrollProgress = document.getElementById('scroll-progress');
    if (!scrollProgress) return;
    const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
    scrollProgress.style.width = Math.min(progress, 100) + '%';
}

/* ============================================================
   3. STICKY NAVBAR
   ============================================================ */
function handleNavbar() {
    const navbar = document.getElementById('main-navbar');
    if (!navbar) return;
    if (window.pageYOffset > 80) {
        navbar.classList.add('scrolled');
    } else {
        navbar.classList.remove('scrolled');
    }
}

/* ============================================================
   4. BACK TO TOP BUTTON
   ============================================================ */
function handleBackToTop() {
    const btn = document.querySelector('.float-top');
    if (!btn) return;
    if (window.pageYOffset > 400) {
        btn.classList.add('show');
    } else {
        btn.classList.remove('show');
    }
}

document.querySelector('.float-top')?.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
});

/* ============================================================
   5. SCROLL EVENT LISTENER (Throttled)
   ============================================================ */
let isScrolling = false;
window.addEventListener('scroll', () => {
    if (!isScrolling) {
        requestAnimationFrame(() => {
            handleNavbar();
            updateScrollProgress();
            handleBackToTop();
            handleCounterAnimation();
            isScrolling = false;
        });
        isScrolling = true;
    }
}, { passive: true });

// Initial call
handleNavbar();
updateScrollProgress();

/* ============================================================
   6. HERO SLIDER
   ============================================================ */
(function initHeroSlider() {
    const slides = document.querySelectorAll('.hero-slide');
    const dots = document.querySelectorAll('.hero-dot');
    if (!slides.length) return;

    let current = 0;
    let autoSlideInterval;

    function goToSlide(index) {
        slides[current].classList.remove('active');
        if (dots[current]) dots[current].classList.remove('active');

        current = (index + slides.length) % slides.length;

        slides[current].classList.add('active');
        if (dots[current]) dots[current].classList.add('active');
    }

    function nextSlide() { goToSlide(current + 1); }

    function startAutoSlide() {
        autoSlideInterval = setInterval(nextSlide, 5500);
    }

    function resetAutoSlide() {
        clearInterval(autoSlideInterval);
        startAutoSlide();
    }

    // Init dots
    dots.forEach((dot, i) => {
        dot.addEventListener('click', () => {
            goToSlide(i);
            resetAutoSlide();
        });
    });

    // Touch support for slider
    let touchStartX = 0;
    const heroSection = document.getElementById('hero');
    if (heroSection) {
        heroSection.addEventListener('touchstart', e => {
            touchStartX = e.touches[0].clientX;
        }, { passive: true });

        heroSection.addEventListener('touchend', e => {
            const diff = touchStartX - e.changedTouches[0].clientX;
            if (Math.abs(diff) > 50) {
                diff > 0 ? nextSlide() : goToSlide(current - 1);
                resetAutoSlide();
            }
        }, { passive: true });
    }

    slides[0].classList.add('active');
    if (dots[0]) dots[0].classList.add('active');
    startAutoSlide();
})();

/* ============================================================
   7. ANIMATED COUNTERS
   ============================================================ */
let countersAnimated = false;

function animateCounter(el, target, suffix, duration = 2000) {
    const start = 0;
    const startTime = performance.now();

    function update(currentTime) {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        // Ease out cubic
        const eased = 1 - Math.pow(1 - progress, 3);
        const current = Math.round(start + (target - start) * eased);
        el.textContent = current + suffix;
        if (progress < 1) requestAnimationFrame(update);
    }

    requestAnimationFrame(update);
}

function handleCounterAnimation() {
    if (countersAnimated) return;
    const counterSection = document.querySelector('.counter-grid');
    if (!counterSection) return;

    const rect = counterSection.getBoundingClientRect();
    if (rect.top < window.innerHeight - 100) {
        countersAnimated = true;
        const counters = document.querySelectorAll('[data-count]');
        counters.forEach(counter => {
            const target = parseInt(counter.dataset.count);
            const suffix = counter.dataset.suffix || '';
            animateCounter(counter, target, suffix);
        });
    }
}

/* ============================================================
   8. GALLERY FILTER
   ============================================================ */
(function initGalleryFilter() {
    const filterBtns = document.querySelectorAll('.filter-btn');
    const galleryItems = document.querySelectorAll('[data-category]');
    if (!filterBtns.length) return;

    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            const filter = btn.dataset.filter;

            galleryItems.forEach(item => {
                const cat = item.dataset.category;
                if (filter === 'all' || cat === filter) {
                    item.style.display = 'block';
                    item.style.animation = 'fadeInUp 0.4s ease forwards';
                } else {
                    item.style.display = 'none';
                }
            });
        });
    });
})();

/* ============================================================
   9. LIGHTBOX
   ============================================================ */
(function initLightbox() {
    const overlay = document.getElementById('lightbox-overlay');
    if (!overlay) return;

    const lightboxImg = overlay.querySelector('.lightbox-img');
    const closeBtn = overlay.querySelector('.lightbox-close');
    const prevBtn = overlay.querySelector('.lightbox-prev');
    const nextBtn = overlay.querySelector('.lightbox-next');

    let images = [];
    let currentIndex = 0;

    // Collect all lightbox-able images
    function collectImages() {
        images = Array.from(document.querySelectorAll('[data-lightbox]'));
    }

    function openLightbox(index) {
        collectImages();
        currentIndex = index;
        if (images[currentIndex]) {
            const src = images[currentIndex].dataset.src || images[currentIndex].src;
            lightboxImg.src = src;
            overlay.classList.add('active');
            document.body.style.overflow = 'hidden';
        }
    }

    function closeLightbox() {
        overlay.classList.remove('active');
        document.body.style.overflow = '';
        setTimeout(() => { lightboxImg.src = ''; }, 400);
    }

    function showPrev() {
        currentIndex = (currentIndex - 1 + images.length) % images.length;
        const src = images[currentIndex].dataset.src || images[currentIndex].src;
        lightboxImg.style.opacity = '0';
        setTimeout(() => {
            lightboxImg.src = src;
            lightboxImg.style.opacity = '1';
        }, 200);
    }

    function showNext() {
        currentIndex = (currentIndex + 1) % images.length;
        const src = images[currentIndex].dataset.src || images[currentIndex].src;
        lightboxImg.style.opacity = '0';
        setTimeout(() => {
            lightboxImg.src = src;
            lightboxImg.style.opacity = '1';
        }, 200);
    }

    lightboxImg.style.transition = 'opacity 0.3s ease';

    closeBtn?.addEventListener('click', closeLightbox);
    prevBtn?.addEventListener('click', showPrev);
    nextBtn?.addEventListener('click', showNext);

    overlay.addEventListener('click', e => {
        if (e.target === overlay) closeLightbox();
    });

    document.addEventListener('keydown', e => {
        if (!overlay.classList.contains('active')) return;
        if (e.key === 'Escape') closeLightbox();
        if (e.key === 'ArrowLeft') showPrev();
        if (e.key === 'ArrowRight') showNext();
    });

    // Attach to all gallery items
    document.addEventListener('click', e => {
        const trigger = e.target.closest('[data-lightbox]');
        if (trigger) {
            collectImages();
            const idx = images.indexOf(trigger);
            openLightbox(idx >= 0 ? idx : 0);
        }
    });
})();

/* ============================================================
   10. TESTIMONIALS SWIPER
   ============================================================ */
(function initTestimonialsSwiper() {
    if (typeof Swiper === 'undefined') return;
    const el = document.querySelector('#testimonials .testimonials-swiper');
    if (!el) return;

    new Swiper(el, {
        slidesPerView: 1,
        spaceBetween: 24,
        loop: true,
        autoplay: {
            delay: 4500,
            disableOnInteraction: false,
        },
        pagination: {
            el: '.testimonials-pagination',
            clickable: true,
        },
        breakpoints: {
            576: { slidesPerView: 1 },
            768: { slidesPerView: 2 },
            992: { slidesPerView: 3 },
        },
        grabCursor: true,
    });
})();

/* ============================================================
   11. CONTACT FORM VALIDATION
   ============================================================ */
(function initContactForm() {
    const form = document.getElementById('contact-form');
    if (!form) return;

    form.addEventListener('submit', e => {
        e.preventDefault();
        let isValid = true;

        const fields = [
            { id: 'name', label: 'Name', min: 2 },
            { id: 'phone', label: 'Phone', pattern: /^[6-9]\d{9}$/, msg: 'Enter a valid 10-digit mobile number' },
            { id: 'email', label: 'Email', pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, msg: 'Enter a valid email address' },
            { id: 'event-date', label: 'Event Date' },
            { id: 'message', label: 'Message', min: 10 },
        ];

        fields.forEach(f => {
            const el = document.getElementById(f.id);
            if (!el) return;
            const val = el.value.trim();
            const errEl = document.getElementById(f.id + '-error');
            let err = '';

            if (!val) {
                err = f.label + ' is required.';
            } else if (f.min && val.length < f.min) {
                err = f.label + ' must be at least ' + f.min + ' characters.';
            } else if (f.pattern && !f.pattern.test(val)) {
                err = f.msg || f.label + ' is invalid.';
            }

            if (errEl) {
                errEl.textContent = err;
                errEl.style.display = err ? 'block' : 'none';
            }
            el.style.borderColor = err ? 'var(--accent)' : '';
            if (err) isValid = false;
        });

        if (isValid) {
            const btn = form.querySelector('button[type="submit"]');
            const originalText = btn.innerHTML;
            btn.innerHTML = '<i class="fas fa-check me-2"></i> Message Sent!';
            btn.style.background = 'linear-gradient(135deg, #10B981, #059669)';
            btn.disabled = true;

            setTimeout(() => {
                btn.innerHTML = originalText;
                btn.style.background = '';
                btn.disabled = false;
                form.reset();
                // Clear error styles
                form.querySelectorAll('.form-control-custom').forEach(el => {
                    el.style.borderColor = '';
                });
                form.querySelectorAll('.field-error').forEach(el => {
                    el.style.display = 'none';
                });
            }, 4000);
        }
    });

    // Real-time validation clearing
    form.querySelectorAll('.form-control-custom').forEach(el => {
        el.addEventListener('input', () => {
            el.style.borderColor = '';
            const errEl = document.getElementById(el.id + '-error');
            if (errEl) errEl.style.display = 'none';
        });
    });
})();

/* ============================================================
   12. PDF DOWNLOAD BUTTON
   ============================================================ */
document.querySelectorAll('.btn-pkg-pdf, [data-pdf-download]').forEach(btn => {
    btn.addEventListener('click', () => {
        const link = document.createElement('a');
        link.href = 'pdf/SmilyPhotographyPackages.pdf';
        link.download = 'SmilyPhotographyPackages.pdf';
        link.click();
    });
});

/* ============================================================
   13. SMOOTH SCROLL (for anchor links)
   ============================================================ */
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            e.preventDefault();
            const navHeight = document.getElementById('main-navbar')?.offsetHeight || 80;
            const targetPos = target.getBoundingClientRect().top + window.pageYOffset - navHeight;
            window.scrollTo({ top: targetPos, behavior: 'smooth' });

            // Close mobile nav if open
            const navCollapse = document.querySelector('.navbar-collapse');
            if (navCollapse?.classList.contains('show')) {
                document.querySelector('.navbar-toggler')?.click();
            }
        }
    });
});

/* ============================================================
   14. ACTIVE NAV LINK on SCROLL (Spy)
   ============================================================ */
(function initScrollSpy() {
    const sections = document.querySelectorAll('section[id]');
    const navLinks = document.querySelectorAll('.nav-link-custom');
    if (!sections.length || !navLinks.length) return;

    function updateActiveNav() {
        const navHeight = document.getElementById('main-navbar')?.offsetHeight || 80;
        let current = '';

        sections.forEach(section => {
            const top = section.offsetTop - navHeight - 50;
            if (window.pageYOffset >= top) {
                current = section.getAttribute('id');
            }
        });

        navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === '#' + current ||
                link.getAttribute('href') === current) {
                link.classList.add('active');
            }
        });
    }

    window.addEventListener('scroll', updateActiveNav, { passive: true });
})();

/* ============================================================
   15. AOS INIT
   ============================================================ */
document.addEventListener('DOMContentLoaded', () => {
    if (typeof AOS !== 'undefined') {
        AOS.init({
            duration: 800,
            easing: 'ease-out-cubic',
            once: true,
            offset: 80,
            delay: 0,
        });
    }
});

/* ============================================================
   16. BOOKING MODAL
   ============================================================ */
(function initBookingModal() {
    const modal = document.getElementById('bookingModal');
    if (!modal || typeof bootstrap === 'undefined') return;

    const bsModal = new bootstrap.Modal(modal);

    document.querySelectorAll('[data-open-booking]').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            const pkg = btn.dataset.package || '';
            const pkgSelect = modal.querySelector('#modal-package');
            if (pkgSelect && pkg) {
                pkgSelect.value = pkg;
            }
            bsModal.show();
        });
    });
})();

/* ============================================================
   17. LAZY LOADING IMAGES
   ============================================================ */
(function initLazyLoad() {
    const lazyImages = document.querySelectorAll('img[data-src]');
    if (!lazyImages.length) return;

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const img = entry.target;
                img.src = img.dataset.src;
                img.removeAttribute('data-src');
                observer.unobserve(img);
            }
        });
    }, { rootMargin: '200px' });

    lazyImages.forEach(img => observer.observe(img));
})();

/* ============================================================
   18. GALLERY MASONRY REFLOW (on filter)
   ============================================================ */
function reflowGallery() {
    const grid = document.querySelector('.gallery-grid');
    if (!grid) return;
    // CSS columns handle reflow automatically; just force repaint
    grid.style.display = 'none';
    void grid.offsetHeight;
    grid.style.display = '';
}

/* ============================================================
   19. NAVBAR ACTIVE LINK (Cross-page)
   ============================================================ */
(function setActiveNavLink() {
    const currentPage = window.location.pathname.split('/').pop() || 'index.html';
    document.querySelectorAll('.nav-link-custom').forEach(link => {
        const href = link.getAttribute('href');
        if (href === currentPage || (currentPage === '' && href === 'index.html') ||
            (currentPage === 'index.html' && href === '#')) {
            link.classList.add('active');
        }
    });
})();

/* ============================================================
   20. PERFORMANCE: Preload next hero images
   ============================================================ */
(function preloadHeroImages() {
    const slides = document.querySelectorAll('.hero-slide');
    if (slides.length > 1) {
        const secondSlide = slides[1];
        const bg = secondSlide.style.backgroundImage;
        if (bg) {
            const url = bg.replace(/url\(['"]?(.*?)['"]?\)/, '$1');
            const link = document.createElement('link');
            link.rel = 'preload';
            link.as = 'image';
            link.href = url;
            document.head.appendChild(link);
        }
    }
})();

/* ============================================================
   21. WHATSAPP FLOAT LABEL
   ============================================================ */
(function initWhatsappHover() {
    const btn = document.querySelector('.float-whatsapp');
    if (!btn) return;

    // Pulse effect on new page load
    setTimeout(() => {
        btn.style.transform = 'scale(1.15)';
        setTimeout(() => { btn.style.transform = ''; }, 300);
    }, 3000);
})();

console.log('%c📸 Smily Photography | Premium Wedding Photography', 'color: #C89B3C; font-size: 14px; font-weight: bold;');
