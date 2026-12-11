import React, { useState } from 'react';
import type { CourseDefinition } from '../types/learning';

interface CourseArtworkProps {
  course: CourseDefinition;
  className?: string;
}

export function CourseArtwork({ course, className = 'w-full h-44' }: CourseArtworkProps) {
  const [imgFailed, setImgFailed] = useState(false);

  if (course.imageUrl && !imgFailed) {
    return (
      <div className={`relative overflow-hidden bg-[#F1F5F9] ${className}`}>
        <img
          src={course.imageUrl}
          alt={`${course.title} illustration`}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="w-full h-full object-cover"
        />
      </div>
    );
  }

  // Bespoke Swiss Editorial SVG Illustrations for additional courses & resilient image fallback
  return (
    <div
      className={`relative overflow-hidden bg-[#F8FAFC] flex items-center justify-center p-4 ${className}`}
      aria-label={`${course.title} geometric diagram`}
    >
      {course.svgMotif === 'physics' ? (
        <svg viewBox="0 0 320 200" className="w-full h-full max-w-[280px]" aria-hidden="true">
          <defs>
            <pattern id="phys-grid" width="24" height="24" patternUnits="userSpaceOnUse">
              <path d="M 24 0 L 0 0 0 24" fill="none" stroke="#E2E8F0" strokeWidth="1" />
            </pattern>
          </defs>
          <rect width="320" height="200" rx="8" fill="url(#phys-grid)" />
          <path d="M 38 158 Q 160 22 282 158" fill="none" stroke="#D97706" strokeWidth="3" strokeDasharray="6 5" />
          <line x1="48" y1="158" x2="152" y2="74" stroke="#1E293B" strokeWidth="3" strokeLinecap="round" />
          <polygon points="156,70 144,72 151,82" fill="#1E293B" />
          <circle cx="160" cy="90" r="16" fill="#FFFFFF" stroke="#D97706" strokeWidth="3" />
          <circle cx="160" cy="90" r="5" fill="#D97706" />
          <line x1="176" y1="90" x2="250" y2="90" stroke="#2563EB" strokeWidth="3" strokeLinecap="round" />
          <polygon points="256,90 244,84 244,96" fill="#2563EB" />
        </svg>
      ) : (
        <svg viewBox="0 0 320 200" className="w-full h-full max-w-[280px]" aria-hidden="true">
          <rect width="320" height="200" rx="8" fill="#F1F5F9" />
          <line x1="58" y1="104" x2="146" y2="52" stroke="#94A3B8" strokeWidth="2.5" />
          <line x1="58" y1="104" x2="132" y2="148" stroke="#0F766E" strokeWidth="3.5" />
          <line x1="132" y1="148" x2="216" y2="124" stroke="#0F766E" strokeWidth="3.5" />
          <line x1="146" y1="52" x2="262" y2="96" stroke="#94A3B8" strokeWidth="2.5" />
          <line x1="216" y1="124" x2="262" y2="96" stroke="#0F766E" strokeWidth="3.5" />
          <line x1="146" y1="52" x2="216" y2="124" stroke="#CBD5E1" strokeWidth="2" />
          <circle cx="58" cy="104" r="14" fill="#0F766E" />
          <circle cx="146" cy="52" r="13" fill="#FFFFFF" stroke="#64748B" strokeWidth="2.5" />
          <circle cx="132" cy="148" r="14" fill="#0F766E" />
          <circle cx="216" cy="124" r="14" fill="#0F766E" />
          <circle cx="262" cy="96" r="15" fill="#1E293B" stroke="#0F766E" strokeWidth="3" />
        </svg>
      )}
    </div>
  );
}
