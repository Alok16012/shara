"use client";

import React, { useState, useEffect } from "react";
import { 
  Download, 
  ShieldCheck, 
  Zap, 
  Headphones, 
  ChevronDown, 
  MessageCircle, 
  Play, 
  Lock, 
  Award,
  Sparkles
} from "lucide-react";

interface Matka777LandingProps {
  onPlayOnline?: () => void;
}

export default function Matka777Landing({ onPlayOnline }: Matka777LandingProps) {
  const [activeFaq, setActiveFaq] = useState<number | null>(null);

  useEffect(() => {
    document.title = "SARA777 — Trusted Online Matka App & Play";
  }, []);

  const toggleFaq = (index: number) => {
    setActiveFaq(activeFaq === index ? null : index);
  };

  const gameRates = [
    { name: "Single Digit", bet: "10 Rs", winning: "95" },
    { name: "Jodi Digit", bet: "10 Rs", winning: "950" },
    { name: "Red Bracket", bet: "10 Rs", winning: "950" },
    { name: "Single Pana", bet: "10 Rs", winning: "1500" },
    { name: "Double Pana", bet: "10 Rs", winning: "3000" },
    { name: "Triple Pana", bet: "10 Rs", winning: "7000" },
    { name: "Half Sangam", bet: "10 Rs", winning: "10000" },
    { name: "Full Sangam", bet: "10 Rs", winning: "100000" },
  ];

  const faqs = [
    {
      q: "How do I start playing on SARA777?",
      a: "Download the official SARA777 app using the download button above, install the APK on your Android device, register your mobile number with OTP, add funds via UPI, and you can start playing in minutes."
    },
    {
      q: "Is it safe to add money to my wallet?",
      a: "Yes, absolutely. We use industry-standard encryption and partner with trusted payment gateways to ensure all your deposits and UPI transactions are 100% secure and encrypted."
    },
    {
      q: "How long does withdrawal take?",
      a: "We pride ourselves on instant payouts. Once you initiate a withdrawal request from your wallet, the amount is typically credited to your bank account or UPI within 10-15 minutes."
    },
    {
      q: "What are the minimum deposit and withdrawal amounts?",
      a: "The minimum deposit amount is ₹300, and the minimum withdrawal amount is ₹1000. There is no maximum limit for withdrawals."
    },
    {
      q: "Can I play directly on the web browser?",
      a: "Yes! While the Android app provides the fastest notifications and experience, you can also click 'Play Online' to play directly in your web browser."
    }
  ];

  return (
    <div className="matka777-root">
      <style jsx global>{`
        .matka777-root {
          /* Royal Blue & Rich Gold Theme matching the logo */
          --m7-bg: #071330;
          --m7-fg: #ffffff;
          --m7-card: #0c1f4d;
          --m7-card-border: rgba(245, 197, 66, 0.2);
          --m7-brand-gold: #f5c542;
          --m7-gold-light: #ffe08a;
          --m7-gold-dark: #b8791a;
          --m7-brand-royal: #14357a;
          --m7-brand-deep: #0a1b44;
          --m7-muted: #a3b8db;
          --m7-footer: #040c20;
          --m7-footer-fg: #cbd5e1;

          --m7-grad-gold: linear-gradient(135deg, #ffe08a 0%, #f5c542 45%, #c8901b 100%);
          --m7-grad-royal: linear-gradient(135deg, #1b3d8f 0%, #0f2761 100%);
          --m7-grad-bg: radial-gradient(ellipse at top, #163b82 0%, #071330 75%);
          --m7-shadow-glow: 0 10px 40px -10px rgba(245, 197, 66, 0.55);
          --m7-shadow-card: 0 12px 35px -10px rgba(0, 0, 0, 0.6);

          font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Plus Jakarta Sans", sans-serif;
          background-color: var(--m7-bg);
          background-image: var(--m7-grad-bg);
          background-repeat: no-repeat;
          background-size: 100% 1000px;
          color: var(--m7-fg);
          min-height: 100vh;
          display: flex;
          flex-direction: column;
          line-height: 1.5;
          -webkit-font-smoothing: antialiased;
        }

        .m7-container {
          width: 100%;
          max-width: 1200px;
          margin-left: auto;
          margin-right: auto;
          padding-left: 1rem;
          padding-right: 1rem;
        }
        @media (min-width: 640px) {
          .m7-container {
            padding-left: 1.5rem;
            padding-right: 1.5rem;
          }
        }

        /* Header */
        .m7-header {
          position: sticky;
          top: 0;
          z-index: 50;
          backdrop-filter: blur(16px);
          -webkit-backdrop-filter: blur(16px);
          background-color: rgba(7, 19, 48, 0.9);
          border-bottom: 1px solid rgba(245, 197, 66, 0.18);
        }
        .m7-header-inner {
          display: flex;
          align-items: center;
          justify-content: space-between;
          height: 5rem;
        }
        .m7-logo-wrap {
          display: inline-flex;
          align-items: center;
          gap: 0.75rem;
          text-decoration: none;
          color: #fff;
          transition: transform 0.2s;
        }
        .m7-logo-wrap:hover {
          transform: scale(1.02);
        }
        .m7-header-logo-img {
          height: 48px;
          width: auto;
          border-radius: 8px;
          box-shadow: 0 2px 12px rgba(245, 197, 66, 0.25);
          border: 1px solid rgba(245, 197, 66, 0.3);
          object-fit: cover;
        }
        .m7-logo-text {
          font-size: 1.4rem;
          font-weight: 800;
          letter-spacing: -0.025em;
          display: inline-flex;
          align-items: center;
          gap: 0.35rem;
        }
        .m7-logo-badge {
          color: #2a1800;
          background: var(--m7-grad-gold);
          font-weight: 900;
          padding: 0.15rem 0.55rem;
          border-radius: 0.5rem;
          box-shadow: 0 2px 8px rgba(245, 197, 66, 0.35);
        }
        .m7-nav {
          display: flex;
          align-items: center;
          gap: 1.25rem;
        }
        @media (min-width: 640px) {
          .m7-nav {
            gap: 2rem;
          }
        }
        .m7-nav-link {
          display: none;
          font-size: 0.95rem;
          font-weight: 600;
          text-decoration: none;
          color: var(--m7-muted);
          transition: color 0.2s;
        }
        @media (min-width: 640px) {
          .m7-nav-link {
            display: inline-block;
          }
        }
        .m7-nav-link:hover {
          color: var(--m7-brand-gold);
        }
        .m7-nav-btn {
          display: inline-flex;
          align-items: center;
          gap: 0.4rem;
          background: var(--m7-grad-gold);
          color: #2b1800;
          font-weight: 800;
          font-size: 0.875rem;
          padding: 0.55rem 1.15rem;
          border-radius: 9999px;
          text-decoration: none;
          box-shadow: 0 2px 10px rgba(245, 197, 66, 0.3);
          transition: all 0.2s;
          border: none;
          cursor: pointer;
        }
        .m7-nav-btn:hover {
          transform: translateY(-1px);
          box-shadow: 0 4px 15px rgba(245, 197, 66, 0.5);
        }

        /* Hero */
        .m7-hero {
          padding-top: 3.5rem;
          padding-bottom: 3.5rem;
          text-align: center;
        }
        @media (min-width: 640px) {
          .m7-hero {
            padding-top: 5rem;
          }
        }

        /* Hero Logo Display */
        .m7-hero-logo-box {
          margin: 0 auto 2.25rem;
          max-width: 380px;
          border-radius: 1.25rem;
          overflow: hidden;
          box-shadow: 0 15px 40px -10px rgba(0, 0, 0, 0.7), 0 0 35px rgba(245, 197, 66, 0.25);
          border: 2px solid rgba(245, 197, 66, 0.35);
          background: #06112e;
        }
        .m7-hero-logo-img {
          width: 100%;
          height: auto;
          display: block;
        }

        .m7-hero-actions {
          max-width: 48rem;
          margin: 0 auto;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 1.15rem;
        }
        .m7-download-btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 0.85rem;
          border-radius: 9999px;
          font-weight: 900;
          color: #241400;
          text-decoration: none;
          transition: transform 0.2s, box-shadow 0.2s;
          width: 100%;
          max-width: 560px;
          padding: 1.2rem 2.25rem;
          font-size: 1.1rem;
          background: var(--m7-grad-gold);
          box-shadow: var(--m7-shadow-glow);
          border: none;
          cursor: pointer;
          letter-spacing: 0.5px;
        }
        @media (min-width: 640px) {
          .m7-download-btn {
            font-size: 1.3rem;
            padding: 1.35rem 3rem;
          }
        }
        .m7-download-btn:hover {
          transform: scale(1.02);
          box-shadow: 0 15px 50px -5px rgba(245, 197, 66, 0.75);
        }
        .m7-download-btn:active {
          transform: scale(0.98);
        }

        .m7-play-online-btn {
          display: inline-flex;
          align-items: center;
          gap: 0.5rem;
          font-size: 0.95rem;
          font-weight: 700;
          color: #ffe28a;
          background: rgba(20, 53, 122, 0.45);
          padding: 0.8rem 1.85rem;
          border-radius: 9999px;
          border: 1px solid rgba(245, 197, 66, 0.35);
          box-shadow: 0 4px 15px rgba(0, 0, 0, 0.25);
          cursor: pointer;
          transition: all 0.2s;
          text-decoration: none;
        }
        .m7-play-online-btn:hover {
          background: rgba(27, 61, 143, 0.7);
          border-color: var(--m7-brand-gold);
          transform: translateY(-1px);
        }

        .m7-download-icon-box {
          position: relative;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 26px;
          height: 26px;
        }
        .m7-bounce-arrow {
          animation: m7-bounce 1.4s ease-in-out infinite;
        }
        @keyframes m7-bounce {
          0%, 100% { transform: translateY(-25%); opacity: 0; }
          15% { opacity: 1; }
          50% { transform: translateY(0%); opacity: 1; }
          75% { transform: translateY(0%); opacity: 0; }
        }

        .m7-secure-badge {
          margin-top: 0.5rem;
          font-size: 0.9rem;
          font-weight: 600;
          color: var(--m7-muted);
          display: inline-flex;
          align-items: center;
          gap: 0.5rem;
        }
        .m7-secure-badge svg {
          color: #22c55e;
        }

        /* Mockup */
        .m7-mockup-wrap {
          margin-top: 3.5rem;
        }
        @media (min-width: 640px) {
          .m7-mockup-wrap {
            margin-top: 4.5rem;
          }
        }
        .m7-phone-mockup {
          position: relative;
          margin: 0 auto;
          width: 100%;
          max-width: 320px;
        }
        .m7-phone-shell {
          border-radius: 2.5rem;
          padding: 10px;
          background: linear-gradient(160deg, #1b3d8f, #071330 60%, #000);
          box-shadow: 0 40px 80px -20px rgba(0, 0, 0, 0.8), 0 0 30px rgba(245, 197, 66, 0.15);
          border: 1px solid rgba(245, 197, 66, 0.25);
        }
        .m7-phone-screen {
          border-radius: 2rem;
          overflow: hidden;
          background-color: #071330;
          position: relative;
          height: 640px;
        }
        .m7-phone-camera {
          position: absolute;
          top: 12px;
          left: 50%;
          transform: translateX(-50%);
          width: 12px;
          height: 12px;
          background-color: #050d24;
          border-radius: 50%;
          opacity: 0.9;
          z-index: 20;
          border: 1px solid rgba(245, 197, 66, 0.3);
        }

        /* App Inside Phone Screen */
        .m7-app-preview {
          width: 100%;
          height: 100%;
          background: #091a44;
          color: #fff;
          display: flex;
          flex-direction: column;
          font-family: inherit;
          user-select: none;
          padding-top: 28px;
          box-sizing: border-box;
          overflow: hidden;
          position: relative;
        }

        .m7-ap-statusbar {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 0 16px 6px;
          font-size: 11px;
          font-weight: 700;
          color: #a3b8db;
        }
        .m7-ap-status-icons {
          display: flex;
          gap: 5px;
          font-size: 10px;
        }

        .m7-ap-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 8px 14px;
          background: #061230;
          border-bottom: 1px solid rgba(245, 197, 66, 0.2);
        }
        .m7-ap-brand {
          display: flex;
          align-items: center;
          gap: 8px;
        }
        .m7-ap-menu-btn {
          font-size: 16px;
          color: #ffe08a;
          cursor: pointer;
        }
        .m7-ap-title {
          font-size: 15px;
          font-weight: 900;
          display: flex;
          align-items: center;
          gap: 4px;
          color: #fff;
        }
        .m7-ap-badge {
          background: var(--m7-grad-gold);
          color: #241400;
          font-size: 11px;
          padding: 1px 5px;
          border-radius: 4px;
          font-weight: 900;
        }
        .m7-ap-wallet {
          display: flex;
          align-items: center;
          gap: 5px;
          background: rgba(245, 197, 66, 0.15);
          border: 1px solid rgba(245, 197, 66, 0.35);
          padding: 3px 8px;
          border-radius: 999px;
        }
        .m7-ap-coin {
          font-size: 11px;
        }
        .m7-ap-bal {
          font-size: 12px;
          font-weight: 800;
          color: #ffe08a;
        }

        .m7-ap-marquee {
          background: #0d2666;
          padding: 4px 8px;
          font-size: 10px;
          font-weight: 600;
          color: #ffd774;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
          border-bottom: 1px solid rgba(245, 197, 66, 0.15);
        }

        .m7-ap-actions {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 6px;
          padding: 10px 12px;
        }
        .m7-ap-action-card {
          background: #0f2761;
          border: 1px solid rgba(245, 197, 66, 0.2);
          border-radius: 8px;
          padding: 6px 2px;
          text-align: center;
          font-size: 9.5px;
          font-weight: 700;
          color: #e2e8f0;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 3px;
        }
        .m7-ap-act-icon {
          font-size: 14px;
        }
        .m7-ap-act-gold {
          background: var(--m7-grad-gold);
          color: #241400;
          border: none;
        }
        .m7-ap-act-royal {
          background: #19439e;
          border-color: rgba(245, 197, 66, 0.4);
        }

        .m7-ap-market-list {
          flex: 1;
          overflow-y: auto;
          padding: 0 12px 10px;
          display: flex;
          flex-direction: column;
          gap: 8px;
        }
        .m7-ap-market-card {
          background: #0c2052;
          border: 1px solid rgba(245, 197, 66, 0.18);
          border-radius: 10px;
          padding: 8px 10px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
        }
        .m7-ap-market-info {
          display: flex;
          flex-direction: column;
          gap: 2px;
          text-align: left;
        }
        .m7-ap-market-name {
          font-size: 11px;
          font-weight: 800;
          color: #fff;
          letter-spacing: 0.3px;
        }
        .m7-ap-market-res {
          font-size: 11.5px;
          font-weight: 900;
          color: #f5c542;
          letter-spacing: 0.5px;
        }
        .m7-ap-market-time {
          font-size: 8.5px;
          color: #94a3b8;
        }
        .m7-ap-play-btn {
          background: var(--m7-grad-gold);
          color: #241400;
          border: none;
          font-weight: 800;
          font-size: 9.5px;
          padding: 5px 10px;
          border-radius: 999px;
          cursor: pointer;
          box-shadow: 0 2px 6px rgba(245, 197, 66, 0.3);
          flex-shrink: 0;
        }

        .m7-ap-bottomnav {
          display: flex;
          justify-content: space-around;
          align-items: center;
          background: #050e26;
          border-top: 1px solid rgba(245, 197, 66, 0.2);
          padding: 6px 0 8px;
        }
        .m7-ap-nav-item {
          display: flex;
          flex-direction: column;
          align-items: center;
          font-size: 8px;
          color: #64748b;
          gap: 2px;
        }
        .m7-ap-nav-item.active {
          color: #f5c542;
          font-weight: 700;
        }
        .m7-ap-nav-item span:first-child {
          font-size: 13px;
        }

        /* Welcome */
        .m7-welcome {
          padding-top: 4.5rem;
          padding-bottom: 4rem;
        }
        .m7-welcome-card {
          background-color: var(--m7-card);
          border-radius: 2rem;
          padding: 2.75rem 1.75rem;
          text-align: center;
          box-shadow: var(--m7-shadow-card);
          border: 1px solid var(--m7-card-border);
          position: relative;
          overflow: hidden;
        }
        .m7-welcome-card::before {
          content: "";
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          height: 3px;
          background: var(--m7-grad-gold);
        }
        @media (min-width: 768px) {
          .m7-welcome-card {
            padding: 4rem 3rem;
          }
        }
        .m7-welcome-card h1 {
          font-size: 2rem;
          font-weight: 900;
          color: #fff;
          letter-spacing: -0.025em;
          line-height: 1.15;
          margin-bottom: 1rem;
        }
        @media (min-width: 640px) {
          .m7-welcome-card h1 {
            font-size: 3rem;
          }
        }
        .m7-welcome-card p {
          font-size: 1rem;
          color: var(--m7-muted);
          max-width: 48rem;
          margin: 0 auto;
          line-height: 1.75;
        }
        @media (min-width: 640px) {
          .m7-welcome-card p {
            font-size: 1.125rem;
          }
        }

        /* Features */
        .m7-features-grid {
          display: grid;
          gap: 1.5rem;
          margin-top: 2rem;
        }
        @media (min-width: 640px) {
          .m7-features-grid {
            grid-template-columns: repeat(2, 1fr);
          }
        }
        @media (min-width: 768px) {
          .m7-features-grid {
            grid-template-columns: repeat(3, 1fr);
          }
        }
        .m7-feature-card {
          background-color: var(--m7-card);
          border-radius: 1.75rem;
          padding: 2.5rem 2rem;
          text-align: center;
          transition: transform 0.3s cubic-bezier(0.34, 1.56, 0.64, 1), box-shadow 0.3s ease, border-color 0.3s ease;
          box-shadow: var(--m7-shadow-card);
          border: 1px solid var(--m7-card-border);
        }
        .m7-feature-card:hover {
          transform: translateY(-8px);
          box-shadow: var(--m7-shadow-glow);
          border-color: rgba(245, 197, 66, 0.5);
        }
        .m7-feature-icon {
          display: flex;
          align-items: center;
          justify-content: center;
          margin: 0 auto 1.25rem;
          width: 4rem;
          height: 4rem;
          border-radius: 50%;
          background: rgba(245, 197, 66, 0.1);
          color: var(--m7-brand-gold);
          border: 1px solid rgba(245, 197, 66, 0.25);
        }
        .m7-feature-card h3 {
          font-size: 1.3rem;
          font-weight: 800;
          color: #fff;
          margin-bottom: 0.6rem;
        }
        .m7-feature-card p {
          font-size: 0.925rem;
          color: var(--m7-muted);
          line-height: 1.6;
        }

        /* Section Titles */
        .m7-section-title {
          font-size: 2rem;
          font-weight: 900;
          text-align: center;
          letter-spacing: -0.025em;
          margin-bottom: 2.25rem;
          color: #fff;
        }
        @media (min-width: 640px) {
          .m7-section-title {
            font-size: 2.75rem;
          }
        }
        .m7-title-underlined {
          position: relative;
          display: inline-block;
          color: var(--m7-brand-gold);
        }
        .m7-title-underlined::after {
          content: "";
          position: absolute;
          left: 0;
          right: 0;
          bottom: -4px;
          height: 4px;
          border-radius: 9999px;
          background: var(--m7-grad-gold);
        }

        /* Game Rates */
        .m7-rates-section {
          padding-top: 4.5rem;
          padding-bottom: 4.5rem;
        }
        .m7-rates-table {
          border-radius: 1.75rem;
          overflow: hidden;
          background-color: var(--m7-card);
          box-shadow: var(--m7-shadow-card);
          border: 1px solid var(--m7-card-border);
        }
        .m7-table-header {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          text-align: center;
          font-weight: 900;
          color: #241400;
          padding: 1.25rem 1rem;
          font-size: 1.05rem;
          background: var(--m7-grad-gold);
          letter-spacing: 0.5px;
        }
        .m7-table-row {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          text-align: center;
          padding: 1.35rem 1rem;
          font-weight: 600;
          font-size: 0.95rem;
          transition: background-color 0.2s ease;
          border-bottom: 1px solid rgba(245, 197, 66, 0.08);
          color: #e2e8f0;
        }
        .m7-table-row:last-child {
          border-bottom: none;
        }
        .m7-table-row.alt-bg {
          background-color: rgba(20, 53, 122, 0.2);
        }
        .m7-table-row:hover {
          background-color: rgba(245, 197, 66, 0.08);
        }
        .m7-winning-val {
          font-weight: 900;
          color: var(--m7-brand-gold);
          text-shadow: 0 0 12px rgba(245, 197, 66, 0.35);
        }

        /* FAQ */
        .m7-faq-section {
          padding-top: 4rem;
          padding-bottom: 4rem;
        }
        .m7-faq-box {
          border-radius: 1.75rem;
          background-color: var(--m7-card);
          padding: 2rem;
          box-shadow: var(--m7-shadow-card);
          border: 1px solid var(--m7-card-border);
          display: flex;
          flex-direction: column;
          gap: 1.15rem;
        }
        @media (min-width: 640px) {
          .m7-faq-box {
            padding: 2.75rem;
          }
        }
        .m7-faq-item {
          border: 1px solid rgba(245, 197, 66, 0.15);
          border-radius: 1rem;
          background-color: rgba(7, 19, 48, 0.65);
          overflow: hidden;
          transition: border-color 0.2s ease;
        }
        .m7-faq-item.active {
          border-color: var(--m7-brand-gold);
        }
        .m7-faq-trigger {
          width: 100%;
          background: none;
          border: none;
          display: flex;
          align-items: center;
          justify-content: space-between;
          text-align: left;
          padding: 1.25rem 1.5rem;
          font-size: 1.05rem;
          font-weight: 700;
          color: #ffffff;
          cursor: pointer;
          gap: 1rem;
        }
        .m7-faq-chevron {
          transition: transform 0.3s ease;
          color: var(--m7-brand-gold);
          flex-shrink: 0;
        }
        .m7-faq-item.active .m7-faq-chevron {
          transform: rotate(180deg);
        }
        .m7-faq-content {
          padding: 0 1.5rem 1.25rem;
          font-size: 0.95rem;
          color: var(--m7-muted);
          line-height: 1.7;
        }

        /* Footer */
        .m7-footer {
          background-color: var(--m7-footer);
          color: var(--m7-footer-fg);
          margin-top: 5rem;
          border-top: 1px solid rgba(245, 197, 66, 0.15);
        }
        .m7-footer-top {
          padding-top: 3.5rem;
          padding-bottom: 3.5rem;
          display: grid;
          gap: 2.5rem;
        }
        @media (min-width: 768px) {
          .m7-footer-top {
            grid-template-columns: repeat(3, 1fr);
            gap: 2rem;
          }
        }
        .m7-footer-logo-img {
          height: 48px;
          width: auto;
          border-radius: 8px;
          margin-bottom: 1rem;
          border: 1px solid rgba(245, 197, 66, 0.3);
        }
        .m7-footer-brand h3 {
          font-size: 1.75rem;
          font-weight: 800;
          margin-bottom: 0.75rem;
          color: #fff;
        }
        .m7-footer-brand p {
          font-size: 0.925rem;
          opacity: 0.85;
          line-height: 1.6;
          max-width: 22rem;
          color: var(--m7-muted);
        }
        .m7-footer-col h4 {
          font-size: 1.05rem;
          font-weight: 700;
          margin-bottom: 1.25rem;
          color: #fff;
        }
        .m7-footer-links {
          list-style: none;
          padding: 0;
          margin: 0;
          display: flex;
          flex-direction: column;
          gap: 0.75rem;
        }
        .m7-footer-links a {
          font-size: 0.925rem;
          color: var(--m7-muted);
          text-decoration: none;
          transition: color 0.2s;
        }
        .m7-footer-links a:hover {
          color: var(--m7-brand-gold);
        }
        .m7-whatsapp-btn {
          display: inline-flex;
          align-items: center;
          gap: 0.5rem;
          background: #25d366;
          color: #ffffff;
          font-weight: 700;
          font-size: 0.95rem;
          padding: 0.7rem 1.35rem;
          border-radius: 9999px;
          text-decoration: none;
          box-shadow: 0 4px 15px rgba(37, 211, 102, 0.4);
          transition: transform 0.2s;
        }
        .m7-whatsapp-btn:hover {
          transform: translateY(-2px);
        }
        .m7-footer-bottom {
          border-top: 1px solid rgba(255, 255, 255, 0.08);
          padding: 1.5rem 0;
          text-align: center;
          font-size: 0.85rem;
          color: var(--m7-muted);
        }
      `}</style>

      {/* Header */}
      <header className="m7-header">
        <div className="m7-container m7-header-inner">
          <a href="#" className="m7-logo-wrap">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img 
              src="/landing-logo.jpg" 
              alt="SARA777 Logo" 
              className="m7-header-logo-img" 
            />
            <span className="m7-logo-text">
              <span>Milan</span>
              <span className="m7-logo-badge">777</span>
            </span>
          </a>
          <nav className="m7-nav">
            <a href="#" className="m7-nav-link">Home</a>
            <a href="#game-rates" className="m7-nav-link">Game Rates</a>
            <a href="#faq" className="m7-nav-link">FAQ</a>
            {onPlayOnline && (
              <button onClick={onPlayOnline} className="m7-nav-btn">
                <Play size={14} fill="currentColor" />
                <span>Play Online</span>
              </button>
            )}
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main>
        {/* Hero Section */}
        <section className="m7-container m7-hero">
          {/* Main Logo Card */}
          <div className="m7-hero-logo-box">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img 
              src="/landing-logo.jpg" 
              alt="SARA777" 
              className="m7-hero-logo-img" 
            />
          </div>

          <div className="m7-hero-actions">
            <a 
              href="/sara777.apk" 
              download="sara777.apk" 
              className="m7-download-btn"
            >
              <span className="m7-download-icon-box">
                <Download size={26} className="m7-bounce-arrow" />
              </span>
              <span>DOWNLOAD APP NOW</span>
            </a>

            {onPlayOnline && (
              <button onClick={onPlayOnline} className="m7-play-online-btn">
                <Play size={16} fill="currentColor" />
                <span>Play On Web Directly (No Download Needed)</span>
              </button>
            )}

            <div>
              <p className="m7-secure-badge">
                <ShieldCheck size={19} />
                <span>100% Safe & Secure Direct Download</span>
              </p>
            </div>
          </div>

          {/* Phone Mockup Container */}
          <div className="m7-mockup-wrap">
            <div className="m7-phone-mockup">
              <div className="m7-phone-shell">
                <div className="m7-phone-screen">
                  <div className="m7-phone-camera"></div>
                  
                  {/* Native App UI Preview for Matka 777 */}
                  <div className="m7-app-preview">
                    {/* Status Bar */}
                    <div className="m7-ap-statusbar">
                      <span>9:41</span>
                      <div className="m7-ap-status-icons">
                        <span>5G</span>
                        <span>📶</span>
                        <span>🔋</span>
                      </div>
                    </div>

                    {/* App Header */}
                    <div className="m7-ap-header">
                      <div className="m7-ap-brand">
                        <span className="m7-ap-menu-btn">☰</span>
                        <div className="m7-ap-title">
                          <span>Milan</span>
                          <span className="m7-ap-badge">777</span>
                        </div>
                      </div>
                      <div className="m7-ap-wallet">
                        <span className="m7-ap-coin">🪙</span>
                        <span className="m7-ap-bal">₹ 2,500</span>
                      </div>
                    </div>

                    {/* Marquee Notice */}
                    <div className="m7-ap-marquee">
                      <span>✨ WELCOME TO SARA777 • 24x7 Instant Deposit &amp; Fast Withdrawal • Live Results</span>
                    </div>

                    {/* Quick Action Buttons */}
                    <div className="m7-ap-actions">
                      <div className="m7-ap-action-card">
                        <span className="m7-ap-act-icon">⭐</span>
                        <span>Starline</span>
                      </div>
                      <div className="m7-ap-action-card">
                        <span className="m7-ap-act-icon">🎲</span>
                        <span>Desawar</span>
                      </div>
                      <div className="m7-ap-action-card m7-ap-act-gold">
                        <span className="m7-ap-act-icon">➕</span>
                        <span>ADD FUND</span>
                      </div>
                      <div className="m7-ap-action-card m7-ap-act-royal">
                        <span className="m7-ap-act-icon">💸</span>
                        <span>WITHDRAW</span>
                      </div>
                    </div>

                    {/* Markets List */}
                    <div className="m7-ap-market-list">
                      {/* Market 1 */}
                      <div className="m7-ap-market-card">
                        <div className="m7-ap-market-info">
                          <div className="m7-ap-market-name">KALYAN</div>
                          <div className="m7-ap-market-res">123-68-459</div>
                          <div className="m7-ap-market-time">Open: 04:15 PM • Close: 06:15 PM</div>
                        </div>
                        <button 
                          onClick={onPlayOnline} 
                          className="m7-ap-play-btn"
                          type="button"
                        >
                          Play Game
                        </button>
                      </div>

                      {/* Market 2 */}
                      <div className="m7-ap-market-card">
                        <div className="m7-ap-market-info">
                          <div className="m7-ap-market-name">MILAN DAY</div>
                          <div className="m7-ap-market-res">246-20-145</div>
                          <div className="m7-ap-market-time">Open: 03:00 PM • Close: 05:00 PM</div>
                        </div>
                        <button 
                          onClick={onPlayOnline} 
                          className="m7-ap-play-btn"
                          type="button"
                        >
                          Play Game
                        </button>
                      </div>

                      {/* Market 3 */}
                      <div className="m7-ap-market-card">
                        <div className="m7-ap-market-info">
                          <div className="m7-ap-market-name">RAJDHANI DAY</div>
                          <div className="m7-ap-market-res">380-1</div>
                          <div className="m7-ap-market-time">Open: 03:15 PM • Close: 05:15 PM</div>
                        </div>
                        <button 
                          onClick={onPlayOnline} 
                          className="m7-ap-play-btn"
                          type="button"
                        >
                          Play Game
                        </button>
                      </div>

                      {/* Market 4 */}
                      <div className="m7-ap-market-card">
                        <div className="m7-ap-market-info">
                          <div className="m7-ap-market-name">KALYAN NIGHT</div>
                          <div className="m7-ap-market-res">***-**-***</div>
                          <div className="m7-ap-market-time">Open: 09:20 PM • Close: 11:20 PM</div>
                        </div>
                        <button 
                          onClick={onPlayOnline} 
                          className="m7-ap-play-btn"
                          type="button"
                        >
                          Play Game
                        </button>
                      </div>
                    </div>

                    {/* Bottom Nav */}
                    <div className="m7-ap-bottomnav">
                      <div className="m7-ap-nav-item active">
                        <span>🏠</span>
                        <span>Home</span>
                      </div>
                      <div className="m7-ap-nav-item">
                        <span>📋</span>
                        <span>My Bids</span>
                      </div>
                      <div className="m7-ap-nav-item">
                        <span>📖</span>
                        <span>Passbook</span>
                      </div>
                      <div className="m7-ap-nav-item">
                        <span>💰</span>
                        <span>Funds</span>
                      </div>
                      <div className="m7-ap-nav-item">
                        <span>💬</span>
                        <span>Support</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Welcome Section */}
        <section className="m7-container m7-welcome">
          <div className="m7-welcome-card">
            <h1>Welcome to SARA777</h1>
            <p>
              Experience the next generation of online Matka gaming. At SARA777, we blend tradition with cutting-edge technology to provide you with the fastest, most secure, and most transparent gaming environment in the industry.
            </p>
          </div>

          {/* Features Grid */}
          <div className="m7-features-grid">
            <div className="m7-feature-card">
              <div className="m7-feature-icon">
                <Zap size={36} />
              </div>
              <h3>Instant Payouts</h3>
              <p>Get your winnings credited to your account within minutes. No delays, no excuses.</p>
            </div>

            <div className="m7-feature-card">
              <div className="m7-feature-icon">
                <Lock size={36} />
              </div>
              <h3>Secure Platform</h3>
              <p>State-of-the-art encryption ensures your data and transactions are always protected.</p>
            </div>

            <div className="m7-feature-card">
              <div className="m7-feature-icon">
                <Headphones size={36} />
              </div>
              <h3>24/7 Support</h3>
              <p>Our dedicated team is always ready to help you with any questions or concerns.</p>
            </div>
          </div>
        </section>

        {/* Game Rates Section */}
        <section id="game-rates" className="m7-container m7-rates-section">
          <h2 className="m7-section-title">
            Game <span className="m7-title-underlined">Rates</span>
          </h2>

          <div className="m7-rates-table">
            <div className="m7-table-header">
              <div>Name</div>
              <div>Bet</div>
              <div>Winning</div>
            </div>
            {gameRates.map((rate, idx) => (
              <div 
                key={rate.name} 
                className={`m7-table-row ${idx % 2 === 0 ? "alt-bg" : ""}`}
              >
                <div>{rate.name}</div>
                <div>{rate.bet}</div>
                <div className="m7-winning-val">{rate.winning}</div>
              </div>
            ))}
          </div>
        </section>

        {/* FAQ Section */}
        <section id="faq" className="m7-container m7-faq-section">
          <h2 className="m7-section-title">
            Frequently Asked <span className="m7-title-underlined">Questions</span>
          </h2>

          <div className="m7-faq-box">
            {faqs.map((faq, idx) => {
              const isOpen = activeFaq === idx;
              return (
                <div key={idx} className={`m7-faq-item ${isOpen ? "active" : ""}`}>
                  <button 
                    onClick={() => toggleFaq(idx)} 
                    className="m7-faq-trigger"
                    type="button"
                  >
                    <span>{faq.q}</span>
                    <ChevronDown size={20} className="m7-faq-chevron" />
                  </button>
                  {isOpen && (
                    <div className="m7-faq-content">
                      {faq.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="m7-footer">
        <div className="m7-container m7-footer-top">
          <div className="m7-footer-brand">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img 
              src="/landing-logo.jpg" 
              alt="Logo" 
              className="m7-footer-logo-img" 
            />
            <h3 style={{ display: "inline-flex", alignItems: "center", gap: "0.4rem" }}>
              <span>Milan</span>
              <span className="m7-logo-badge" style={{ fontSize: "1.2rem" }}>777</span>
            </h3>
            <p>Your premier destination for exciting online gaming adventures!</p>
          </div>

          <div className="m7-footer-col">
            <h4>Quick Links</h4>
            <ul className="m7-footer-links">
              <li><a href="#">Home</a></li>
              <li><a href="#game-rates">Game Rates</a></li>
              <li><a href="#faq">FAQ</a></li>
              {onPlayOnline && (
                <li>
                  <a href="#play" onClick={(e) => { e.preventDefault(); onPlayOnline(); }}>
                    Play On Web
                  </a>
                </li>
              )}
            </ul>
          </div>

          <div className="m7-footer-col">
            <h4>Contact Us</h4>
            <div style={{ marginTop: "0.5rem" }}>
              <a 
                href="https://wa.me/918442017014" 
                target="_blank" 
                rel="noopener noreferrer" 
                className="m7-whatsapp-btn"
              >
                <MessageCircle size={18} fill="#fff" />
                <span>WhatsApp: +91 8442017014</span>
              </a>
            </div>
          </div>
        </div>

        <div className="m7-footer-bottom">
          Copyright © 2026 SARA777. All Rights Reserved.
        </div>
      </footer>
    </div>
  );
}
