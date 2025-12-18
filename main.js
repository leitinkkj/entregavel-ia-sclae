/* ========================================
   METASCALE.IA™ Landing Page JavaScript
   Animations, Interactions & Demo
   ======================================== */

// Wait for DOM to load
document.addEventListener('DOMContentLoaded', () => {
    // Initialize all modules
    initNavbar();
    initScrollAnimations();
    initDemo();
    initParallax();
    initHoverEffects();
    init3DMetaLogos(); // Initialize 3D floating Meta logos
    initHero3DModel(); // Initialize Hero 3D Model
});

/* ========================================
   HERO 3D MODEL (Three.js)
   ======================================== */
function initHero3DModel() {
    const canvas = document.getElementById('hero-3d-canvas');
    if (!canvas) return;

    // Scene setup
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(50, canvas.offsetWidth / canvas.offsetHeight, 0.1, 1000);
    const renderer = new THREE.WebGLRenderer({
        canvas: canvas,
        alpha: true,
        antialias: true
    });

    renderer.setSize(canvas.offsetWidth, canvas.offsetHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x000000, 0);

    camera.position.z = 8;

    // Create Main Meta Logo (Large Infinity Symbol)
    const mainGroup = new THREE.Group();

    // Create infinity curve with high resolution
    function createInfinityCurve(scale = 1) {
        const points = [];
        const segments = 200;

        for (let i = 0; i <= segments; i++) {
            const t = (i / segments) * Math.PI * 2;
            const a = 2.5 * scale;
            const denom = 1 + Math.sin(t) * Math.sin(t);
            const px = (a * Math.cos(t)) / denom;
            const py = (a * Math.sin(t) * Math.cos(t)) / denom;
            points.push(new THREE.Vector3(px, py, 0));
        }

        return new THREE.CatmullRomCurve3(points, true);
    }

    // Main Logo - Outer stroke
    const mainCurve = createInfinityCurve(1);
    const mainTubeGeometry = new THREE.TubeGeometry(mainCurve, 200, 0.18, 16, true);
    const mainMaterial = new THREE.MeshBasicMaterial({
        color: 0x0064E0,
        transparent: true,
        opacity: 0.95,
    });
    const mainMesh = new THREE.Mesh(mainTubeGeometry, mainMaterial);
    mainGroup.add(mainMesh);

    // Inner glow effect - slightly smaller, brighter
    const glowCurve = createInfinityCurve(0.95);
    const glowTubeGeometry = new THREE.TubeGeometry(glowCurve, 200, 0.12, 12, true);
    const glowMaterial = new THREE.MeshBasicMaterial({
        color: 0x4DA3FF,
        transparent: true,
        opacity: 0.6,
    });
    const glowMesh = new THREE.Mesh(glowTubeGeometry, glowMaterial);
    mainGroup.add(glowMesh);

    // Outer ring decoration
    const ringGeometry = new THREE.TorusGeometry(3.5, 0.03, 16, 100);
    const ringMaterial = new THREE.MeshBasicMaterial({
        color: 0x0064E0,
        transparent: true,
        opacity: 0.3,
    });
    const ring1 = new THREE.Mesh(ringGeometry, ringMaterial);
    ring1.rotation.x = Math.PI / 2;
    mainGroup.add(ring1);

    // Second decorative ring
    const ring2Geometry = new THREE.TorusGeometry(4, 0.02, 16, 100);
    const ring2Material = new THREE.MeshBasicMaterial({
        color: 0x8B5CF6,
        transparent: true,
        opacity: 0.2,
    });
    const ring2 = new THREE.Mesh(ring2Geometry, ring2Material);
    ring2.rotation.x = Math.PI / 2.5;
    ring2.rotation.y = Math.PI / 4;
    mainGroup.add(ring2);

    // Particle points around the logo
    const particleCount = 100;
    const particleGeometry = new THREE.BufferGeometry();
    const particlePositions = [];
    const particleSizes = [];

    for (let i = 0; i < particleCount; i++) {
        const angle = (i / particleCount) * Math.PI * 2;
        const radius = 3 + Math.random() * 2;
        const x = Math.cos(angle) * radius + (Math.random() - 0.5) * 1;
        const y = Math.sin(angle) * radius + (Math.random() - 0.5) * 1;
        const z = (Math.random() - 0.5) * 2;

        particlePositions.push(x, y, z);
        particleSizes.push(Math.random() * 3 + 1);
    }

    particleGeometry.setAttribute('position', new THREE.Float32BufferAttribute(particlePositions, 3));
    particleGeometry.setAttribute('size', new THREE.Float32BufferAttribute(particleSizes, 1));

    const particleMaterial = new THREE.PointsMaterial({
        color: 0x0064E0,
        size: 0.05,
        transparent: true,
        opacity: 0.6,
        blending: THREE.AdditiveBlending,
    });

    const particles = new THREE.Points(particleGeometry, particleMaterial);
    mainGroup.add(particles);

    scene.add(mainGroup);

    // Mouse tracking
    let mouseX = 0;
    let mouseY = 0;
    let targetMouseX = 0;
    let targetMouseY = 0;

    document.addEventListener('mousemove', (e) => {
        targetMouseX = (e.clientX / window.innerWidth - 0.5) * 2;
        targetMouseY = (e.clientY / window.innerHeight - 0.5) * 2;
    });

    // Animation loop
    function animate() {
        requestAnimationFrame(animate);

        const time = Date.now() * 0.001;

        // Smooth mouse following
        mouseX += (targetMouseX - mouseX) * 0.05;
        mouseY += (targetMouseY - mouseY) * 0.05;

        // Main logo rotation
        mainMesh.rotation.y = time * 0.3;
        mainMesh.rotation.x = Math.sin(time * 0.5) * 0.1;

        glowMesh.rotation.y = time * 0.3;
        glowMesh.rotation.x = Math.sin(time * 0.5) * 0.1;

        // Rings rotation
        ring1.rotation.z = time * 0.2;
        ring2.rotation.z = -time * 0.15;

        // Particles floating
        const positions = particles.geometry.attributes.position.array;
        for (let i = 0; i < particleCount; i++) {
            const i3 = i * 3;
            positions[i3 + 1] += Math.sin(time + i) * 0.002;
        }
        particles.geometry.attributes.position.needsUpdate = true;
        particles.rotation.z = time * 0.1;

        // Mouse parallax on main group
        mainGroup.rotation.y = mouseX * 0.3;
        mainGroup.rotation.x = -mouseY * 0.2;

        // Floating animation
        mainGroup.position.y = Math.sin(time * 0.8) * 0.15;

        renderer.render(scene, camera);
    }

    animate();

    // Handle resize
    const resizeObserver = new ResizeObserver(() => {
        const width = canvas.offsetWidth;
        const height = canvas.offsetHeight;

        camera.aspect = width / height;
        camera.updateProjectionMatrix();
        renderer.setSize(width, height);
    });

    resizeObserver.observe(canvas.parentElement);
}

