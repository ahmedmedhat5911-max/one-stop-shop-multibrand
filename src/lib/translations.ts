export type Lang = 'ar' | 'en';

export interface TranslationDictionary {
  dir: 'rtl' | 'ltr';
  nav: {
    home: string;
    services: string;
    why: string;
    contact: string;
    book: string;
  };
  hero: {
    badge: string;
    headline: string;
    headlineAccent: string;
    description: string;
    searchPlaceholder: string;
    primaryBtn: string;
    secondaryBtn: string;
  };
  search: {
    noResults: string;
    hint: string;
    matchingServices: string;
    servicesCount: string;
  };
  categories: {
    eyebrow: string;
    title: string;
    subtitle: string;
    servicesCount: string;
    discover: string;
    startPrice: string;
    currency: string;
    loadError: string;
    noResultsTitle: string;
    noResultsDesc: string;
    searchSuggestion: string;
  };
  packages: {
    eyebrow: string;
    title: string;
    subtitle: string;
    badge: string;
    packageLabel: string;
    illustrativePrice: string;
    details: string;
    priceNote: string;
  };
  features: {
    eyebrow: string;
    title: string;
    items: Array<{ title: string; desc: string }>;
  };
  cta: {
    title: string;
    subtitle: string;
    book: string;
    call: string;
  };
  categoryPage: {
    back: string;
    servicesTitle: string;
    bookNow: string;
    package: string;
    durationMin: string;
    startFrom: string;
  };
  booking: {
    modalTitle: string;
    selectedService: string;
    fullName: string;
    fullNamePlaceholder: string;
    phone: string;
    phonePlaceholder: string;
    city: string;
    cityPlaceholder: string;
    preferredDate: string;
    preferredTime: string;
    notes: string;
    notesPlaceholder: string;
    submit: string;
    submitting: string;
    privacyNote: string;
    successTitle: string;
    successDesc: string;
    successService: string;
    done: string;
    errorTitle: string;
    errorDesc: string;
    retry: string;
    back: string;
    close: string;
  };
  footer: {
    about: string;
    quickLinks: string;
    contactUs: string;
    addressPlaceholder: string;
    emailPlaceholder: string;
    rights: string;
    tagline: string;
  };
  language: {
    switchTo: string;
    label: string;
  };
}

