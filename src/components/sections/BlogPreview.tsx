'use client';

import { Link } from '@/i18n/navigation';
import { useLocale, useTranslations } from 'next-intl';
import { allPosts } from 'contentlayer/generated';

export default function BlogPreview({ className = "" }: { className?: string }) {
    const locale = useLocale();
    const t = useTranslations('Sections');
    const common = useTranslations('Common');
    const previewPosts = allPosts
        .filter((post) => post.locale === locale)
        .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
        .slice(0, 3);

    return (
        <section className={`section blog ${className}`.trim()} id="blog">
            <video
                className="blog__video"
                autoPlay
                muted
                loop
                playsInline
                preload="metadata"
                poster="/images/avatar.png"
                aria-hidden="true"
            >
                <source src="/world_video.mp4" type="video/mp4" />
            </video>
            <div className="container">
                <div className="s-head reveal">
                    <span className="s-label mono">{t("blogLabel")}</span>
                    <h2 className="s-title">{t.rich("latestThoughts", { em: (chunks) => <em>{chunks}</em> })}</h2>
                </div>
                <div className="blog-grid">
                    {previewPosts.map((post, idx) => (
                        <Link
                            key={post.slug}
                            href={post.url}
                            className="blog-card reveal"
                            style={{ '--d': `${idx * 0.1}s` } as React.CSSProperties}
                        >
                            <div className="blog-card__head">
                                <span className="blog-card__date mono">{post.formattedDate}</span>
                                <div className="blog-card__tags">
                                    {post.tags.map((tag) => (
                                        <span key={tag} className="pill sm">{tag}</span>
                                    ))}
                                </div>
                            </div>
                            <h3 className="blog-card__title">{post.title}</h3>
                            <p className="blog-card__excerpt">{post.description}</p>
                            <span className="blog-card__link mono">{common("readMore")}</span>
                        </Link>
                    ))}
                </div>
                <div className="blog-preview__foot reveal">
                    <Link href="/blog" className="btn ghost">
                        {common("viewAllArticles")} <span className="btn-arr">→</span>
                    </Link>
                </div>
            </div>
        </section>
    );
}
