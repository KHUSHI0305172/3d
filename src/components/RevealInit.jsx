'use client';
import { useEffect } from 'react';

// Scroll-in animation for every element with the "rv" class.
// A MutationObserver also catches elements that appear later (client-side page changes, streamed content),
// so a page can never stay invisible after clicking a menu link.
export default function RevealInit() {
  useEffect(() => {
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('on'); io.unobserve(e.target); } }),
      { threshold: 0.08, rootMargin: '0px 0px 80px 0px' }
    );
    const seen = new WeakSet();
    let n = 0;
    const take = (el) => {
      if (seen.has(el) || el.classList.contains('on')) return;
      seen.add(el);
      if (el.getBoundingClientRect().top < window.innerHeight) el.classList.add('on'); // already on screen: show at once
      else { el.style.transitionDelay = (n++ % 3) * 60 + 'ms'; io.observe(el); }
    };
    const scan = (node) => {
      if (node.nodeType !== 1) return;
      if (node.matches('.rv')) take(node);
      node.querySelectorAll('.rv').forEach(take);
    };
    scan(document.body);
    const mo = new MutationObserver((ms) => ms.forEach((m) => m.addedNodes.forEach(scan)));
    mo.observe(document.body, { childList: true, subtree: true });
    return () => { io.disconnect(); mo.disconnect(); };
  }, []);
  return null;
}
