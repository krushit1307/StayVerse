import { useEffect, useRef, useState, MutableRefObject } from 'react';

export function useInView(options = {}): [MutableRefObject<any>, boolean] {
  const ref = useRef<any>(null);
  const [inView, setInView] = useState(false);
  
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setInView(true);
        observer.unobserve(entry.target); // animate once
      }
    }, { threshold: 0.05, ...options });
    
    if (ref.current) {
      // Check if already in view immediately on mount
      const rect = ref.current.getBoundingClientRect();
      if (rect.top < window.innerHeight && rect.bottom >= 0) {
        setInView(true);
      } else {
        observer.observe(ref.current);
      }
    }
    return () => observer.disconnect();
  }, []);
  
  return [ref, inView];
}
