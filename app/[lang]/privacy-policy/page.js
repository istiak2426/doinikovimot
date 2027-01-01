import Link from 'next/link'

export function generateMetadata({ params }) {
  const isBn = !params || params.lang !== 'en'
  return {
    title: isBn ? 'গোপনীয়তা নীতি' : 'Privacy Policy',
    description: isBn
      ? 'Doinik Obhimot (দৈনিক অভিমত)-এর গোপনীয়তা নীতি, কুকিজ ও Google AdSense বিজ্ঞাপন সম্পর্কে তথ্য।'
      : 'Privacy policy of Doinik Obhimot, including cookies and Google AdSense advertising disclosure.',
  }
}

export default function PrivacyPolicy({ params }) {
  const lang = params?.lang === 'en' ? 'en' : 'bn'
  const isBn = lang === 'bn'

  const sections = isBn
    ? [
        {
          heading: 'আমরা যে তথ্য সংগ্রহ করি',
          body: 'Doinik Obhimot (দৈনিক অভিমত) পড়ার জন্য অ্যাকাউন্ট খোলার প্রয়োজন নেই। আপনি যোগাযোগ ফর্ম বা ইমেইলে যা পাঠান, শুধু সেটাই আমরা পাই। এছাড়া সাইট কীভাবে ব্যবহৃত হচ্ছে তা বুঝতে analytics-এর মাধ্যমে ব্রাউজার, ডিভাইস ও পেজ-ভিউয়ের মতো non-personal তথ্য সংগ্রহ হতে পারে।',
        },
        {
          heading: 'কুকিজ',
          body: 'আমাদের ওয়েবসাইট ও তৃতীয় পক্ষের সেবা (যেমন Google Analytics ও Google AdSense) কুকিজ ও অনুরূপ প্রযুক্তি ব্যবহার করতে পারে। কুকিজ আপনার পছন্দ মনে রাখতে, ট্রাফিক পরিমাপ করতে এবং বিজ্ঞাপন দেখাতে সাহায্য করে। আপনি ব্রাউজার সেটিংস থেকে কুকিজ বন্ধ বা মুছে ফেলতে পারেন; তবে তাতে সাইটের কিছু সুবিধা সীমিত হতে পারে।',
        },
        {
          heading: 'Google AdSense ও বিজ্ঞাপন কুকিজ',
          body: 'আমরা Google AdSense দিয়ে বিজ্ঞাপন দেখাতে পারি। Google সহ তৃতীয় পক্ষের বিজ্ঞাপনদাতারা (third-party vendors) কুকিজ ব্যবহার করে আপনার এই ও অন্যান্য ওয়েবসাইটে আগের ভিজিটের ভিত্তিতে বিজ্ঞাপন দেখাতে পারে। Google-এর বিজ্ঞাপন কুকিজ (যেমন DoubleClick কুকি) Google ও তার পার্টনারদের আপনার আগ্রহ অনুযায়ী personalized বিজ্ঞাপন দেখাতে সক্ষম করে।',
        },
        {
          heading: 'Personalized বিজ্ঞাপন বন্ধ করা',
          body: 'আপনি Google Ads Settings (https://adssettings.google.com) থেকে personalized বিজ্ঞাপন বন্ধ করতে পারেন। এছাড়া https://www.aboutads.info/choices থেকে তৃতীয় পক্ষের বিজ্ঞাপনদাতাদের কুকিজ ব্যবহার নিয়ন্ত্রণ করা যায়। Google কীভাবে তথ্য ব্যবহার করে তা জানতে দেখুন: https://policies.google.com/technologies/ads এবং https://policies.google.com/privacy',
        },
        {
          heading: 'তৃতীয় পক্ষের লিংক',
          body: 'আমাদের লেখায় বাইরের ওয়েবসাইটের লিংক থাকতে পারে। সেসব সাইটের গোপনীয়তা নীতির জন্য Doinik Obhimot দায়ী নয়।',
        },
        {
          heading: 'নীতির পরিবর্তন ও যোগাযোগ',
          body: 'এই নীতি সময়ে সময়ে হালনাগাদ হতে পারে; পরিবর্তন এই পেজেই প্রকাশ করা হবে। গোপনীয়তা সম্পর্কে প্রশ্ন থাকলে আমাদের যোগাযোগ পেজের মাধ্যমে লিখুন।',
        },
      ]
    : [
        {
          heading: 'Information we collect',
          body: 'You do not need an account to read Doinik Obhimot. We only receive what you send us through the contact page or email. Analytics may also collect non-personal information such as browser, device and page-view data to help us understand how the site is used.',
        },
        {
          heading: 'Cookies',
          body: 'Our website and third-party services (such as Google Analytics and Google AdSense) may use cookies and similar technologies. Cookies help remember preferences, measure traffic and serve advertising. You can disable or delete cookies in your browser settings, although some site features may then be limited.',
        },
        {
          heading: 'Google AdSense and advertising cookies',
          body: 'We may show advertising through Google AdSense. Third-party vendors, including Google, use cookies to serve ads based on your prior visits to this and other websites. Google’s advertising cookies (such as the DoubleClick cookie) enable Google and its partners to serve personalized ads based on your interests.',
        },
        {
          heading: 'Opting out of personalized advertising',
          body: 'You may opt out of personalized advertising in Google Ads Settings (https://adssettings.google.com). You can also control third-party vendor cookies at https://www.aboutads.info/choices. Learn how Google uses information at https://policies.google.com/technologies/ads and https://policies.google.com/privacy',
        },
        {
          heading: 'External links',
          body: 'Our articles may link to external websites. Doinik Obhimot is not responsible for the privacy practices of those sites.',
        },
        {
          heading: 'Changes and contact',
          body: 'This policy may be updated from time to time; changes will be published on this page. For privacy questions, please write to us through our contact page.',
        },
      ]

  return (
    <div className="container mx-auto px-4 py-8 max-w-3xl">
      <h1 className="text-2xl font-bold mb-4">
        {isBn ? 'গোপনীয়তা নীতি' : 'Privacy Policy'}
      </h1>
      <p className="mb-4">
        {isBn
          ? 'আমরা ব্যবহারকারীদের গোপনীয়তা রক্ষা করতে প্রতিশ্রুতিবদ্ধ।'
          : 'We are committed to protecting our readers’ privacy.'}
      </p>
      {sections.map((section) => (
        <section key={section.heading}>
          <h2 className="font-semibold mt-4">{section.heading}</h2>
          <p className="mb-4">{section.body}</p>
        </section>
      ))}
      <p className="mb-4">
        <Link href={`/${lang}/contact`} className="underline">
          {isBn ? 'যোগাযোগ করুন' : 'Contact us'}
        </Link>
      </p>
    </div>
  )
}
