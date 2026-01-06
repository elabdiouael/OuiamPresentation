'use client';
import React, { useState, useEffect } from 'react';
import { slides, chapters } from '@/data/content';
import styles from './Navbar.module.css';

interface NavbarProps {
  onNavigate: (index: number) => void;
  currentIndex: number;
}

export default function Navbar({ onNavigate, currentIndex }: NavbarProps) {
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [hoveredSection, setHoveredSection] = useState<string | null>(null);
  const [expandedMobileSection, setExpandedMobileSection] = useState<string | null>(null);
  
  // Smart Scroll Logic
  const [isVisible, setIsVisible] = useState(true);
  const [lastScrollY, setLastScrollY] = useState(0);

  useEffect(() => {
    const controlNavbar = () => {
      if (typeof window !== 'undefined') {
        const currentScrollY = window.scrollY;
        if (currentScrollY > lastScrollY && currentScrollY > 100 && !isMobileOpen) {
          setIsVisible(false);
        } else {
          setIsVisible(true);
        }
        setLastScrollY(currentScrollY);
      }
    };
    window.addEventListener('scroll', controlNavbar);
    return () => window.removeEventListener('scroll', controlNavbar);
  }, [lastScrollY, isMobileOpen]);

  // --- LOGIC SIMPLE (PLUS DE SESSIONS) ---
  const visibleSections = Object.entries(chapters);

  const getSectionSlides = (sectionName: string, startIndex: number) => {
    const keys = Object.keys(chapters);
    const keyIndex = keys.indexOf(sectionName);
    const nextKey = keys[keyIndex + 1];
    const realNextIndex = nextKey ? chapters[nextKey as keyof typeof chapters] : slides.length;

    return slides.slice(startIndex, realNextIndex).map((slide, localIdx) => ({
      globalIndex: startIndex + localIdx,
      title: slide.title || `Slide ${slide.id}`,
      type: slide.type
    }));
  };

  const toggleMobile = () => setIsMobileOpen(!isMobileOpen);

  return (
    <>
      <nav 
        className={styles.nav}
        style={{ 
          transform: isVisible ? 'translate(-50%, 0)' : 'translate(-50%, -150%)',
          justifyContent: 'space-between', // Retour au standard (Logo à gauche, Menu à droite)
          gap: '20px'
        }}
      >
        {/* --- LOGO (REBRANDED) --- */}
        <div className={styles.logo} onClick={() => { onNavigate(0); setIsMobileOpen(false); }}>
          DATA<span>PROJECT</span>
        </div>

        {/* --- MENU PRINCIPAL (Clean) --- */}
        <div className={styles.menu}>
          {visibleSections.map(([name, startIndex]) => {
            const sectionItems = getSectionSlides(name, startIndex);
            const keys = Object.keys(chapters);
            const keyIndex = keys.indexOf(name);
            const nextKey = keys[keyIndex + 1];
            const endIndex = nextKey ? chapters[nextKey as keyof typeof chapters] : slides.length;
            
            const isActive = currentIndex >= startIndex && currentIndex < endIndex;

            return (
              <div 
                key={name} 
                className={styles.itemContainer}
                onMouseEnter={() => setHoveredSection(name)}
                onMouseLeave={() => setHoveredSection(null)}
              >
                <button 
                  onClick={() => onNavigate(startIndex)}
                  className={`${styles.btn} ${isActive ? styles.activeBtn : ''}`}
                >
                  {name}
                </button>
                {hoveredSection === name && (
                  <div className={styles.dropdown}>
                    <div className={styles.dropdownContent}>
                      <div className={styles.dropdownHeader}>// {name}_MODULE</div>
                      <div className={styles.dropdownList}>
                        {sectionItems.map((item, idx) => (
                          <div
                            key={item.globalIndex}
                            style={{ animationDelay: `${idx * 0.05}s` }}
                            className={`${styles.dropdownItem} ${currentIndex === item.globalIndex ? styles.dropdownActive : ''}`}
                            onClick={(e) => {
                              e.stopPropagation();
                              onNavigate(item.globalIndex);
                              setHoveredSection(null);
                            }}
                          >
                            <span className={styles.typeIcon}>{item.type === 'interactive-code' ? 'CODE' : 'DOC'}</span>
                            {item.title}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Hamburger Mobile */}
        <button 
          className={`${styles.hamburger} ${isMobileOpen ? styles.open : ''}`} 
          onClick={toggleMobile}
        >
          <span className={styles.bar}></span>
          <span className={styles.bar}></span>
          <span className={styles.bar}></span>
        </button>

        <div className={styles.progressContainer}>
          <div className={styles.progressBar} style={{ width: `${((currentIndex + 1) / slides.length) * 100}%` }} />
        </div>
      </nav>

      {/* --- MOBILE MENU --- */}
      <div className={`${styles.mobileMenu} ${isMobileOpen ? styles.open : ''}`}>
        {visibleSections.map(([name, startIndex]) => {
            const sectionItems = getSectionSlides(name, startIndex);
            const keys = Object.keys(chapters);
            const keyIndex = keys.indexOf(name);
            const nextKey = keys[keyIndex + 1];
            const endIndex = nextKey ? chapters[nextKey as keyof typeof chapters] : slides.length;
            const isActive = currentIndex >= startIndex && currentIndex < endIndex;
            const isExpanded = expandedMobileSection === name;

          return (
            <React.Fragment key={name}>
              <button 
                className={`${styles.mobileBtn} ${isActive ? styles.mobileBtnActive : ''}`}
                onClick={() => setExpandedMobileSection(isExpanded ? null : name)}
              >
                {name} {isExpanded ? '▲' : '▼'}
              </button>
              
              {isExpanded && (
                <div className={styles.mobileSubMenu}>
                  {sectionItems.map((item) => (
                    <div 
                      key={item.globalIndex}
                      className={`${styles.mobileSubItem} ${currentIndex === item.globalIndex ? styles.mobileSubItemActive : ''}`}
                      onClick={() => {
                        onNavigate(item.globalIndex);
                        setIsMobileOpen(false);
                      }}
                    >
                        • {item.title}
                    </div>
                  ))}
                </div>
              )}
            </React.Fragment>
          );
        })}
      </div>
    </>
  );
}