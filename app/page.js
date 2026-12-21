import Image from 'next/image';
import Link from 'next/link';
import site from '../site.json';

export const dynamic = 'force-dynamic';
export const metadata = site.siteUrl ? { alternates: { canonical: '/' } } : {};
export default function Home() {
  return <>
    <section className="register-screen">
      <h1 className="sr-only">FWG Register</h1>
      <a className="register-image" href={site.registerUrl} rel="sponsored" aria-label="Open FWG registration page">
        <Image src="/registration-reference.png" alt="FWG registration page — click to open registration" width={401} height={720} priority unoptimized/>
      </a>
    </section>
    <div className="home-blog-bar"><Link href="/blog">Blog →</Link></div>
  </>;
}