/* ========================================
   3D FLOATING META LOGOS (Three.js)
   ======================================== */
function init3DMetaLogos() {
    const canvas = document.getElementById('meta-logos-canvas');
    if (!canvas) return;

    // Scene setup
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    const renderer = new THREE.WebGLRenderer({
        canvas: canvas,
        alpha: true,
        antialias: true
    });

    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x000000, 0);

    camera.position.z = 30;

    // Meta logo infinity symbol parameters
    const metaLogos = [];
    const logoCount = 25; // Number of floating logos

    // Create infinity symbol shape (Meta logo)
    function createInfinityGeometry() {
        const curve = new THREE.CurvePath();

        // Create custom infinity curve points
        const points = [];
        for (let i = 0; i <= 100; i++) {
            const t = (i / 100) * Math.PI * 2;
            const scale = 1.5;
            // Parametric infinity curve
            const x = scale * Math.sin(t);
            const y = scale * Math.sin(t) * Math.cos(t);
            points.push(new THREE.Vector3(x, y, 0));
        }

        return points;
    }

    // Create a single Meta logo mesh - Professional version
    function createMetaLogo(x, y, z, scale, opacity) {
        const group = new THREE.Group();

        // Create infinity symbol using Lemniscate of Bernoulli
        const points = [];
        const segments = 120; // Higher resolution for smoother curves

        for (let i = 0; i <= segments; i++) {
            const t = (i / segments) * Math.PI * 2;
            // Lemniscate of Bernoulli (infinity/Meta symbol)
            const a = 2.2;
            const denom = 1 + Math.sin(t) * Math.sin(t);
            const px = (a * Math.cos(t)) / denom;
            const py = (a * Math.sin(t) * Math.cos(t)) / denom;
            points.push(new THREE.Vector3(px, py, 0));
        }

        const curve = new THREE.CatmullRomCurve3(points, true);

        // Thicker tube for more professional look
        const tubeRadius = 0.12 + (scale * 0.03);
        const tubeGeometry = new THREE.TubeGeometry(curve, 120, tubeRadius, 12, true);

        // Meta blue with slight variation
        const blueVariation = Math.floor(Math.random() * 30);
        const color = new THREE.Color(`rgb(0, ${100 + blueVariation}, ${224 + Math.floor(Math.random() * 20)})`);

        const material = new THREE.MeshBasicMaterial({
            color: color,
            transparent: true,
            opacity: opacity,
        });

        const mesh = new THREE.Mesh(tubeGeometry, material);
        mesh.scale.set(scale, scale, scale);

        group.add(mesh);
        group.position.set(x, y, z);

        // Random initial rotation for variety
        group.rotation.z = Math.random() * Math.PI * 2;
        group.rotation.x = (Math.random() - 0.5) * 0.5;

        // Store animation properties with more variation
        group.userData = {
            originalX: x,
            originalY: y,
            floatSpeed: 0.3 + Math.random() * 0.4,
            floatAmplitude: 0.3 + Math.random() * 0.8,
            rotationSpeedZ: 0.001 + Math.random() * 0.002,
            rotationSpeedY: 0.0005 + Math.random() * 0.001,
            phase: Math.random() * Math.PI * 2,
            wobblePhase: Math.random() * Math.PI * 2
        };

        return group;
    }

    // Create professionally distributed logos across the entire page
    function createLogos() {
        const positions = [
            // ========== TOP CORNERS ==========
            { x: -35, y: 12, z: -8, scale: 0.6, opacity: 0.25 },    // Top-left corner (small)
            { x: 35, y: 14, z: -10, scale: 0.5, opacity: 0.2 },     // Top-right corner (tiny)
            { x: -32, y: 8, z: -15, scale: 1.0, opacity: 0.35 },    // Top-left (medium)
            { x: 32, y: 6, z: -12, scale: 0.8, opacity: 0.3 },      // Top-right (medium-small)

            // ========== HERO SECTION (scattered) ==========
            { x: -18, y: 10, z: -18, scale: 1.4, opacity: 0.4 },    // Left side (large)
            { x: 22, y: 8, z: -14, scale: 1.8, opacity: 0.45 },     // Right side (larger)
            { x: 0, y: 15, z: -25, scale: 2.2, opacity: 0.35 },     // Center top (biggest)
            { x: -28, y: 2, z: -10, scale: 0.7, opacity: 0.28 },    // Far left (small)
            { x: 28, y: 0, z: -8, scale: 0.9, opacity: 0.32 },      // Far right (medium-small)

            // ========== LEFT EDGE (full height) ==========
            { x: -36, y: -8, z: -12, scale: 1.1, opacity: 0.38 },
            { x: -34, y: -22, z: -16, scale: 0.65, opacity: 0.22 },
            { x: -38, y: -38, z: -10, scale: 1.3, opacity: 0.4 },
            { x: -35, y: -55, z: -14, scale: 0.8, opacity: 0.28 },
            { x: -37, y: -72, z: -18, scale: 1.0, opacity: 0.35 },
            { x: -34, y: -90, z: -12, scale: 0.55, opacity: 0.2 },

            // ========== RIGHT EDGE (full height) ==========
            { x: 36, y: -12, z: -14, scale: 0.9, opacity: 0.32 },
            { x: 34, y: -28, z: -10, scale: 1.5, opacity: 0.42 },
            { x: 38, y: -45, z: -16, scale: 0.7, opacity: 0.25 },
            { x: 35, y: -62, z: -12, scale: 1.2, opacity: 0.38 },
            { x: 37, y: -78, z: -20, scale: 0.6, opacity: 0.22 },
            { x: 34, y: -95, z: -14, scale: 1.0, opacity: 0.35 },

            // ========== CENTER AREA (with spacing) ==========
            { x: -10, y: -15, z: -20, scale: 1.6, opacity: 0.4 },
            { x: 12, y: -20, z: -18, scale: 0.85, opacity: 0.3 },
            { x: -5, y: -35, z: -22, scale: 1.3, opacity: 0.38 },
            { x: 8, y: -48, z: -16, scale: 1.7, opacity: 0.42 },
            { x: -12, y: -58, z: -14, scale: 0.75, opacity: 0.28 },
            { x: 5, y: -70, z: -20, scale: 1.4, opacity: 0.4 },
            { x: -8, y: -85, z: -18, scale: 1.1, opacity: 0.35 },
            { x: 10, y: -95, z: -12, scale: 0.9, opacity: 0.32 },

            // ========== FEATURES SECTION ==========
            { x: -22, y: -18, z: -8, scale: 0.5, opacity: 0.18 },
            { x: 20, y: -25, z: -22, scale: 1.9, opacity: 0.45 },
            { x: -16, y: -32, z: -15, scale: 1.0, opacity: 0.35 },

            // ========== DEMO SECTION ==========
            { x: 18, y: -42, z: -10, scale: 0.6, opacity: 0.22 },
            { x: -20, y: -50, z: -18, scale: 1.5, opacity: 0.4 },
            { x: 15, y: -55, z: -14, scale: 0.8, opacity: 0.28 },

            // ========== PRICING SECTION ==========
            { x: -25, y: -65, z: -16, scale: 1.2, opacity: 0.38 },
            { x: 22, y: -72, z: -12, scale: 0.7, opacity: 0.25 },
            { x: -18, y: -82, z: -20, scale: 1.6, opacity: 0.42 },

            // ========== BOTTOM CORNERS ==========
            { x: -36, y: -100, z: -10, scale: 0.5, opacity: 0.18 },
            { x: 36, y: -105, z: -14, scale: 0.7, opacity: 0.22 },
            { x: -30, y: -108, z: -18, scale: 1.0, opacity: 0.32 },
            { x: 30, y: -112, z: -12, scale: 0.85, opacity: 0.28 },

            // ========== EXTRA DEPTH LAYERS (far back) ==========
            { x: 0, y: -40, z: -35, scale: 2.5, opacity: 0.2 },
            { x: -15, y: -75, z: -30, scale: 2.0, opacity: 0.22 },
            { x: 15, y: -10, z: -32, scale: 1.8, opacity: 0.18 },
        ];


        positions.forEach(pos => {
            const logo = createMetaLogo(pos.x, pos.y, pos.z, pos.scale, pos.opacity);
            scene.add(logo);
            metaLogos.push(logo);
        });
    }

    createLogos();

    // Mouse interaction
    let mouseX = 0;
    let mouseY = 0;
    let targetMouseX = 0;
    let targetMouseY = 0;

    document.addEventListener('mousemove', (e) => {
        targetMouseX = (e.clientX / window.innerWidth - 0.5) * 2;
        targetMouseY = (e.clientY / window.innerHeight - 0.5) * 2;
    });

    // Scroll interaction
    let scrollY = 0;
    window.addEventListener('scroll', () => {
        scrollY = window.pageYOffset;
    });

    // Animation loop
    function animate() {
        requestAnimationFrame(animate);

        // Smooth mouse following
        mouseX += (targetMouseX - mouseX) * 0.05;
        mouseY += (targetMouseY - mouseY) * 0.05;

        const time = Date.now() * 0.001;

        metaLogos.forEach((logo, i) => {
            const userData = logo.userData;

            // Smooth floating animation
            const floatY = Math.sin(time * userData.floatSpeed + userData.phase) * userData.floatAmplitude;
            const wobbleX = Math.sin(time * 0.3 + userData.wobblePhase) * 0.2;

            // Rotation animation (slower, more subtle)
            logo.rotation.z += userData.rotationSpeedZ;
            logo.rotation.y += userData.rotationSpeedY;

            // Mouse parallax effect (subtle)
            const parallaxX = mouseX * 0.5 * (0.5 + (i % 4) * 0.15);
            const parallaxY = mouseY * 0.3 * (0.5 + (i % 3) * 0.1);

            // Scroll parallax (logos move up as you scroll down)
            const scrollFactor = scrollY * 0.003 * (0.5 + (i % 6) * 0.1);

            // Apply position with all effects
            logo.position.x = userData.originalX + wobbleX + parallaxX;
            logo.position.y = userData.originalY + floatY - scrollFactor + parallaxY;
        });

        // Camera subtle movement
        camera.position.x = mouseX * 2;
        camera.position.y = mouseY * 2;
        camera.lookAt(0, -scrollY * 0.01, 0);

        renderer.render(scene, camera);
    }

    animate();

    // Handle resize
    window.addEventListener('resize', () => {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
    });
}

