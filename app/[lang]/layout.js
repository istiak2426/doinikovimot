import Header from '@/components/Header'
import Footer from '@/components/Footer'
import GoogleAnalytics from '@/components/GoogleAnalytics' 

export const metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_BASE_URL || 'https://doinikobhimot.vercel.app'
  ),
  title: {
    default: 'Doinik Obhimot | দৈনিক অভিমত - রাজনীতি, অর্থনীতি, খেলা ও সমকালীন খবর',
    template: '%s | Doinik Obhimot (দৈনিক অভিমত)',
  },
  description: 'দৈনিক অভিমত: রাজনীতি, অর্থনীতি, খেলা ও সমকালীন বাংলাদেশের খবর — Doinik Obhimot',
  openGraph: {
    siteName: 'Doinik Obhimot (দৈনিক অভিমত)',
    type: 'website',
    locale: 'bn_BD',
  },
  robots: { index: true, follow: true },
}

export async function generateStaticParams() {
  return [{ lang: 'bn' }, { lang: 'en' }]
}

export default function LangLayout({ children, params }) {
  const { lang } = params   

  return (
    <>
      <GoogleAnalytics /> 
      <Header propLang={lang} />
      <main className="min-h-screen bg-[#FAF8F5]">{children}</main>
      <Footer lang={lang} />
    </>
  )
}
