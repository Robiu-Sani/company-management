'use client';

import { useState } from 'react';
import { Check, Copy, Share2 } from 'lucide-react';
import { FaFacebookF, FaInstagram, FaLinkedinIn, FaWhatsapp, FaXTwitter } from 'react-icons/fa6';

export function ShareArticle({ title }: { title: string }) {
  const [copied, setCopied] = useState(false);
  const [message, setMessage] = useState('');
  const encodedUrl = typeof window === 'undefined' ? '' : encodeURIComponent(window.location.href);
  const encodedTitle = encodeURIComponent(title);

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true); setMessage('Link copied'); window.setTimeout(() => setCopied(false), 2200);
    } catch { setMessage('Copy is unavailable in this browser.'); }
  }

  async function shareElsewhere() {
    if (navigator.share) {
      try { await navigator.share({ title, url: window.location.href }); } catch { /* Share dialog dismissed. */ }
    } else await copyLink();
  }

  const links = [
    { label: 'Facebook', icon: FaFacebookF, href: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`, style: 'hover:bg-[#1877f2] hover:text-white' },
    { label: 'Instagram', icon: FaInstagram, href: '', style: 'hover:bg-gradient-to-br hover:from-[#833ab4] hover:via-[#fd1d1d] hover:to-[#fcb045] hover:text-white', action: shareElsewhere },
    { label: 'X', icon: FaXTwitter, href: `https://twitter.com/intent/tweet?url=${encodedUrl}&text=${encodedTitle}`, style: 'hover:bg-black hover:text-white' },
    { label: 'LinkedIn', icon: FaLinkedinIn, href: `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`, style: 'hover:bg-[#0a66c2] hover:text-white' },
    { label: 'WhatsApp', icon: FaWhatsapp, href: `https://wa.me/?text=${encodedTitle}%20${encodedUrl}`, style: 'hover:bg-[#25d366] hover:text-white' },
  ];

  return <div className="rounded-2xl border bg-card p-5"><div className="flex items-center justify-between gap-3"><div><h2 className="font-semibold">Share this article</h2><p className="text-muted-foreground mt-1 text-xs">Pass a useful idea along.</p></div><Share2 className="text-primary size-5"/></div><div className="mt-4 flex flex-wrap gap-2">{links.map(({label,icon:Icon,href,style,action})=> action ? <button key={label} type="button" onClick={action} aria-label={`Share via ${label}`} title="Share with Instagram or copy the link" className={`grid size-10 place-items-center rounded-xl border text-sm transition ${style}`}><Icon/></button> : <a key={label} href={href} target="_blank" rel="noreferrer" aria-label={`Share via ${label}`} title={`Share via ${label}`} className={`grid size-10 place-items-center rounded-xl border text-sm transition ${style}`}><Icon/></a>)}<button type="button" onClick={copyLink} aria-label="Copy article link" title="Copy article link" className="grid size-10 place-items-center rounded-xl border transition hover:bg-muted">{copied?<Check className="size-4 text-emerald-600"/>:<Copy className="size-4"/>}</button></div><div aria-live="polite" className="text-muted-foreground mt-2 min-h-4 text-xs">{message || (copied ? 'Link copied' : '')}</div></div>;
}
