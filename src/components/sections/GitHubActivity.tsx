'use client';

import { useEffect, useState } from 'react';
import { githubUsername } from '@/lib/data';
import { useTranslations } from 'next-intl';

interface GitHubUser {
  public_repos: number;
  followers: number;
  following: number;
}

function isCount(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= 0;
}

export default function GitHubActivity({ className = "" }: { className?: string }) {
  const t = useTranslations('GitHub');
  const [stats, setStats] = useState<GitHubUser | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    async function loadProfile() {
      try {
        const response = await fetch(`https://api.github.com/users/${githubUsername}`, {
          signal: controller.signal,
          headers: { Accept: 'application/vnd.github+json' },
        });
        if (!response.ok) return;

        const payload: unknown = await response.json();
        if (!payload || typeof payload !== 'object') return;

        const data = payload as Record<string, unknown>;
        if (!isCount(data.public_repos) || !isCount(data.followers) || !isCount(data.following)) return;

        setStats({
          public_repos: data.public_repos,
          followers: data.followers,
          following: data.following,
        });
      } catch {
        // GitHub is an optional enhancement; the page remains usable offline.
      }
    }

    void loadProfile();
    return () => controller.abort();
  }, []);

  const items = [
    { label: t('repositories'), value: stats?.public_repos },
    { label: t('followers'), value: stats?.followers },
    { label: t('following'), value: stats?.following },
  ];

  return (
    <section className={`section github ${className}`.trim()} id="github" aria-label="GitHub profile statistics">
      <div className="container">
        <div className="github-bar reveal">
          {items.map((item) => (
            <div key={item.label} className="github-stat">
              <span className="github-stat__n mono" aria-live="polite">
                {item.value ?? "—"}
              </span>
              <span className="github-stat__l">{item.label}</span>
            </div>
          ))}
          <a
            href={`https://github.com/${githubUsername}`}
            target="_blank"
            rel="noopener noreferrer"
            className="github-link mono"
          >
            @RustamovAkrom ↗
          </a>
        </div>
      </div>
    </section>
  );
}
