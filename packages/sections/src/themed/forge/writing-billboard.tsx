'use client';
import { useState, type ReactNode } from 'react';
import { Tag } from '@portfolioforge/themes/classic';
import type { WritingContent } from '../../writing/schema';
import { Scene, SceneTitle } from './tier2-scene';

type Post = { post: WritingContent['items'][number]; index: number; date: string; cover: ReactNode };

export function Billboard({ id, title, posts, newTab }: { id: string; title: string; posts: Post[]; newTab: string }) {
  // The lit post: the last one hovered or focused. Its place in `posts`, not its index in the content.
  const [on, setOn] = useState(0);
  return (
    <Scene layout="writing">
      <SceneTitle id={id} title={title} />
      <div className="fg-billboard">
        <div className="fg-backdrop" aria-hidden>
          {posts.map(({ cover, index }, at) =>
            cover ? (
              <div key={index} data-on={on === at ? '' : undefined}>
                {cover}
              </div>
            ) : null
          )}
        </div>
        <ul>
          {posts.map(({ post, index, date }, at) => {
            const external = post.link.startsWith('https://');
            return (
              <li
                key={index}
                data-pf-item={index}
                data-on={on === at ? '' : undefined}
                onPointerEnter={() => setOn(at)}
                onFocus={() => setOn(at)}
              >
                <h3 className="fg-bill-title">
                  <a href={post.link} {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
                    {post.title}
                    {external ? <span className="sr-only">{newTab}</span> : null}
                  </a>
                </h3>
                <p className="forge-label">
                  <time dateTime={post.date}>{date}</time>
                </p>
                {post.summary ? <p className="fg-body">{post.summary}</p> : null}
                {post.tags.length ? (
                  <ul className="fg-tags">
                    {post.tags.map((tag) => (
                      <li key={tag}>
                        <Tag>{tag}</Tag>
                      </li>
                    ))}
                  </ul>
                ) : null}
              </li>
            );
          })}
        </ul>
      </div>
    </Scene>
  );
}
