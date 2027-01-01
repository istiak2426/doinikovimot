'use client'

import { useState, useEffect } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'
import { Calendar, Sparkles, ArrowUpRight, Cpu, ArrowLeft } from 'lucide-react'
import { format } from 'date-fns'
import { bn } from 'date-fns/locale'
import { supabase } from '@/lib/supabase'
import LoadingSpinner from '@/components/LoadingSpinner'

const FALLBACK_CATEGORY_MAP = {
  politics: { bn: 'রাজনীতি', en: 'Politics' },
  economy: { bn: 'অর্থনীতি', en: 'Economy' },
  sports: { bn: 'খেলা', en: 'Sports' },
  entertainment: { bn: 'বিনোদন', en: 'Entertainment' },
  satire: { bn: 'রসবোধ', en: 'Satire' },
  opinion: { bn: 'অভিমত', en: 'Opinion' },
}

export default function CategoryPage() {
  const params = useParams()
  const slug = Array.isArray(params.slug) ? params.slug[0] : params.slug
  const lang = Array.isArray(params.lang) ? params.lang[0] : params.lang
  const isBn = lang === 'bn'

  const [articles, setArticles] = useState([])
  const [categoryName, setCategoryName] = useState(FALLBACK_CATEGORY_MAP[(slug||'').toLowerCase()]?.[lang==='bn'?'bn':'en'] || slug || 'Category')
  const [categoryDesc, setCategoryDesc] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (slug) {
      fetchCategoryArticles()
      fetchCategoryInfo()
    }
  }, [slug, lang])

  async function fetchCategoryArticles() {
    setLoading(true); setError(null)
    try {
      const res = await fetch('/api/articles')
      const json = await res.json()
      const all = json.articles || []
      setArticles(all.filter((a) => (a.category || '').toLowerCase() === (slug || '').toLowerCase()))
    } catch (err) { setArticles([]) } finally { setLoading(false) }
  }

  async function fetchCategoryInfo() {
    const lowerSlug = (slug || '').toLowerCase()
    const fallback = FALLBACK_CATEGORY_MAP[lowerSlug]

    if (fallback) {
      setCategoryName(isBn ? fallback.bn : fallback.en)
      setCategoryDesc(isBn ? fallback.desc_bn : fallback.desc_en)
      return
    }

    try {
      const { data } = await supabase
        .from('categories')
        .select('name_bn, name_en')
        .eq('slug', lowerSlug)
        .maybeSingle()

      if (data) {
        setCategoryName(isBn ? data.name_bn || data.name_en : data.name_en || data.name_bn)
      } else {
        setCategoryName(slug)
      }
    } catch {
      setCategoryName(slug)
    }
  }

  const formatDate = (date) => {
    if (!date) return ''
    try {
      return format(new Date(date), 'PP', {
        locale: isBn ? bn : undefined,
      })
    } catch {
      return date
    }
  }

  const getTitle = (a) => (isBn && a.title_bn ? a.title_bn : a.title)
  const getExcerpt = (a) => (isBn && a.excerpt_bn ? a.excerpt_bn : a.excerpt || '')

  if (loading) return <LoadingSpinner />

  return (
    <div className="bg-[#FAF8F5] min-h-screen py-10 font-sans text-stone-900 pb-24">
      <div className="container-custom max-w-screen-xl space-y-8">
        
        {/* Back Link */}
        <Link
          href={`/${lang}`}
          className="inline-flex items-center gap-2 text-xs font-medium text-stone-600 hover:text-teal-900 transition"
        >
          <ArrowLeft size={16} />
          <span className="font-serif">
            {isBn ? 'দৈনিক অভিমত হোমপেজে ফিরুন' : 'Back to Home'}
          </span>
        </Link>

        {/* Category Header */}
        <div className="border-b border-stone-200/80 pb-6 space-y-2">
          <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-teal-800">
            <Cpu size={14} />
            <span>{isBn ? 'বিষয়ভিত্তিক সংবাদ' : 'NEWS BY SECTION'}</span>
          </div>
          <h1 className="text-3xl md:text-4xl font-serif font-black text-stone-900">
            {categoryName}
          </h1>
          {categoryDesc && (
            <p className="text-stone-500 text-sm max-w-2xl leading-relaxed">
              {categoryDesc}
            </p>
          )}
        </div>

        {/* Articles Grid */}
        {articles.length === 0 ? (
          <div className="bg-white p-12 text-center rounded-2xl border border-stone-200/80 text-stone-500">
            <p>{isBn ? 'এই ক্যাটাগরিতে বর্তমানে কোনো আর্টিকেল নেই।' : 'No articles found in this category yet.'}</p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {articles.map((article) => (
              <Link
                key={article.id}
                href={`/${lang}/article/${article.id}`}
                className="group flex flex-col bg-white rounded-2xl overflow-hidden border border-stone-200/80 hover:border-stone-300 shadow-2xs hover:shadow-xs transition duration-200"
              >
                <div className="relative aspect-[16/10] w-full bg-stone-100 overflow-hidden">
                  <Image
                    src={article.featured_image || '/images/satire/hero.jpg'}
                    alt={getTitle(article)}
                    fill
                    className="object-cover group-hover:scale-104 transition duration-500"
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                  />
                  <div className="absolute bottom-2.5 left-2.5 bg-white/90 backdrop-blur-xs text-stone-800 px-2 py-0.5 rounded text-[11px] font-mono font-medium">
                    {article.category}
                  </div>
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-2">
                    <h2 className="font-serif font-bold text-base text-stone-900 group-hover:text-teal-800 transition line-clamp-2 leading-snug">
                      {getTitle(article)}
                    </h2>
                    <p className="text-stone-600 text-xs leading-relaxed line-clamp-3">
                      {getExcerpt(article)}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-stone-100 flex items-center justify-between text-[11px] text-stone-500">
                    <span className="truncate max-w-[140px]">{article.author}</span>
                    <span className="inline-flex items-center gap-1 text-teal-800 font-medium">
                      <span>{isBn ? 'পড়ুন' : 'Read'}</span>
                      <ArrowUpRight size={13} />
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}

      </div>
    </div>
  )
}