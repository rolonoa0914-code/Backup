document.addEventListener('DOMContentLoaded', () => {
    // 1. Scroll Effect for Navbar
    const navbar = document.querySelector('.navbar');
    
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    });

    // 2. Intersection Observer for fade-in animations
    const observerOptions = {
        root: null,
        rootMargin: '0px',
        threshold: 0.15
    };

    const observer = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('content-visible');
                observer.unobserve(entry.target); // 한 번 애니메이션 후 감지 중지
            }
        });
    }, observerOptions);

    const hiddenElements = document.querySelectorAll('.content-hidden');
    hiddenElements.forEach(el => observer.observe(el));

    // 3. Smooth Scrolling for Navigation Links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            
            // 링크활성화 스타일
            document.querySelectorAll('.nav-links a').forEach(nav => nav.classList.remove('active'));
            if(this.classList.contains('nav-link')) {
                this.classList.add('active');
            }

            const targetId = this.getAttribute('href');
            if(targetId === '#') return;
            
            const targetElement = document.querySelector(targetId);
            
            if (targetElement) {
                // 네비게이션 바 높이를 고려한 스크롤 보정
                const headerOffset = 80;
                const elementPosition = targetElement.getBoundingClientRect().top;
                const offsetPosition = elementPosition + window.pageYOffset - headerOffset;
  
                window.scrollTo({
                     top: offsetPosition,
                     behavior: "smooth"
                });
            }
        });
    });
});
