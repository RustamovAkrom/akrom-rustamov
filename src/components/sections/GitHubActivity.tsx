'use client';

import { useEffect, useState } from 'react';
import { githubUsername } from '@/lib/data';
import { useLocale, useTranslations } from 'next-intl';

interface GitHubUser {
  public_repos: number;
  followers: number;
  following: number;
}

interface GitHubEvent {
  id: string;
  type: string;
  repo: { name: string };
  created_at: string;
}

function isCount(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= 0;
}

function isGitHubEvent(value: unknown): value is GitHubEvent {
  if (!value || typeof value !== 'object') return false;
  const event = value as Record<string, unknown>;
  if (typeof event.id !== 'string' || typeof event.type !== 'string' || typeof event.created_at !== 'string') return false;
  if (!event.repo || typeof event.repo !== 'object') return false;
  const repo = (event.repo as Record<string, unknown>).name;
  return typeof repo === 'string' && /^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(repo);
}

const eventTranslationKeys: Record<string, string> = {
  PushEvent: 'push',
  CreateEvent: 'create',
  PullRequestEvent: 'pullRequest',
  IssuesEvent: 'issue',
  WatchEvent: 'star',
  ForkEvent: 'fork',
  ReleaseEvent: 'release',
};

export default function GitHubActivity({ className = "" }: { className?: string }) {
  const t = useTranslations('GitHub');
  const locale = useLocale();
  const dateLocale = locale === 'ru' ? 'ru-RU' : locale === 'uz' ? 'uz-UZ' : 'en-US';
  const [stats, setStats] = useState<GitHubUser | null>(null);
  const [events, setEvents] = useState<GitHubEvent[]>([]);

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

    async function loadEvents() {
      try {
        const response = await fetch(`https://api.github.com/users/${githubUsername}/events/public?per_page=5`, {
          signal: controller.signal,
          headers: { Accept: 'application/vnd.github+json' },
        });
        if (!response.ok) return;

        const payload: unknown = await response.json();
        if (!Array.isArray(payload)) return;
        setEvents(payload.filter(isGitHubEvent).slice(0, 5));
      } catch {
        // Do not block the portfolio if the public activity endpoint is unavailable.
      }
    }

    void Promise.all([loadProfile(), loadEvents()]);
    return () => controller.abort();
  }, []);

  const items = [
    { label: t('repositories'), value: stats?.public_repos },
    { label: t('followers'), value: stats?.followers },
    { label: t('following'), value: stats?.following },
  ];

  return (
    <section className={`section github ${className}`.trim()} id="github" aria-label="GitHub profile activity">
      <div className="container">
        <div className="github-bar reveal">
          {items.map((item) => (
            <div key={item.label} className="github-stat">
              <span className="github-stat__n mono" aria-live="polite">{item.value ?? "—"}</span>
              <span className="github-stat__l">{item.label}</span>
            </div>
          ))}
          <a href={`https://github.com/${githubUsername}`} target="_blank" rel="noopener noreferrer" className="github-link mono">
            @RustamovAkrom ↗
          </a>
        </div>

        <div className="github-activity reveal">
          <div className="github-activity__heading">
            <h2>{t('activityTitle')}</h2>
            <span className="mono">{t('publicOnly')}</span>
          </div>
          {events.length > 0 ? (
            <ul className="github-activity__list">
              {events.map((event) => {
                const date = new Date(event.created_at);
                const dateLabel = Number.isNaN(date.getTime())
                  ? '—'
                  : new Intl.DateTimeFormat(dateLocale, { dateStyle: 'medium' }).format(date);
                const eventKey = eventTranslationKeys[event.type] ?? 'other';
                return (
                  <li key={event.id} className="github-activity__item">
                    <span className="github-activity__dot" aria-hidden="true" />
                    <div className="github-activity__detail">
                      <span>{t(`events.${eventKey}`)}</span>
                      <a href={`https://github.com/${event.repo.name}`} target="_blank" rel="noopener noreferrer">
                        {event.repo.name}
                      </a>
                    </div>
                    <time className="github-activity__date mono" dateTime={event.created_at}>{dateLabel}</time>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="github-activity__empty">{t('noActivity')}</p>
          )}
        </div>
      </div>
    </section>
  );
}