export const translations: Record<Lang, TranslationDictionary> = {
  ar: {
    dir: 'rtl',
    nav: { home: 'الرئيسية', services: 'الخدمات', why: 'لماذا نحن', contact: 'تواصل معنا', book: 'احجز الآن' },
    hero: {
      badge: 'منصة الخدمات الفاخرة الأولى',
      headline: 'كل ما تحتاجه ليومك الكبير',
      headlineAccent: 'في مكان واحد',
      description:
        'أهلاً بيكم في ONE STOP SHOP، صالونات فاخرة، حمامات ملكية، ميكاب وتجهيز عرائس، تصوير مناسبات، سيارات أفراح، واكسسوارات راقية – كلها بين إيديك بحجز واحد.',
      searchPlaceholder: 'ابحث عن خدمة... حلاقة، حمام، مكياج، تصوير',
      primaryBtn: 'اكتشف خدماتنا',
      secondaryBtn: 'احجز الآن',
    },
    search: {
      noResults: 'لم نجد نتائج مطابقة. جرّبوا «حلاقة» أو «حمام» أو «مكياج» أو «تصوير».',
      hint: 'لم نجد خدمات تطابق بحثكم.',
      matchingServices: 'خدمة مطابقة',
      servicesCount: 'خدمات',
    },
    categories: {
      eyebrow: 'أقسامنا الثمانية',
      title: 'اكتشف خدماتنا',
      subtitle:
        'ثمانية أقسام رئيسية تغطي كل تفاصيل يومكم المميز، اختر القسم لاستعراض الخدمات والباقات والأسعار، ثم احجز موعدك في دقيقة واحدة.',
      servicesCount: 'خدمات',
      discover: 'اكتشف الخدمات',
      startPrice: 'يبدأ من',
      currency: 'ج.م',
      loadError: 'حدث خطأ أثناء تحميل الخدمات. يرجى تحديث الصفحة والمحاولة مرة أخرى.',
      noResultsTitle: 'لا توجد نتائج',
      noResultsDesc: 'لم نجد خدمات تطابق بحثكم.',
      searchSuggestion: 'جرّبوا كلمة أخرى مثل «حلاقة» أو «مكياج» أو «تصوير».',
    },
    packages: {
      eyebrow: 'عروضنا المختارة',
      title: 'باقات مميزة',
      subtitle: 'باقات متكاملة جمعناها لكم بعناية لتغطي كل تفاصيل مناسبتكم — من التجهيز حتى الليلة الكبرى.',
      badge: 'مميزة',
      packageLabel: 'باقة',
      illustrativePrice: 'السعر التوضيحي',
      details: 'التفاصيل',
      priceNote: 'الأسعار المعروضة توضيحية وقابلة للتعديل حتى اعتماد الباقات الرسمية.',
    },
    features: {
      eyebrow: 'تجربة استثنائية',
      title: 'لماذا ONE STOP SHOP؟',
      items: [
        { title: 'كل خدماتك في مكان واحد', desc: 'صالونات، حمامات، مكياج، تصوير، سيارات وإكسسوارات — منصة واحدة تكفي لكل احتياجات مناسبتكم.' },
        { title: 'سهولة الحجز', desc: 'اختر الخدمة، حدد الوقت المناسب لكم، وأرسل طلبكم في دقيقة واحدة وسنؤكد الموعد معكم.' },
        { title: 'باقات تناسب كل المناسبات', desc: 'باقات مدروسة للعرائس والأعراس والخطوبة والمناسبات المسائية بأسعار توضيحية واضحة.' },
        { title: 'خدمات متكاملة للعريس والعروسة والعائلة', desc: 'تجهيز شامل يشمل العريس والعروسة وأفراد العائلة، من أول تفصيلة حتى الليلة الكبرى.' },
      ],
    },
    cta: {
      title: 'جاهزون ليومكم الكبير؟',
      subtitle: 'احجزوا موعدكم الآن واتركوا لنا باقي التفاصيل — فريقنا سيتواصل معكم لتأكيد الموعد وترتيب كل التجهيزات.',
      book: 'احجز موعدك الآن',
      call: '+20 155 678 2015',
    },
    categoryPage: {
      back: 'العودة للرئيسية',
      servicesTitle: 'الخدمات والباقات',
      bookNow: 'احجز موعد',
      package: 'باقة',
      durationMin: 'دقيقة',
      startFrom: 'يبدأ من',
    },
    booking: {
      modalTitle: 'حجز موعد',
      selectedService: 'الخدمة المختارة',
      fullName: 'الاسم الكامل',
      fullNamePlaceholder: 'مثال: محمد أحمد',
      phone: 'رقم الجوال',
      phonePlaceholder: '01xxxxxxxxx',
      city: 'المدينة',
      cityPlaceholder: 'مثال: القاهرة',
      preferredDate: 'التاريخ المفضل',
      preferredTime: 'الوقت المفضل',
      notes: 'ملاحظات إضافية',
      notesPlaceholder: 'أي تفاصيل تود إخبارنا بها...',
      submit: 'إرسال طلب الحجز',
      submitting: 'جارٍ الإرسال...',
      privacyNote: 'طلب الحجز يُرسل لفريقنا للمراجعة، وسنتواصل معك على رقم الجوال لتأكيد الموعد النهائي.',
      successTitle: 'تم استلام طلبكم',
      successDesc: 'سجّلنا طلب حجزكم وسيتواصل معكم فريقنا قريباً على رقم الجوال لتأكيد الموعد.',
      successService: 'الخدمة',
      done: 'تم',
      errorTitle: 'تعذّر إرسال الطلب',
      errorDesc: 'حدث خطأ أثناء إرسال طلب الحجز، يرجى المحاولة مرة أخرى.',
      retry: 'المحاولة مرة أخرى',
      back: 'رجوع',
      close: 'إغلاق',
    },
    footer: {
      about: 'منصة واحدة تجمع أفخم خدمات الحلاقة والصالونات والحمامات والمكياج والتصوير وسيارات الأفراح والإكسسوارات، لتكونوا جاهزين لأجمل مناسباتكم.',
      quickLinks: 'روابط سريعة',
      contactUs: 'تواصل معنا',
      addressPlaceholder: '[عنوان المتجر هنا]',
      emailPlaceholder: '[البريد الإلكتروني هنا]',
      rights: '© 2026 ONE STOP SHOP — ون ستوب شوب. جميع الحقوق محفوظة.',
      tagline: 'الفخامة تبدأ من التفاصيل',
    },
    language: { switchTo: 'EN', label: 'العربية | EN' },
  },
  en: {
    dir: 'ltr',
    nav: { home: 'Home', services: 'Services', why: 'Why Us', contact: 'Contact', book: 'Book Now' },
    hero: {
      badge: 'The Premier Luxury Services Platform',
      headline: 'Everything you need for your big day',
      headlineAccent: 'in one place',
      description:
        'Welcome to ONE STOP SHOP — luxury salons, royal hammams, bridal makeup and prep, event photography, wedding cars, and fine accessories — all within one booking.',
      searchPlaceholder: 'Search for a service... barber, hammam, makeup, photography',
      primaryBtn: 'Discover Our Services',
      secondaryBtn: 'Book Now',
    },
    search: {
      noResults: 'No matching results. Try "barber", "hammam", "makeup" or "photography".',
      hint: 'No services match your search.',
      matchingServices: 'matching services',
      servicesCount: 'services',
    },
    categories: {
      eyebrow: 'Our Eight Sections',
      title: 'Discover Our Services',
      subtitle:
        'Eight main sections covering every detail of your special day. Pick a section to browse services, packages and prices, then book your appointment in a minute.',
      servicesCount: 'services',
      discover: 'Discover Services',
      startPrice: 'From',
      currency: 'EGP',
      loadError: 'Something went wrong while loading services. Please refresh and try again.',
      noResultsTitle: 'No results',
      noResultsDesc: 'No services match your search.',
      searchSuggestion: 'Try another keyword like "barber", "makeup" or "photography".',
    },
    packages: {
      eyebrow: 'Handpicked Offers',
      title: 'Featured Packages',
      subtitle: 'Complete packages carefully assembled to cover every detail of your occasion — from prep to the big night.',
      badge: 'Featured',
      packageLabel: 'Package',
      illustrativePrice: 'Indicative price',
      details: 'Details',
      priceNote: 'Prices shown are indicative and subject to change until official packages are confirmed.',
    },
    features: {
      eyebrow: 'An Exceptional Experience',
      title: 'Why ONE STOP SHOP?',
      items: [
        { title: 'All your services in one place', desc: 'Salons, hammams, makeup, photography, cars and accessories — one platform covers every need of your occasion.' },
        { title: 'Effortless booking', desc: 'Choose a service, pick the time that suits you, and send your request in a minute — we confirm the appointment with you.' },
        { title: 'Packages for every occasion', desc: 'Carefully designed packages for brides, weddings, engagements and evening events with clear indicative pricing.' },
        { title: 'Complete services for groom, bride and family', desc: 'Comprehensive preparation for the groom, the bride and the whole family — down to the last detail of the big night.' },
      ],
    },
    cta: {
      title: 'Ready for your big day?',
      subtitle: 'Book your appointment now and leave the rest to us — our team will contact you to confirm and arrange every detail.',
      book: 'Book Your Appointment',
      call: '01556782015',
    },
    categoryPage: {
      back: 'Back to Home',
      servicesTitle: 'Services & Packages',
      bookNow: 'Book Now',
      package: 'Package',
      durationMin: 'min',
      startFrom: 'From',
    },
    booking: {
      modalTitle: 'Book an Appointment',
      selectedService: 'Selected service',
      fullName: 'Full name',
      fullNamePlaceholder: 'e.g. Mohamed Ahmed',
      phone: 'Phone number',
      phonePlaceholder: '01xxxxxxxxx',
      city: 'City',
      cityPlaceholder: 'e.g. Cairo',
      preferredDate: 'Preferred date',
      preferredTime: 'Preferred time',
      notes: 'Additional notes',
      notesPlaceholder: 'Anything you would like us to know...',
      submit: 'Send Booking Request',
      submitting: 'Sending...',
      privacyNote: 'Your request goes to our team for review, and we will call you to confirm the final appointment.',
      successTitle: 'Request received',
      successDesc: 'Your booking request has been recorded and our team will contact you shortly to confirm the appointment.',
      successService: 'Service',
      done: 'Done',
      errorTitle: 'Could not send request',
      errorDesc: 'Something went wrong while sending your booking request. Please try again.',
      retry: 'Try again',
      back: 'Back',
      close: 'Close',
    },
    footer: {
      about: 'One platform bringing together the finest barbershops, salons, hammams, makeup, photography, wedding cars and accessories — ready for your most beautiful occasions.',
      quickLinks: 'Quick Links',
      contactUs: 'Contact Us',
      addressPlaceholder: '[Store address here]',
      emailPlaceholder: '[Email address here]',
      rights: '© 2026 ONE STOP SHOP. All rights reserved.',
      tagline: 'Luxury begins with the details',
    },
    language: { switchTo: 'العربية', label: 'العربية | EN' },
  },
};
