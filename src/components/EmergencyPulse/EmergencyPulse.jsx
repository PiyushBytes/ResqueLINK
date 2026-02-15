import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import './EmergencyPulse.css';

const EmergencyPulse = ({ isActive = true, size = 'medium', intensity = 'high' }) => {
  const pulseRef = useRef(null);
  const ringRef1 = useRef(null);
  const ringRef2 = useRef(null);
  const ringRef3 = useRef(null);

  useEffect(() => {
    if (!isActive || !pulseRef.current) return;

    // Core pulse animation
    const corePulse = gsap.timeline({ repeat: -1 });
    corePulse.to(pulseRef.current, {
      scale: 1.2,
      duration: 0.8,
      ease: 'power2.inOut',
      yoyo: true,
      repeat: -1
    });

    // Ring animations - staggered outward pulse
    const ring1Animation = gsap.timeline({ repeat: -1 });
    ring1Animation.fromTo(ringRef1.current,
      { scale: 0.8, opacity: 0.8 },
      {
        scale: 2,
        opacity: 0,
        duration: 2,
        ease: 'power2.out'
      }
    );

    const ring2Animation = gsap.timeline({ repeat: -1, delay: 0.4 });
    ring2Animation.fromTo(ringRef2.current,
      { scale: 0.8, opacity: 0.8 },
      {
        scale: 2,
        opacity: 0,
        duration: 2,
        ease: 'power2.out'
      }
    );

    const ring3Animation = gsap.timeline({ repeat: -1, delay: 0.8 });
    ring3Animation.fromTo(ringRef3.current,
      { scale: 0.8, opacity: 0.8 },
      {
        scale: 2,
        opacity: 0,
        duration: 2,
        ease: 'power2.out'
      }
    );

    // Glow effect animation
    gsap.to(pulseRef.current, {
      boxShadow: intensity === 'high'
        ? '0 0 40px rgba(239, 68, 68, 0.9), 0 0 80px rgba(239, 68, 68, 0.6)'
        : '0 0 20px rgba(239, 68, 68, 0.7), 0 0 40px rgba(239, 68, 68, 0.4)',
      duration: 0.8,
      yoyo: true,
      repeat: -1,
      ease: 'power2.inOut'
    });

    // Cleanup
    return () => {
      corePulse.kill();
      ring1Animation.kill();
      ring2Animation.kill();
      ring3Animation.kill();
    };
  }, [isActive, intensity]);

  if (!isActive) return null;

  return (
    <div className={`emergency-pulse-container ${size}`}>
      <div ref={ringRef1} className="pulse-ring"></div>
      <div ref={ringRef2} className="pulse-ring"></div>
      <div ref={ringRef3} className="pulse-ring"></div>
      <div ref={pulseRef} className={`pulse-core ${intensity}`}>
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="white"
          className="alert-icon"
        >
          <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z"/>
        </svg>
      </div>
    </div>
  );
};

export default EmergencyPulse;