/* ========================================
   NAVBAR
   ======================================== */
function initNavbar() {
    const navbar = document.querySelector('.navbar');
    let lastScroll = 0;

    window.addEventListener('scroll', () => {
        const currentScroll = window.pageYOffset;

        // Add shadow on scroll
        if (currentScroll > 50) {
            navbar.style.boxShadow = '0 4px 20px rgba(0,0,0,0.08)';
        } else {
            navbar.style.boxShadow = 'none';
        }

        lastScroll = currentScroll;
    });

    // Smooth scroll for anchor links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                const offset = 80; // Navbar height
                const targetPosition = target.getBoundingClientRect().top + window.pageYOffset - offset;
                window.scrollTo({
                    top: targetPosition,
                    behavior: 'smooth'
                });
            }
        });
    });
}

/* ========================================
   SCROLL ANIMATIONS (GSAP)
   ======================================== */
function initScrollAnimations() {
    // Register ScrollTrigger plugin
    gsap.registerPlugin(ScrollTrigger);

    // Animate sections on scroll
    const sections = document.querySelectorAll('section');

    sections.forEach(section => {
        // Animate section headers
        const header = section.querySelector('.section-header');
        if (header) {
            gsap.from(header.children, {
                scrollTrigger: {
                    trigger: header,
                    start: 'top 85%',
                    toggleActions: 'play none none reverse'
                },
                y: 50,
                opacity: 0,
                duration: 0.8,
                stagger: 0.15,
                ease: 'power3.out'
            });
        }
    });

    // Animate feature cards
    gsap.utils.toArray('.feature-card').forEach((card, i) => {
        gsap.from(card, {
            scrollTrigger: {
                trigger: card,
                start: 'top 90%',
                toggleActions: 'play none none reverse'
            },
            y: 60,
            opacity: 0,
            duration: 0.6,
            delay: (i % 3) * 0.1,
            ease: 'power3.out'
        });
    });

    // Animate system cards
    gsap.utils.toArray('.system-card').forEach((card, i) => {
        gsap.from(card, {
            scrollTrigger: {
                trigger: card,
                start: 'top 85%',
                toggleActions: 'play none none reverse'
            },
            x: i % 2 === 0 ? -50 : 50,
            opacity: 0,
            duration: 0.8,
            ease: 'power3.out'
        });
    });

    // Animate testimonial cards
    gsap.utils.toArray('.testimonial-card').forEach((card, i) => {
        gsap.from(card, {
            scrollTrigger: {
                trigger: card,
                start: 'top 90%',
                toggleActions: 'play none none reverse'
            },
            y: 40,
            opacity: 0,
            duration: 0.6,
            delay: i * 0.15,
            ease: 'power3.out'
        });
    });

    // Animate comparison cards
    gsap.utils.toArray('.comparison-card').forEach((card, i) => {
        gsap.from(card, {
            scrollTrigger: {
                trigger: card,
                start: 'top 85%',
                toggleActions: 'play none none reverse'
            },
            scale: 0.9,
            opacity: 0,
            duration: 0.8,
            delay: i * 0.2,
            ease: 'power3.out'
        });
    });

    // Animate unique card metrics
    gsap.utils.toArray('.metric').forEach((metric, i) => {
        gsap.from(metric, {
            scrollTrigger: {
                trigger: metric,
                start: 'top 90%',
                toggleActions: 'play none none reverse'
            },
            y: 30,
            opacity: 0,
            duration: 0.5,
            delay: i * 0.1,
            ease: 'power3.out'
        });
    });

    // Animate pricing quotes
    gsap.utils.toArray('.pricing-quotes blockquote').forEach((quote, i) => {
        gsap.from(quote, {
            scrollTrigger: {
                trigger: quote,
                start: 'top 90%',
                toggleActions: 'play none none reverse'
            },
            y: 20,
            opacity: 0,
            duration: 0.6,
            delay: i * 0.2,
            ease: 'power3.out'
        });
    });

    // Animate stats numbers
    const statValues = document.querySelectorAll('.stat-value');
    statValues.forEach(stat => {
        gsap.from(stat, {
            scrollTrigger: {
                trigger: stat,
                start: 'top 90%',
                toggleActions: 'play none none reverse'
            },
            scale: 0.5,
            opacity: 0,
            duration: 0.8,
            ease: 'elastic.out(1, 0.5)'
        });
    });
}

