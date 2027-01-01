'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useParams, useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import { FileText, Eye, Plus, Edit, Trash2, FolderOpen } from 'lucide-react'
import LoadingSpinner from '@/components/LoadingSpinner'
import {
  DEFAULT_SECTION_ORDER,
  CATEGORY_LABELS,
  fetchSectionOrder,
  saveSectionOrder,
} from '@/lib/frontpage'

export default function AdminDashboard() {
  const params = useParams()
  const router = useRouter()
  const lang = params?.lang || 'bn'

  const [articles, setArticles] = useState([])
  const [stats, setStats] = useState({
    total: 0,
    published: 0,
    views: 0,
    categories: 0,
  })
  const [loading, setLoading] = useState(true)
  const [user, setUser] = useState(null)
  // Drag-and-drop front-page builder
  const [sectionOrder, setSectionOrder] = useState(DEFAULT_SECTION_ORDER)
  const [builderMsg, setBuilderMsg] = useState('')
  const [dragSection, setDragSection] = useState(null)
  const [dragOverSection, setDragOverSection] = useState(null)
  const [dragArticle, setDragArticle] = useState(null)
  const [dragOverArticle, setDragOverArticle] = useState(null)

  useEffect(() => {
    checkAuth()
    fetchArticles()
    fetchStats()
    fetchSectionOrder().then(setSectionOrder)
  }, [])

  async function checkAuth() {
    const {
      data: { user },
    } = await supabase.auth.getUser()
    if (!user) {
      router.push(`/${lang}/auth`)
    } else {
      setUser(user)
    }
  }

  async function fetchArticles() {
    const { data } = await supabase
      .from('articles')
      .select('*')
      .order('published_at', { ascending: false })
      .limit(60)

    if (data) setArticles(data)
  }

  async function fetchStats() {
    const { count: total } = await supabase
      .from('articles')
      .select('*', { count: 'exact', head: true })

    const { count: published } = await supabase
      .from('articles')
      .select('*', { count: 'exact', head: true })
      .eq('status', 'published')

    const { data: viewsData } = await supabase
      .from('articles')
      .select('views')

    const totalViews =
      viewsData?.reduce((sum, a) => sum + (a.views || 0), 0) || 0

    const { count: catCount } = await supabase
      .from('categories')
      .select('*', { count: 'exact', head: true })

    setStats({
      total: total || 0,
      published: published || 0,
      views: totalViews,
      categories: catCount || 0,
    })
    setLoading(false)
  }

  async function updatePlacement(id, fields) {
    const { error } = await supabase.from('articles').update(fields).eq('id', id)
    if (!error) setArticles(articles.map((a) => (a.id === id ? { ...a, ...fields } : a)))
  }
  async function moveArticle(index, dir) {
    const other = articles[index + dir]
    if (!other) return
    const a = articles[index]
    await supabase.from('articles').update({ published_at: other.published_at }).eq('id', a.id)
    await supabase.from('articles').update({ published_at: a.published_at }).eq('id', other.id)
    const next = [...articles]
    next[index] = { ...other, published_at: a.published_at }
    next[index + dir] = { ...a, published_at: other.published_at }
    setArticles(next)
  }
  async function persistSectionOrder(next) {
    setSectionOrder(next)
    const {
      data: { session },
    } = await supabase.auth.getSession()
    const { server } = await saveSectionOrder(next, session?.access_token)
    setBuilderMsg(
      server
        ? lang === 'bn'
          ? '✓ সেকশনের ক্রম সার্ভারে সেভ হয়েছে — সব ভিজিটর দেখবে'
          : '✓ Section order saved on server — all visitors will see it'
        : lang === 'bn'
        ? '✓ এই ব্রাউজারে সেভ হয়েছে। সবার জন্য সেভ করতে Supabase-এ supabase/site_settings.sql একবার চালান'
        : '✓ Saved in this browser only. Run supabase/site_settings.sql once in Supabase to save for all visitors'
    )
  }
  function dropSection(target) {
    if (dragSection === null || dragSection === target) return
    const next = [...sectionOrder]
    const [moved] = next.splice(dragSection, 1)
    next.splice(target, 0, moved)
    setDragSection(null)
    setDragOverSection(null)
    persistSectionOrder(next)
  }
  function moveSection(index, dir) {
    const target = index + dir
    if (target < 0 || target >= sectionOrder.length) return
    const next = [...sectionOrder]
    ;[next[index], next[target]] = [next[target], next[index]]
    persistSectionOrder(next)
  }
  // Article drag: same server persistence as ↑/↓ (published_at order),
  // reassigning the existing timestamps in the new order so no dates are
  // invented. Featured articles still sort first on the front page.
  async function dropArticle(target) {
    if (dragArticle === null || dragArticle === target) return
    const next = [...articles]
    const [moved] = next.splice(dragArticle, 1)
    next.splice(target, 0, moved)
    setDragArticle(null)
    setDragOverArticle(null)
    setArticles(next)
    const published = next.filter(
      (a) => a.status === 'published' && a.published_at
    )
    const stamps = published
      .map((a) => new Date(a.published_at).getTime())
      .sort((x, y) => y - x)
    for (let i = 1; i < stamps.length; i++)
      if (stamps[i] >= stamps[i - 1]) stamps[i] = stamps[i - 1] - 1000
    const updates = published
      .map((a, i) => ({ id: a.id, published_at: new Date(stamps[i]).toISOString() }))
      .filter((u, i) => new Date(u.published_at).getTime() !== new Date(published[i].published_at).getTime())
    const results = await Promise.all(
      updates.map((u) =>
        supabase.from('articles').update({ published_at: u.published_at }).eq('id', u.id)
      )
    )
    if (results.some((r) => r.error)) {
      setBuilderMsg(
        lang === 'bn' ? 'আর্টিকেলের ক্রম সেভ হয়নি — আবার চেষ্টা করুন' : 'Article order failed to save — try again'
      )
      fetchArticles()
    } else {
      const byId = Object.fromEntries(updates.map((u) => [u.id, u.published_at]))
      setArticles(next.map((a) => (byId[a.id] ? { ...a, published_at: byId[a.id] } : a)))
      setBuilderMsg(
        lang === 'bn' ? '✓ আর্টিকেলের ক্রম সেভ হয়েছে' : '✓ Article order saved'
      )
    }
  }
  async function deleteArticle(id) {
    if (
      confirm(
        lang === 'bn' ? 'আর্টিকেলটি মুছতে চান?' : 'Delete this article?'
      )
    ) {
      const { error } = await supabase
        .from('articles')
        .delete()
        .eq('id', id)

      if (!error) {
        setArticles(articles.filter((a) => a.id !== id))
        fetchStats()
      }
    }
  }

  if (loading) return <LoadingSpinner />

  if (!user) {
    return (
      <div className="container mx-auto px-4 py-12 text-center">
        <p className="text-gray-600">
          {lang === 'bn'
            ? 'অ্যাডমিন প্যানেলে ঢুকতে লগইন করুন'
            : 'Please login to access admin panel'}
        </p>
        <Link
          href={`/${lang}/auth`}
          className="btn-primary mt-4 inline-block"
        >
          {lang === 'bn' ? 'লগইনে যান' : 'Go to Login'}
        </Link>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header with actions */}
      <div className="flex justify-between items-center mb-8 flex-wrap gap-4">
        <h1
          className={`text-3xl font-bold ${
            lang === 'bn' ? 'font-bangla' : ''
          }`}
        >
          {lang === 'bn' ? 'ড্যাশবোর্ড' : 'Dashboard'}
        </h1>

        <div className="flex gap-3 flex-wrap">
          <Link
            href={`/${lang}/admin/categories`}
            className={`bg-gray-800 text-white px-4 py-2 rounded-lg hover:bg-gray-900 transition flex items-center gap-2 ${
              lang === 'bn' ? 'font-bangla' : ''
            }`}
          >
            <FolderOpen size={20} />
            {lang === 'bn' ? 'ক্যাটাগরি ম্যানেজ' : 'Manage Categories'}
          </Link>

          <Link
            href={`/${lang}/admin/new-article`}
            className={`bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition flex items-center gap-2 ${
              lang === 'bn' ? 'font-bangla' : ''
            }`}
          >
            <Plus size={20} />
            {lang === 'bn' ? 'নতুন আর্টিকেল' : 'New Article'}
          </Link>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid md:grid-cols-4 gap-6 mb-8">
        <div className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition">
          <div className="flex items-center justify-between">
            <div>
              <p
                className={`text-gray-500 text-sm ${
                  lang === 'bn' ? 'font-bangla' : ''
                }`}
              >
                {lang === 'bn' ? 'মোট আর্টিকেল' : 'Total Articles'}
              </p>
              <p className="text-3xl font-bold">{stats.total}</p>
            </div>
            <FileText className="text-blue-500" size={32} />
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition">
          <div className="flex items-center justify-between">
            <div>
              <p
                className={`text-gray-500 text-sm ${
                  lang === 'bn' ? 'font-bangla' : ''
                }`}
              >
                {lang === 'bn' ? 'প্রকাশিত' : 'Published'}
              </p>
              <p className="text-3xl font-bold">{stats.published}</p>
            </div>
            <Eye className="text-green-500" size={32} />
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition">
          <div className="flex items-center justify-between">
            <div>
              <p
                className={`text-gray-500 text-sm ${
                  lang === 'bn' ? 'font-bangla' : ''
                }`}
              >
                {lang === 'bn' ? 'মোট দর্শন' : 'Total Views'}
              </p>
              <p className="text-3xl font-bold">
                {stats.views.toLocaleString()}
              </p>
            </div>
            <Eye className="text-purple-500" size={32} />
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition">
          <div className="flex items-center justify-between">
            <div>
              <p
                className={`text-gray-500 text-sm ${
                  lang === 'bn' ? 'font-bangla' : ''
                }`}
              >
                {lang === 'bn' ? 'ক্যাটাগরি' : 'Categories'}
              </p>
              <p className="text-3xl font-bold">{stats.categories}</p>
            </div>
            <FolderOpen className="text-orange-500" size={32} />
          </div>
        </div>
      </div>

      {/* Drag-and-drop front-page builder */}
      <div className="bg-white rounded-lg shadow-md p-6 mb-8">
        <h2 className={`text-xl font-semibold mb-1 ${lang === 'bn' ? 'font-bangla' : ''}`}>
          {lang === 'bn' ? 'ফ্রন্ট পেজ বিল্ডার' : 'Front-page builder'}
        </h2>
        <p className={`text-sm text-gray-500 mb-4 ${lang === 'bn' ? 'font-bangla' : ''}`}>
          {lang === 'bn'
            ? 'সেকশন ব্লক টেনে (drag) ফ্রন্ট পেজের ক্রম বদলান — ছাড়লেই অটো-সেভ। নিচের তালিকায় আর্টিকেলের সারিও টেনে সাজানো যায়।'
            : 'Drag section blocks to reorder the front page — auto-saves on drop. Article rows below can also be dragged.'}
        </p>
        <div className="flex flex-wrap gap-3">
          {sectionOrder.map((cat, index) => (
            <div
              key={cat}
              draggable
              onDragStart={() => setDragSection(index)}
              onDragOver={(e) => {
                e.preventDefault()
                setDragOverSection(index)
              }}
              onDrop={(e) => {
                e.preventDefault()
                dropSection(index)
              }}
              onDragEnd={() => {
                setDragSection(null)
                setDragOverSection(null)
              }}
              className={`cursor-grab active:cursor-grabbing select-none rounded-lg border-2 px-4 py-3 bg-gray-50 ${
                dragOverSection === index && dragSection !== index
                  ? 'border-teal-700'
                  : 'border-gray-200'
              } ${dragSection === index ? 'opacity-50' : ''}`}
            >
              <div className="flex items-center gap-2">
                <span aria-hidden="true" className="text-gray-400">⠿</span>
                <span className={`font-semibold ${lang === 'bn' ? 'font-bangla' : ''}`}>
                  {lang === 'bn' ? CATEGORY_LABELS[cat]?.bn || cat : CATEGORY_LABELS[cat]?.en || cat}
                </span>
                <button type="button" title="Move left" onClick={() => moveSection(index, -1)}>←</button>
                <button type="button" title="Move right" onClick={() => moveSection(index, 1)}>→</button>
              </div>
              <div className="text-xs text-gray-400 mt-1">
                {index + 1}. {cat}
              </div>
            </div>
          ))}
        </div>
        <div className="flex items-center gap-4 mt-4 flex-wrap">
          <button
            type="button"
            onClick={() => persistSectionOrder([...DEFAULT_SECTION_ORDER])}
            className="text-sm text-gray-600 underline"
          >
            {lang === 'bn' ? 'ডিফল্ট ক্রমে ফেরত' : 'Reset to default order'}
          </button>
          {builderMsg && (
            <p className={`text-sm text-teal-800 ${lang === 'bn' ? 'font-bangla' : ''}`}>{builderMsg}</p>
          )}
        </div>
      </div>

      {/* Articles List */}
      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <div className="p-6 border-b bg-gray-50">
          <h2
            className={`text-xl font-semibold ${
              lang === 'bn' ? 'font-bangla' : ''
            }`}
          >
            {lang === 'bn' ? 'সর্বশেষ আর্টিকেল' : 'Recent Articles'}
          </h2>
        </div>

        {articles.length === 0 ? (
          <div className="p-12 text-center text-gray-500">
            <p className={lang === 'bn' ? 'font-bangla' : ''}>
              {lang === 'bn' ? 'কোনো আর্টিকেল নেই' : 'No articles found'}
            </p>
            <Link
              href={`/${lang}/admin/new-article`}
              className={`text-red-600 hover:underline mt-2 inline-block ${
                lang === 'bn' ? 'font-bangla' : ''
              }`}
            >
              {lang === 'bn'
                ? 'প্রথম আর্টিকেল তৈরি করুন'
                : 'Create your first article'}
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th
                    className={`px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase ${
                      lang === 'bn' ? 'font-bangla' : ''
                    }`}
                  >
                    {lang === 'bn' ? 'শিরোনাম' : 'Title'}
                  </th>
                  <th
                    className={`px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase ${
                      lang === 'bn' ? 'font-bangla' : ''
                    }`}
                  >
                    {lang === 'bn' ? 'বিভাগ' : 'Category'}
                  </th>
                  <th
                    className={`px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase ${
                      lang === 'bn' ? 'font-bangla' : ''
                    }`}
                  >
                    {lang === 'bn' ? 'দর্শন' : 'Views'}
                  </th>
                  <th
                    className={`px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase ${
                      lang === 'bn' ? 'font-bangla' : ''
                    }`}
                  >
                    {lang === 'bn' ? 'স্ট্যাটাস' : 'Status'}
                  </th>
                  <th
                    className={`px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase ${
                      lang === 'bn' ? 'font-bangla' : ''
                    }`}
                  >
                    {lang === 'bn' ? 'অ্যাকশন' : 'Actions'}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {articles.map((article, index) => (
                  <tr
                    key={article.id}
                    draggable
                    onDragStart={(e) => {
                      // Let selects/checkboxes/buttons/links work normally.
                      if (e.target.closest('select,input,button,a')) {
                        e.preventDefault()
                        return
                      }
                      setDragArticle(index)
                    }}
                    onDragOver={(e) => {
                      e.preventDefault()
                      setDragOverArticle(index)
                    }}
                    onDrop={(e) => {
                      e.preventDefault()
                      dropArticle(index)
                    }}
                    onDragEnd={() => {
                      setDragArticle(null)
                      setDragOverArticle(null)
                    }}
                    className={`hover:bg-gray-50 transition cursor-grab active:cursor-grabbing ${
                      dragArticle === index ? 'opacity-50' : ''
                    } ${
                      dragOverArticle === index && dragArticle !== index
                        ? 'outline outline-2 outline-teal-700'
                        : ''
                    }`}
                  >
                    <td className="px-6 py-4">
                      <div
                        title={lang === 'bn' ? 'টেনে সাজান' : 'Drag to reorder'}
                        className={`text-sm font-medium text-gray-900 line-clamp-1 ${
                          lang === 'bn' ? 'font-bangla' : ''
                        }`}
                      >
                        <span aria-hidden="true" className="text-gray-400 mr-2">⠿</span>
                        {lang === 'bn' && article.title_bn
                          ? article.title_bn
                          : article.title}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500">
                      <select value={article.category || 'Opinion'} onChange={(e) => updatePlacement(article.id, { category: e.target.value })} className="border rounded px-2 py-1">
                        {['Politics','Economy','Sports','Entertainment','Satire','Opinion'].map((c) => <option key={c} value={c}>{c}</option>)}
                      </select>
                      <label className="flex items-center gap-1 mt-2 text-xs">
                        <input type="checkbox" checked={!!article.is_featured} onChange={(e) => updatePlacement(article.id, { is_featured: e.target.checked })} />
                        {lang === 'bn' ? 'ফিচার্ড' : 'Featured'}
                      </label>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500">
                      {article.views || 0}
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`px-2 py-1 text-xs rounded-full ${
                          article.status === 'published'
                            ? 'bg-green-100 text-green-800'
                            : 'bg-yellow-100 text-yellow-800'
                        } ${lang === 'bn' ? 'font-bangla' : ''}`}
                      >
                        {article.status === 'published'
                          ? lang === 'bn'
                            ? 'প্রকাশিত'
                            : 'Published'
                          : lang === 'bn'
                          ? 'খসড়া'
                          : 'Draft'}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex gap-3 items-center">
                        <button title="Move up on front page" onClick={() => moveArticle(index, -1)}>↑</button>
                        <button title="Move down on front page" onClick={() => moveArticle(index, 1)}>↓</button>
                        <Link
                          href={`/${lang}/article/${article.id}`}
                          target="_blank"
                          className="text-blue-600 hover:text-blue-800 transition"
                        >
                          <Eye size={18} />
                        </Link>
                        <Link
                          href={`/${lang}/admin/edit-article/${article.id}`}
                          className="text-green-600 hover:text-green-800 transition"
                        >
                          <Edit size={18} />
                        </Link>
                        <button
                          onClick={() => deleteArticle(article.id)}
                          className="text-red-600 hover:text-red-800 transition"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}