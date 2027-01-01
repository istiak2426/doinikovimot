'use client'

import { useState, useEffect, useMemo } from 'react'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'
import { CURATED_FASHION_ARTICLES } from '@/lib/fashionArticles'

// Simple blogging homepage: latest first, then one section per category.
// Cards show only title + excerpt + date. No poll, memes or banners.

const SECTION_ORDER = ['Politics', 'Economy', 'Entertainment', 'Satire', 'Opinion']

const CATEGORY_LABELS = {
  Politics: { bn: 'রাজনীতি', en: 'Politics' },
  Economy: { bn: 'অর্থনীতি', en: 'Economy' },
  Entertainment: { bn: 'বিনোদন', en: 'Entertainment' },
  Satire: { bn: 'রসবোধ', en: 'Satire' },
  Opinion: { bn: 'অভিমত', en: 'Opinion' },
}

function formatDate(date, isBn) {
  if (!date) return ''
  const d = new Date(date)
  if (isNaN(d.getTime())) return ''
  return d.toLocaleDateString(isBn ? 'bn-BD' : 'en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

function ArticleCard({ article, lang, isBn, large = false }) {
  const title = isBn && article.title_bn ? article.title_bn : article.title
  const excerpt = isBn && article.excerpt_bn ? article.excerpt_bn : article.excerpt || ''
  const date = formatDate(article.published_at || article.created_at, isBn)

  return (
    <article className="border-b border-stone-200 py-6">
      <Link href={`/${lang}/article/${article.id}`} className="group block">
        <h3
          className={`font-bangla font-bold text-stone-900 group-hover:text-teal-900 leading-snug ${
            large ? 'text-3xl md:text-4xl' : 'text-2xl'
          }`}
        >
          {title}
        </h3>
        {excerpt && (
          <p className="font-bangla mt-2 text-lg leading-relaxed text-stone-600 line-clamp-3">
            {excerpt}
          </p>
        )}
        {date && <p className="font-bangla mt-2 text-sm text-stone-400">{date}</p>}
      </Link>
    </article>
  )
}

function Section({ title, articles, lang, isBn }) {
  if (!articles.length) return null
  return (
    <section className="mt-12">
      <h2 className="font-bangla text-2xl font-bold text-teal-900 border-b-2 border-teal-900 pb-2">
        {title}
      </h2>
      <div>
        {articles.map((a) => (
          <ArticleCard key={a.id} article={a} lang={lang} isBn={isBn} />
        ))}
      </div>
    </section>
  )
}

export default function Home({ params: { lang } }) {
  const isBn = lang === 'bn'
  const [articles, setArticles] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchArticles() {
      try {
        const { data, error } = await supabase
          .from('articles')
          .select('*')
          .eq('status', 'published')
          .order('published_at', { ascending: false })
          .limit(60)
        // Real published articles only; curated seed is just an empty-DB fallback.
        setArticles(!error && data?.length ? data : CURATED_FASHION_ARTICLES)
      } catch {
        setArticles(CURATED_FASHION_ARTICLES)
      } finally {
        setLoading(false)
      }
    }
    fetchArticles()
  }, [])

  const { latest, sections } = useMemo(() => {
    const latest = articles.slice(0, 1)
    const rest = articles // sections include every article, incl. the lead
    const byCategory = {}
    rest.forEach((a) => {
      const cat = a.category || 'Opinion'
      if (!byCategory[cat]) byCategory[cat] = []
      byCategory[cat].push(a)
    })
    const ordered = [
      ...SECTION_ORDER.filter((c) => byCategory[c]),
      ...Object.keys(byCategory).filter((c) => !SECTION_ORDER.includes(c)),
    ]
    return {
      latest,
      sections: ordered.map((cat) => ({
        cat,
        title: isBn
          ? CATEGORY_LABELS[cat]?.bn || cat
          : CATEGORY_LABELS[cat]?.en || cat,
        articles: byCategory[cat].slice(0, 5),
      })),
    }
  }, [articles, isBn])

  return (
    <div className="bg-[#FAF8F5] min-h-screen text-stone-900">
      <div className="mx-auto w-full max-w-3xl px-4 py-10">
        <h1 className="font-bangla text-3xl font-bold">
          {isBn ? 'সর্বশেষ লেখা' : 'Latest articles'}
        </h1>

        {loading ? (
          <p className="font-bangla mt-8 text-lg text-stone-500">
            {isBn ? 'লোড হচ্ছে…' : 'Loading…'}
          </p>
        ) : (
          <>
            <div>
              {latest.map((a, i) => (
                <ArticleCard key={a.id} article={a} lang={lang} isBn={isBn} large={i === 0} />
              ))}
            </div>
            {sections.map((s) => (
              <Section key={s.cat} title={s.title} articles={s.articles} lang={lang} isBn={isBn} />
            ))}
          </>
        )}
      </div>
    </div>
  )
}