/* ========================================
   INTERACTIVE DEMO
   ======================================== */
function initDemo() {
    const nicheInput = document.getElementById('nicheInput');
    const analyzeBtn = document.getElementById('analyzeBtn');
    const demoResults = document.getElementById('demoResults');
    const demoLoading = demoResults.querySelector('.demo-loading');
    const demoContent = demoResults.querySelector('.demo-content');
    const nicheResult = document.getElementById('nicheResult');

    analyzeBtn.addEventListener('click', () => {
        const niche = nicheInput.value.trim();

        if (!niche) {
            // Shake animation for empty input
            gsap.to(nicheInput, {
                x: [-10, 10, -10, 10, 0],
                duration: 0.4,
                ease: 'power2.inOut'
            });
            nicheInput.focus();
            return;
        }

        // Show results container
        demoResults.classList.remove('hidden');
        demoLoading.classList.remove('hidden');
        demoContent.classList.add('hidden');

        // Scroll to results
        setTimeout(() => {
            demoResults.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }, 100);

        // Simulate analysis
        simulateAnalysis(niche);
    });

    // Also trigger on Enter key
    nicheInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            analyzeBtn.click();
        }
    });

    function simulateAnalysis(niche) {
        // Phase 1: Loading messages
        const loadingText = demoLoading.querySelector('p');
        const messages = [
            'Analisando padrões de intenção...',
            'Processando comportamentos de compra...',
            'Identificando assinaturas de conversão...',
            'Calculando Índice de Intenção Real...',
            'Gerando estratégia otimizada...'
        ];

        let messageIndex = 0;
        const messageInterval = setInterval(() => {
            messageIndex++;
            if (messageIndex < messages.length) {
                loadingText.textContent = messages[messageIndex];
            }
        }, 600);

        // Phase 2: Generate random results and show
        setTimeout(() => {
            clearInterval(messageInterval);

            // Generate random amazing results
            generateRandomResults(niche);

            demoLoading.classList.add('hidden');
            demoContent.classList.remove('hidden');
            nicheResult.textContent = niche;

            // Animate results appearing
            animateResults();
        }, 3000);
    }

    // Random data generator for amazing results
    function generateRandomResults(niche) {
        // Arrays of random audience names by category
        const audienceTypes = {
            compradores: [
                'Compradores Prontos',
                'Compradores Imediatos',
                'Compradores de Primeira Viagem',
                'Compradores Premium',
                'Compradores Recorrentes',
                'Compradores Impulsivos',
                'Compradores de Alto Ticket',
                'Compradores Comparativos'
            ],
            pesquisadores: [
                'Pesquisadores Ativos',
                'Pesquisadores Qualificados',
                'Pesquisadores de Preço',
                'Pesquisadores Intensos',
                'Pesquisadores de Reviews',
                'Pesquisadores Comparativos',
                'Pesquisadores de Última Hora',
                'Pesquisadores Convertidos'
            ],
            interessados: [
                'Interessados de Alto Valor',
                'Interessados Engajados',
                'Interessados Quentes',
                'Interessados com Urgência',
                'Interessados Pre-Compra',
                'Interessados Decisivos',
                'Interessados Maduros',
                'Interessados por Indicação'
            ],
            outros: [
                'Público Lookalike Premium',
                'Remarketing Qualificado',
                'Engajadores de Conteúdo',
                'Audiência de Concorrentes',
                'Visitantes Recorrentes',
                'Leads Aquecidos',
                'Seguidores Ativos',
                'Clientes em Potencial Alto'
            ]
        };

        // Generate costs with LOGICAL hierarchy: CPV < CPC < CPM < CPA
        // All values are EXTREMELY LOW to show AI optimization power

        // CPV - Cost per View (cheapest: R$ 0.003 - R$ 0.008)
        const cpv = (Math.random() * 0.005 + 0.003).toFixed(3).replace('.', ',');

        // CPC - Cost per Click (R$ 0.05 - R$ 0.12) - more than view, but still very low
        const cpc = (Math.random() * 0.07 + 0.05).toFixed(2).replace('.', ',');

        // CPM - Cost per 1000 impressions (R$ 0.80 - R$ 1.50) - good for visibility
        const cpm = (Math.random() * 0.7 + 0.8).toFixed(2).replace('.', ',');

        // CPA - Cost per Acquisition (R$ 3.50 - R$ 6.50) - highest but still fits budget of R$15/day = 2-4 sales/day
        const cpa = (Math.random() * 3 + 3.5).toFixed(2).replace('.', ',');

        // Update cost cards (order: CPV, CPC, CPM, CPA based on new HTML structure)
        const costCards = document.querySelectorAll('.cost-card.visible-cost .cost-value');
        if (costCards.length >= 4) {
            costCards[0].textContent = `R$ ${cpv}`;   // CPV - first card
            costCards[1].textContent = `R$ ${cpc}`;   // CPC - second card
            costCards[2].textContent = `R$ ${cpm}`;   // CPM - third card
            costCards[3].textContent = `R$ ${cpa}`;   // CPA - fourth card
        }

        // Generate 4 random audiences
        const usedNames = new Set();
        const categories = ['compradores', 'pesquisadores', 'interessados', 'outros'];

        const audienceCards = document.querySelectorAll('.audience-card:not(.locked-audience)');

        audienceCards.forEach((card, index) => {
            const category = categories[index % categories.length];
            const names = audienceTypes[category];
            let randomName;

            do {
                randomName = names[Math.floor(Math.random() * names.length)];
            } while (usedNames.has(randomName));

            usedNames.add(randomName);

            // Update audience name
            const nameEl = card.querySelector('.audience-name-tag');
            if (nameEl) nameEl.textContent = randomName;

            // Random audience size (100k - 2.5M)
            const sizes = ['127.000', '245.000', '389.000', '512.000', '678.000', '847.000', '923.000', '1.1 milhões', '1.3 milhões', '1.5 milhões', '1.8 milhões', '2.1 milhões', '2.4 milhões'];
            const randomSize = sizes[Math.floor(Math.random() * sizes.length)];
            const sizeEl = card.querySelector('.detail-row:nth-child(1) .detail-value');
            if (sizeEl) sizeEl.textContent = randomSize + ' pessoas';

            // Random intention (72% - 98%)
            const intention = Math.floor(Math.random() * 26 + 72);
            const intentionEl = card.querySelector('.detail-value.highlight-green, .detail-value.highlight-yellow');
            if (intentionEl) {
                intentionEl.textContent = intention + '%';
                if (intention >= 85) {
                    intentionEl.className = 'detail-value highlight-green';
                } else {
                    intentionEl.className = 'detail-value highlight-yellow';
                }
            }

            // Random urgency (3-21 days)
            const urgencies = ['3 dias', '5 dias', '7 dias', '10 dias', '14 dias', '21 dias'];
            const randomUrgency = urgencies[Math.floor(Math.random() * urgencies.length)];
            const urgencyEl = card.querySelector('.detail-row:nth-child(3) .detail-value');
            if (urgencyEl) urgencyEl.textContent = randomUrgency;

            // Update bar fill
            const barFill = card.querySelector('.bar-fill');
            if (barFill) {
                barFill.style.width = intention + '%';
                if (intention >= 85) {
                    barFill.className = 'bar-fill';
                } else {
                    barFill.className = 'bar-fill medium';
                }
            }
        });

        // Generate random hidden audiences count (5-12)
        const hiddenCount = Math.floor(Math.random() * 8 + 5);
        const hiddenHint = document.querySelector('.more-audiences-hint span');
        if (hiddenHint) {
            hiddenHint.textContent = `+ ${hiddenCount} públicos ocultos esperando por você 🔒`;
        }

        // Calculate amazing metrics for display
        const roasBase = (Math.random() * 5 + 3).toFixed(1); // 3.0x - 8.0x
        const roiBase = (Math.random() * 400 + 200).toFixed(0); // 200% - 600%
        const costReduction = Math.floor(Math.random() * 30 + 55); // 55% - 85%

        // Update campaign preview items with random amazing stats
        const campaignRows = document.querySelectorAll('.campaign-row:not(.locked-row)');
        const amazingStats = [
            `Todos os ${10 + hiddenCount} públicos com nomes e tamanhos`,
            `Porcentagem exata de intenção de cada grupo`,
            `Custos detalhados: CPC R$${cpc}, CPV R$${cpv}, CPA R$${cpa}`,
            `ROAS projetado: ${roasBase}x`,
            `Redução de custos estimada: ${costReduction}%`
        ];

        campaignRows.forEach((row, index) => {
            const textEl = row.querySelector('.row-text');
            if (textEl && amazingStats[index]) {
                textEl.textContent = amazingStats[index];
            }
        });
    }

    function animateResults() {
        // Animate intention bars filling
        const intentionFills = document.querySelectorAll('.intention-fill');
        intentionFills.forEach((fill, i) => {
            const targetWidth = fill.style.width;
            fill.style.width = '0%';

            gsap.to(fill, {
                width: targetWidth,
                duration: 1,
                delay: 0.3 + (i * 0.15),
                ease: 'power3.out'
            });
        });

        // Animate budget circles
        const budgetCircles = document.querySelectorAll('.budget-circle:not(.locked)');
        budgetCircles.forEach((circle, i) => {
            gsap.from(circle, {
                scale: 0,
                duration: 0.6,
                delay: 0.5 + (i * 0.1),
                ease: 'elastic.out(1, 0.5)'
            });
        });

        // Animate strategy items
        const strategyItems = document.querySelectorAll('.strategy-item');
        strategyItems.forEach((item, i) => {
            gsap.from(item, {
                x: -30,
                opacity: 0,
                duration: 0.4,
                delay: 0.3 + (i * 0.1),
                ease: 'power3.out'
            });
        });

        // Animate unlock section
        gsap.from('.unlock-section', {
            y: 30,
            opacity: 0,
            duration: 0.8,
            delay: 1,
            ease: 'power3.out'
        });

        // Pulse animation on unlock button
        gsap.to('.unlock-btn', {
            boxShadow: '0 10px 40px rgba(0, 100, 224, 0.4)',
            duration: 1,
            delay: 1.5,
            repeat: -1,
            yoyo: true,
            ease: 'power2.inOut'
        });
    }
}

