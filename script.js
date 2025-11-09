// Landing page functionality
const landingOverlay = document.getElementById('landing-overlay');
const enterButton = document.getElementById('enter-button');
const logoContainer = document.getElementById('logo-container');
const eyeInner = document.querySelector('.eye-inner');
const eyeIris = document.querySelector('.eye-iris');
const eyePupil = document.querySelector('.eye-pupil');
const body = document.body;

// Custom easing functions
function easeOutCubic(t) {
    return 1 - Math.pow(1 - t, 3);
}

function easeInOutCubic(t) {
    return t < 0.5 
        ? 4 * t * t * t 
        : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function easeOutElastic(t) {
    const c4 = (2 * Math.PI) / 3;
    return t === 0
        ? 0
        : t === 1
        ? 1
        : Math.pow(2, -10 * t) * Math.sin((t * 10 - 0.75) * c4) + 1;
}

if (enterButton && landingOverlay) {
    enterButton.addEventListener('click', () => {
        // Open the eye
        if (eyeInner && eyeIris && eyePupil) {
            eyeInner.classList.remove('eye-closed');
            eyeInner.classList.add('eye-open');
            
            // Animation parameters
            let startTime = null;
            const eyeLidDuration = 1000; // 1 second for eyelid
            const irisDuration = 900; // 0.9 seconds for iris (longer)
            const pupilDuration = 400; // 0.4 seconds for pupil
            
            const closedY = 112;
            const openY = 88;
            // Iris should start appearing much earlier - when eyelid is at Y=109 (only ~12% open)
            const irisStartY = 109;
            const irisStartProgress = (closedY - irisStartY) / (closedY - openY);
            const irisStartDelay = irisStartProgress * eyeLidDuration;
            
            // Animate eyelid opening
            function animateEyelid(currentTime) {
                const elapsed = currentTime - startTime;
                const progress = Math.min(elapsed / eyeLidDuration, 1);
                
                // Use ease-out-cubic for natural opening
                const eased = easeOutCubic(progress);
                
                // More natural opening: start more closed, open wider
                const controlY = closedY - (eased * (closedY - openY));
                const currentPath = `M 65 100 Q 100 ${controlY} 135 100`;
                eyeInner.setAttribute('d', currentPath);
                
                if (progress < 1) {
                    requestAnimationFrame(animateEyelid);
                }
            }
            
            // Animate iris growing - starts very early when eyelid just begins to open
            function animateIris(currentTime) {
                const elapsed = currentTime - startTime;
                const adjustedElapsed = Math.max(0, elapsed - irisStartDelay);
                const progress = Math.min(adjustedElapsed / irisDuration, 1);
                
                // Calculate how much eyelid is open to determine iris visibility
                const eyelidProgress = Math.min(elapsed / eyeLidDuration, 1);
                const eyelidEased = easeOutCubic(eyelidProgress);
                const currentControlY = closedY - (eyelidEased * (closedY - openY));
                
                // Start iris very early when eyelid just begins to open (controlY <= irisStartY)
                if (currentControlY <= irisStartY || elapsed >= irisStartDelay) {
                    // Use a gentler easing for smoother growth
                    const eased = progress < 1 ? easeOutElastic(progress) : 1;
                    const maxRadiusX = 20;
                    const maxRadiusY = 12;
                    const radiusX = eased * maxRadiusX;
                    const radiusY = eased * maxRadiusY;
                    
                    eyeIris.setAttribute('rx', radiusX);
                    eyeIris.setAttribute('ry', radiusY);
                    
                    // Make iris visible much earlier and more prominently
                    // Calculate visibility based on how much eyelid has opened since iris start
                    let visibilityProgress = 1;
                    if (currentControlY > irisStartY) {
                        // Eyelid hasn't reached iris start point yet, but we still show it
                        visibilityProgress = Math.max(0.3, 1 - ((currentControlY - irisStartY) / (closedY - irisStartY)));
                    } else {
                        // Eyelid is past iris start, iris becomes more visible as eyelid opens
                        visibilityProgress = Math.min(1, 0.5 + ((irisStartY - currentControlY) / (irisStartY - openY)) * 0.5);
                    }
                    
                    // Combine iris growth progress with visibility
                    const finalOpacity = Math.min(eased * 0.7 * visibilityProgress, 0.7);
                    eyeIris.style.opacity = Math.max(0.2, finalOpacity); // Minimum 20% opacity so it's always visible
                    
                    if (progress < 1 || eyelidProgress < 1) {
                        requestAnimationFrame(animateIris);
                    } else {
                        eyeIris.classList.add('visible');
                    }
                } else {
                    // Eyelid not open enough yet, but start showing iris anyway with low opacity
                    eyeIris.setAttribute('rx', 2);
                    eyeIris.setAttribute('ry', 1);
                    eyeIris.style.opacity = 0.15;
                    requestAnimationFrame(animateIris);
                }
            }
            
            // Animate pupil growing - starts when iris is partially visible
            function animatePupil(currentTime) {
                const elapsed = currentTime - startTime;
                // Pupil starts when iris has grown a bit (after irisStartDelay + some iris growth)
                const pupilStartDelay = irisStartDelay + (irisDuration * 0.3); // Start when iris is 30% grown
                const adjustedElapsed = Math.max(0, elapsed - pupilStartDelay);
                const progress = Math.min(adjustedElapsed / pupilDuration, 1);
                
                if (elapsed >= pupilStartDelay) {
                    const eased = easeInOutCubic(progress);
                    const maxRadius = 10;
                    const radius = eased * maxRadius;
                    
                    eyePupil.setAttribute('r', radius);
                    eyePupil.style.opacity = eased;
                    
                    if (progress < 1) {
                        requestAnimationFrame(animatePupil);
                    } else {
                        eyePupil.classList.add('visible');
                    }
                } else {
                    requestAnimationFrame(animatePupil);
                }
            }
            
            // Start all animations with synchronized timing
            requestAnimationFrame((time) => {
                startTime = time;
                animateEyelid(time);
                animateIris(time);
                animatePupil(time);
            });
        }
        
        // Wait for complete eye animation, then lift logo to top
        setTimeout(() => {
            // Start lifting animation
            if (logoContainer) {
                logoContainer.classList.add('lifting');
            }
            
            // Then fade out overlay and scroll to front page
            setTimeout(() => {
                landingOverlay.classList.add('hidden');
                body.classList.remove('landing-active');
                // Scroll to front page
                const frontPage = document.getElementById('front-page');
                if (frontPage) {
                    frontPage.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }
            }, 1200); // After lift animation completes
        }, 1500);
    });
}


// Front page button handlers
document.addEventListener('DOMContentLoaded', () => {
    // Keep body scroll locked until landing page is dismissed
    if (landingOverlay && !landingOverlay.classList.contains('hidden')) {
        body.classList.add('landing-active');
    }

    // Login button handler
    const loginButton = document.getElementById('login-button');
    if (loginButton) {
        loginButton.addEventListener('click', () => {
            // Placeholder for login functionality
            console.log('Login button clicked');
            // TODO: Implement login functionality
        });
    }

    // Membership application button handler
    const membershipButton = document.getElementById('membership-button');
    if (membershipButton) {
        membershipButton.addEventListener('click', () => {
            // Placeholder for membership application functionality
            console.log('Membership application button clicked');
            // TODO: Implement membership application functionality
        });
    }

    // Start blinking animation for front page logo
    const frontEyelid = document.querySelector('.front-eyelid');
    if (frontEyelid) {
        setTimeout(() => {
            startFrontPageBlinking();
        }, 2000);
    }
});

// Random blinking animation for front page logo
function startFrontPageBlinking() {
    const frontEyelid = document.querySelector('.front-eyelid');
    if (!frontEyelid) {
        console.warn('Front eyelid not found');
        return;
    }
    
    // Path definitions - closed (default) and open
    const closedY = 110; // Closed position (as in original logo)
    const openY = 90;    // Open position
    const closedPath = `M 65 100 Q 100 ${closedY} 135 100`;
    const openPath = `M 65 100 Q 100 ${openY} 135 100`;
    
    // Start with closed eye (matching original logo)
    frontEyelid.setAttribute('d', closedPath);
    
    // Blink function - opens then closes
    function blink() {
        // Phase 1: Open the eye
        let openStartTime = null;
        const openDuration = 120; // 120ms to open
        
        function animateOpen(currentTime) {
            if (!openStartTime) openStartTime = currentTime;
            const elapsed = currentTime - openStartTime;
            const progress = Math.min(elapsed / openDuration, 1);
            
            // Ease-out for natural opening
            const eased = 1 - Math.pow(1 - progress, 3);
            
            // Interpolate from closed to open
            const currentY = closedY - (eased * (closedY - openY));
            const currentPath = `M 65 100 Q 100 ${currentY} 135 100`;
            frontEyelid.setAttribute('d', currentPath);
            
            if (progress < 1) {
                requestAnimationFrame(animateOpen);
            } else {
                // Phase 2: Stay open briefly
                setTimeout(() => {
                    // Phase 3: Close the eye
                    let closeStartTime = null;
                    const closeDuration = 100; // 100ms to close
                    
                    function animateClose(currentTime) {
                        if (!closeStartTime) closeStartTime = currentTime;
                        const elapsed = currentTime - closeStartTime;
                        const progress = Math.min(elapsed / closeDuration, 1);
                        
                        // Ease-in for natural closing
                        const eased = progress * progress;
                        
                        // Interpolate from open to closed
                        const currentY = openY + (eased * (closedY - openY));
                        const currentPath = `M 65 100 Q 100 ${currentY} 135 100`;
                        frontEyelid.setAttribute('d', currentPath);
                        
                        if (progress < 1) {
                            requestAnimationFrame(animateClose);
                        } else {
                            // Ensure we end at exactly closed position
                            frontEyelid.setAttribute('d', closedPath);
                        }
                    }
                    
                    requestAnimationFrame(animateClose);
                }, 80); // Stay open for 80ms
            }
        }
        
        requestAnimationFrame(animateOpen);
    }
    
    // Schedule random blinks
    function scheduleNextBlink() {
        // Random delay between 2-5 seconds
        const delay = Math.random() * 3000 + 2000;
        setTimeout(() => {
            blink();
            scheduleNextBlink();
        }, delay);
    }
    
    // Start blinking after initial delay
    setTimeout(() => {
        scheduleNextBlink();
    }, 2000);
}