/* ========================================
   PARALLAX EFFECTS
   ======================================== */
function initParallax() {
    const orbs = document.querySelectorAll('.gradient-orb');

    window.addEventListener('mousemove', (e) => {
        const mouseX = e.clientX / window.innerWidth - 0.5;
        const mouseY = e.clientY / window.innerHeight - 0.5;

        orbs.forEach((orb, i) => {
            const speed = (i + 1) * 20;
            gsap.to(orb, {
                x: mouseX * speed,
                y: mouseY * speed,
                duration: 1,
                ease: 'power3.out'
            });
        });
    });

    // Parallax on scroll for hero elements
    gsap.to('.hero-content', {
        scrollTrigger: {
            trigger: '.hero',
            start: 'top top',
            end: 'bottom top',
            scrub: 1
        },
        y: 100,
        opacity: 0.5
    });
}

/* ========================================
   HOVER EFFECTS
   ======================================== */
function initHoverEffects() {
    // Feature cards 3D tilt effect
    const featureCards = document.querySelectorAll('.feature-card');

    featureCards.forEach(card => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;

            const centerX = rect.width / 2;
            const centerY = rect.height / 2;

            const rotateX = (y - centerY) / 20;
            const rotateY = (centerX - x) / 20;

            card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-8px)`;
        });

        card.addEventListener('mouseleave', () => {
            card.style.transform = 'perspective(1000px) rotateX(0) rotateY(0) translateY(0)';
        });
    });

    // Magnetic button effect
    const buttons = document.querySelectorAll('.btn-primary, .btn-lg, .btn-xl');

    buttons.forEach(btn => {
        btn.addEventListener('mousemove', (e) => {
            const rect = btn.getBoundingClientRect();
            const x = e.clientX - rect.left - rect.width / 2;
            const y = e.clientY - rect.top - rect.height / 2;

            gsap.to(btn, {
                x: x * 0.2,
                y: y * 0.2,
                duration: 0.3,
                ease: 'power3.out'
            });
        });

        btn.addEventListener('mouseleave', () => {
            gsap.to(btn, {
                x: 0,
                y: 0,
                duration: 0.5,
                ease: 'elastic.out(1, 0.5)'
            });
        });
    });

    // System cards hover glow
    const systemCards = document.querySelectorAll('.system-card');

    systemCards.forEach(card => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = ((e.clientX - rect.left) / rect.width) * 100;
            const y = ((e.clientY - rect.top) / rect.height) * 100;

            card.style.background = `radial-gradient(circle at ${x}% ${y}%, rgba(0, 100, 224, 0.05), white)`;
        });

        card.addEventListener('mouseleave', () => {
            card.style.background = 'white';
        });
    });
}

/* ========================================
   COUNTER ANIMATION (for stats)
   ======================================== */
function animateCounter(element, target, suffix = '') {
    let current = 0;
    const increment = target / 50;
    const duration = 2000;
    const stepTime = duration / 50;

    const timer = setInterval(() => {
        current += increment;
        if (current >= target) {
            current = target;
            clearInterval(timer);
        }
        element.textContent = Math.floor(current) + suffix;
    }, stepTime);
}

/* ========================================
   INTERSECTION OBSERVER FOR LAZY ANIMATIONS
   ======================================== */
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('visible');
        }
    });
}, observerOptions);

// Observe all animatable elements
document.querySelectorAll('.reveal').forEach(el => {
    observer.observe(el);
});

/* ========================================
   TYPING EFFECT FOR DEMO INPUT PLACEHOLDER
   ======================================== */
function initTypingPlaceholder() {
    const input = document.getElementById('nicheInput');
    const examples = [
        'Loja de suplementos',
        'Curso de inglês online',
        'E-commerce de moda feminina',
        'Clínica de estética',
        'Agência de marketing digital',
        'Consultoria financeira'
    ];

    let currentExample = 0;
    let currentChar = 0;
    let isDeleting = false;
    let isPaused = false;

    function type() {
        if (document.activeElement === input) {
            setTimeout(type, 100);
            return;
        }

        const example = examples[currentExample];

        if (isPaused) {
            isPaused = false;
            isDeleting = true;
            setTimeout(type, 1500);
            return;
        }

        if (!isDeleting) {
            input.placeholder = 'Ex: ' + example.substring(0, currentChar + 1) + '...';
            currentChar++;

            if (currentChar === example.length) {
                isPaused = true;
                setTimeout(type, 2000);
                return;
            }
        } else {
            input.placeholder = 'Ex: ' + example.substring(0, currentChar) + '...';
            currentChar--;

            if (currentChar === 0) {
                isDeleting = false;
                currentExample = (currentExample + 1) % examples.length;
            }
        }

        const speed = isDeleting ? 30 : 60;
        setTimeout(type, speed);
    }

    setTimeout(type, 1000);
}

// Initialize typing effect after DOM loads
document.addEventListener('DOMContentLoaded', initTypingPlaceholder);

/* ========================================
   SMOOTH REVEAL ON PAGE LOAD
   ======================================== */
window.addEventListener('load', () => {
    document.body.classList.add('loaded');

    // Animate hero elements sequentially
    gsap.timeline()
        .from('.hero-badge', { y: 30, opacity: 0, duration: 0.6 })
        .from('.hero-title', { y: 50, opacity: 0, duration: 0.8 }, '-=0.3')
        .from('.hero-subtitle', { y: 30, opacity: 0, duration: 0.6 }, '-=0.4')
        .from('.hero-ctas', { y: 30, opacity: 0, duration: 0.6 }, '-=0.3')
        .from('.hero-stats', { y: 30, opacity: 0, duration: 0.6 }, '-=0.3');
});
