// Shared, plain-data editable storefront content. No HTML or executable fields.
export const pageNames = {
  catalog: 'All Products / Categories',
  product: 'Product Detail',
  wishlist: 'Wishlist',
  cart: 'Shopping Bag',
  checkout: 'Checkout',
  track: 'Track Order',
  orders: 'My Orders',
  confirmation: 'Order Confirmation',
  account: 'My Account',
  login: 'Login',
  signup: 'Signup',
  'forgot-password': 'Forgot Password',
  about: 'About Us',
  contact: 'Contact Us',
  shipping: 'Shipping & Returns',
  privacy: 'Privacy Policy',
  terms: 'Terms & Conditions',
  'return-policy': 'Return Policy'
};
export const sectionNames = {
  hero: 'Hero Slider',
  trust: 'Trust Strip',
  categories: 'Shop By Style',
  banners: 'Promotional Banners',
  featured: 'Featured Products',
  editorial: 'Weekend Edit',
  testimonials: 'Testimonials',
  journal: 'Style Notes',
  craft: 'Manufacturing Process'
};
export const defaultBranding = {
  logo: "",
  favicon: "",
  social: {
    Instagram: "",
    Facebook: "",
    Pinterest: "",
    YouTube: ""
  }
};
export const defaultBanners = [{
  "id": "everyday-tote",
  "enabled": true,
  "tag": "THE EVERYDAY EDIT",
  "title": "Effortless Everyday Style",
  "button": "Explore Totes",
  "image": "/assets/about-story.webp",
  "alt": "Cognac leather tote on a sunlit studio plinth",
  "destination": "/category/totes"
}, {
  "id": "quiet-luxury",
  "enabled": true,
  "tag": "TIMELESS COLLECTION",
  "title": "Quiet Luxury",
  "button": "Shop Shoulder Bags",
  "image": "/assets/about-timeless.webp",
  "alt": "Black shoulder bag on a stone plinth",
  "destination": "/category/shoulder-bags"
}, {
  "id": "new-season",
  "enabled": true,
  "tag": "NEW SEASON",
  "title": "Made For Every Moment",
  "button": "Discover New Arrivals",
  "image": "/assets/about-everyday.webp",
  "alt": "Woman carrying a tan handbag on a city street",
  "destination": "/products?category=new"
}, {
  "id": "signature-details",
  "enabled": true,
  "tag": "SIGNATURE DETAILS",
  "title": "Details That Define",
  "button": "Explore Crossbody Bags",
  "image": "/assets/about-craft.webp",
  "alt": "Close-up of burgundy leather crossbody bag and gold clasp",
  "destination": "/category/crossbody-bags"
}];
export const bannerDestination = value => typeof value === 'string' && /^(?:\/products(?:\?category=[a-z0-9-]+)?|\/category\/[a-z0-9-]+|\/product\/[a-z0-9-]+|\/blog|\/about|\/contact)$/.test(value.trim()) ? value.trim() : '/products';
export const defaultCraftBody = "Every beautiful handbag begins with a thoughtful design, chosen materials and careful attention to detail.\n\nFrom material selection and precision cutting to skilled stitching, each stage helps shape the bag's form, feel and function.\n\nFinishing touches and quality checks bring the design together, with the aim of creating pieces that feel timeless and are made for everyday life.";
export const defaultCraftImages = [{
  "image": "/assets/craft-materials.webp",
  "alt": "Illustrative artisan hands selecting handbag material swatches",
  "caption": "Material Selection"
}, {
  "image": "/assets/craft-cutting.webp",
  "alt": "Illustrative pattern cutting for a structured handbag",
  "caption": "Precision Cutting"
}, {
  "image": "/assets/craft-stitching.webp",
  "alt": "Illustrative stitching of a burgundy handbag panel",
  "caption": "Skilled Stitching"
}, {
  "image": "/assets/craft-finishing.webp",
  "alt": "Illustrative inspection of a finished handbag and clasp",
  "caption": "Finishing & Quality"
}];
export const defaultContent = {
  branding: defaultBranding,
  home: [{
    key: 'hero',
    enabled: true,
    title: 'Carry Your\nConfidence.',
    subtitle: 'Timeless silhouettes. Exquisite details. Made for every version of you.',
    alternateTitle: 'Elevate The\nEveryday.',
    alternateSubtitle: 'Beautifully considered essentials for every journey.'
  }, {
    key: 'trust',
    enabled: true,
    title: 'Free Shipping Above ₹2,999',
    subtitle: 'Secure Checkout',
    alternateTitle: 'Easy Return Policy',
    alternateSubtitle: 'Premium Gift Packaging'
  }, {
    key: 'categories',
    enabled: true,
    title: 'Find Your Signature Style.',
    subtitle: 'Designed Around You'
  }, {
    key: 'banners',
    enabled: true,
    title: 'Promotional Collections',
    subtitle: '',
    banners: defaultBanners
  }, {
    key: 'featured',
    enabled: true,
    title: 'Everyday Icons.',
    subtitle: 'Most Loved'
  }, {
    key: 'editorial',
    enabled: true,
    title: 'Less Ordinary.\nMore You.',
    subtitle: 'Discover the silhouettes that make every moment feel special.'
  }, {
    key: 'testimonials',
    enabled: true,
    title: 'Carried With Love.',
    subtitle: 'Community Notes'
  }, {
    key: 'journal',
    enabled: true,
    title: 'Style Notes',
    subtitle: 'THE WOMEN. JOURNAL',
    button: 'View All Articles'
  }, {
    key: 'craft',
    enabled: true,
    title: 'Our Manufacturing Process',
    subtitle: 'Crafted With Care',
    body: defaultCraftBody,
    craftImages: defaultCraftImages
  }],
  pages: {
    catalog: {
      title: 'All Bags',
      intro: 'Explore the collection by category, color and size.'
    },
    product: {
      title: 'You May Also Like.',
      intro: 'Complete Your Collection'
    },
    wishlist: {
      title: 'Your Wishlist.',
      intro: 'Your saved colors and sizes.'
    },
    cart: {
      title: 'Your Shopping Bag.',
      intro: 'Review your selected items before checkout.'
    },
    checkout: {
      title: 'Checkout.',
      intro: 'Secure Checkout · Sign In Required'
    },
    track: {
      title: 'Track My Order.',
      intro: 'Follow your handbag from order confirmation to delivery.'
    },
    orders: {
      title: 'My Orders.',
      intro: 'View your order details and private tracking numbers.'
    },
    confirmation: {
      title: 'Thank You For Your Order.',
      intro: 'Please keep your tracking number private.'
    },
    account: {
      title: 'My Account.',
      intro: 'Manage your wishlist, orders and account.'
    },
    login: {
      title: 'Welcome Back.',
      intro: 'Access your wishlist, orders and seamless checkout.'
    },
    signup: {
      title: 'Create Your Account.',
      intro: 'Your next favourite starts here.'
    },
    'forgot-password': {
      title: 'Reset Your Password.',
      intro: 'Enter your email address to request a password reset.'
    },
    about: {
      title: 'About WOMEN.',
      intro: 'Beautifully considered design for every version of you.',
      body: 'WOMEN. is a handbag collection inspired by everyday confidence. Our concept brings together timeless shapes, thoughtful details and versatile styling. Explore the collection and find a piece that feels like you.',
      storyTitle: "Our Story",
      missionTitle: "Our Mission",
      missionBody: "Our mission is to create beautiful, practical and thoughtfully considered handbags for women who value style, comfort and everyday versatility. We want every purchase to feel special and every bag to become part of your story.",
      visionTitle: "Our Vision",
      visionBody: "Our vision is to become a trusted destination for women who love timeless fashion, meaningful design and handbags that effortlessly blend beauty with functionality.",
      whyTitle: "Why Choose Us",
      featureOneTitle: "Timeless Design",
      featureOneText: "Discover designs that blend modern style with timeless elegance, so your favourite pieces feel right season after season.",
      featureTwoTitle: "Quality & Craftsmanship",
      featureTwoText: "Every detail matters. Thoughtful construction, beautiful finishes and carefully considered materials bring each design to life.",
      featureThreeTitle: "Made For Everyday",
      featureThreeText: "From workdays to weekend outings, discover handbags designed to complement your lifestyle with style and functionality."
    },
    contact: {
      title: 'Get In Touch',
      intro: 'Have a question or want to work with us? We would love to hear from you. Fill out the form or contact us using the details below.',
      body: 'Feel free to reach out to us through any of the following details.',
      email: 'errovin.offical@gmail.com',
      // Placeholder until the business number is set in Admin → Pages & Content.
      phone: '+91 00000 00000',
      address: 'Ekma, Chapra, Bihar, India'
    },
    shipping: {
      title: 'Shipping & Returns',
      intro: 'Delivery and return information',
      body: 'Shipping and return terms will be confirmed before the store opens for real orders.'
    },
    privacy: {
      "title": "Privacy Policy",
      "intro": "How this preview handles your information and preferences.",
      "body": "## Information In This Preview\nThis hosted demonstration uses browser-local storage for shopping bag selections, wishlist items, sample account activity, order tracking and editable content. It is not connected to a live customer database. Please use sample details only.\n\n## Cookies & Preferences\nYou can review and change optional cookie preferences through Cookie Preferences in the footer. Essential storage is used for basic shopping functionality.\n\n## Account & Payment Data\nNo real payment is processed in this preview. Do not enter real card details or private account information.\n\n## Contact & Privacy Requests\nUse Contact Us for questions. The production privacy notice, business contact details, retention rules and third-party processing details must be confirmed before launch."
    },
    terms: {
      "title": "Terms & Conditions",
      "intro": "Important information about browsing, ordering and using WOMEN.",
      "body": "## Store Preview\nWOMEN. is currently a demonstration store. Checkout, payment and order tracking in the hosted preview are simulated. Do not enter real payment or sensitive personal details.\n\n## Products & Orders\nProduct images, descriptions, prices and availability are illustrative. Review the selected product, color, size and total before confirming an order.\n\n## Payments & Delivery\nLive payment processing and commercial delivery arrangements are not yet available in this preview. Final payment methods, shipping charges and delivery estimates will be configured before launch.\n\n## Questions & Support\nUse the Contact Us page for enquiries. See the Return Policy and Privacy Policy for further information. Final commercial terms require business approval before accepting real orders."
    },
    'return-policy': {
      "title": "Return Policy",
      "intro": "Find out what to check and how to request help with an order.",
      "body": "## Before Requesting A Return\nKeep your order reference and product information available. Review the item, selected color and size, and report any issue with your order.\n\n## How To Request Assistance\nOpen Contact Us and include your order reference, the item concerned and the reason you need help. Use Track My Order to review your order status first.\n\n## Eligibility & Timelines\nThe return window, eligibility conditions, exchange options, pickup arrangements and refund timelines have not yet been confirmed by the business. No specific return or refund promise is made by this demonstration.\n\n## Questions About Your Order\nOur final return policy will be published before the store accepts real orders. Contact information and support options can be updated in the admin panel."
    }
  }
};
// Image fields are bounded raster sources; no SVG, executable URLs or arbitrary markup.
export const cmsReviewDefaults = [{
  quote: '“Looks just as elegant with workwear as with jeans. I love the finish.”',
  name: 'Ananya',
  city: 'Delhi',
  image: '/assets/review-ananya.webp'
}, {
  quote: '“The compartments make my whole day so much easier.”',
  name: 'Priya',
  city: 'Chandigarh',
  image: '/assets/review-priya.webp'
}, {
  quote: '“Perfect size and lovely packaging. A beautiful everyday piece.”',
  name: 'Riya',
  city: 'Mumbai',
  image: '/assets/review-riya.webp'
}];
const homeExtras = {
  hero: {
    image: '/assets/hero-signature.png',
    alternateImage: '/assets/hero-everyday.png',
    tag: 'The Signature Collection',
    alternateTag: 'The Everyday Edit',
    button: 'Shop The Collection',
    alternateButton: 'Explore Totes'
  },
  categories: {
    categoryImages: {}
  },
  banners: {
    banners: defaultBanners
  },
  featured: {
    button: 'View All Products'
  },
  editorial: {
    image: '',
    tag: 'The Weekend Edit',
    button: 'Discover Offers'
  },
  testimonials: {
    reviews: cmsReviewDefaults
  },
  journal: {
    button: 'View All Articles'
  },
  craft: {
    body: defaultCraftBody,
    craftImages: defaultCraftImages
  }
};
export const imageFields = {
  about: {
    storyImage: 'Our Story Image',
    featureOneImage: 'Feature 1 Image',
    featureTwoImage: 'Feature 2 Image',
    featureThreeImage: 'Feature 3 Image'
  },
  contact: {
    image: 'Contact Panel Image'
  }
};
const aboutExtras = {
  storyImage: '/assets/about-story.webp',
  featureOneImage: '/assets/about-timeless.webp',
  featureTwoImage: '/assets/about-craft.webp',
  featureThreeImage: '/assets/about-everyday.webp',
  storyButton: 'Explore Our Collection'
};
const contactExtras = {
  image: '/assets/contact-studio.webp',
  infoTitle: 'Contact Information',
  formTitle: 'Send Us A Message',
  formIntro: 'Fill in the form below and our team will be able to review your enquiry.',
  nameLabel: 'Full Name',
  emailLabel: 'Email Address',
  phoneLabel: 'Phone Number (Optional)',
  subjectLabel: 'Subject',
  messageLabel: 'Message',
  sendButton: 'Send Message',
  imageCaption: 'Illustrative studio concept'
};
defaultContent.home.forEach(s => Object.assign(s, homeExtras[s.key] || {}));
Object.assign(defaultContent.pages.about, aboutExtras);
Object.assign(defaultContent.pages.contact, contactExtras);
for (const k of ['login', 'signup', 'forgot-password']) defaultContent.pages[k].image = '/assets/auth-editorial.png';
export function imageLink(value) {
  if (typeof value !== 'string') return '';
  const s = value.trim();
  if (s.length > 2048 || !/^https:\/\//i.test(s)) return '';
  try {
    const url = new URL(s);
    if (url.protocol !== 'https:' || !url.hostname || url.username || url.password) return '';
    return url.href.length <= 2048 ? url.href : '';
  } catch {
    return '';
  }
}
export function cmsImage(value, fallback = '') {
  if (typeof value !== 'string') return fallback;
  const s = value.trim();
  if (!s) return '';
  return imageLink(s) || (/^\/assets\/[a-zA-Z0-9_.-]+\.(png|jpe?g|webp|avif)$/i.test(s) || /^\/uploads\/[0-9a-f]{64}\.(webp|jpeg|png)$/.test(s) || /^data:image\/(webp|jpeg|png);base64,[A-Za-z0-9+/]+={0,2}$/.test(s) && s.length <= 160000 ? s : fallback);
}
export function isDirectImage(asset) {
  return !!asset && !/^\/assets\/bags(?:-alternate)?(?:-side)?\.png$/.test(asset);
}
export const GALLERY_LABELS = ['Front View', 'Side View', 'Material & Detail', 'Back View', 'Inside View', 'Additional View'];
export function gallerySources(images = []) {
  return GALLERY_LABELS.map(label => images.find(i => i.label === label && i.type !== 'video' && isDirectImage(i.asset))?.asset || '');
}
export function directGallery(sources) {
  if (!Array.isArray(sources)) return [];
  return GALLERY_LABELS.map((label, i) => ({
    asset: cmsImage(sources[i]),
    label,
    col: 0,
    row: 0,
    x: 0,
    y: 0,
    f: 1,
    direct: true
  })).filter(i => i.asset);
}
export function validateImageSources(sources) {
  if (!Array.isArray(sources) || sources.length > 6 || sources.some(x => typeof x !== 'string' || x && !cmsImage(x)) || sources.slice(1).some(Boolean) && !sources[0]) return 'Provide a valid front image before adding additional product images.';
  return '';
}
export function videoSource(value) {
  if (typeof value !== 'string') return '';
  let s = value.trim();
  return imageLink(s) || (/^\/uploads\/[0-9a-f]{64}\.(mp4|webm)$/.test(s) || /^data:video\/(mp4|webm);base64,[A-Za-z0-9+/]+={0,2}$/.test(s) && s.length <= 700000 ? s : '');
}
export function mergeGalleryMedia(previous, group, fallback = []) {
  let photos = group.sources === undefined ? (previous || []).filter(x => x.type !== 'video') : directGallery(group.sources);
  if (!photos.length) photos = fallback.filter(x => x.type !== 'video');
  const video = group.video === undefined ? (previous || []).find(x => x.type === 'video')?.asset : videoSource(group.video);
  return [...photos, ...(video ? [{
    asset: video,
    type: 'video',
    label: 'Product Video'
  }] : [])];
}
export function normalizeBranding(input) {
  const src = input && typeof input === 'object' ? input : {};
  return {
    logo: cmsImage(src.logo),
    favicon: cmsImage(src.favicon),
    social: Object.fromEntries(Object.keys(defaultBranding.social).map(k => [k, imageLink(src.social?.[k])]))
  };
}
export function contentSizeError(c) {
  return JSON.stringify(c).length > 1850000 ? 'Total Page Images Are Too Large. Choose Smaller Images Or Reset An Image.' : '';
}
export function normalizeContent(input) {
  const d = JSON.parse(JSON.stringify(defaultContent)),
    src = input && typeof input === 'object' ? input : {};
  const str = (v, old, max) => typeof v === 'string' ? v.trim().slice(0, max) : old;
  d.branding = normalizeBranding(src.branding);
  const seen = new Set();
  if (Array.isArray(src.home)) {
    const mapped = [];
    for (const item of src.home) {
      const orig = d.home.find(x => x.key === item?.key);
      if (!orig || seen.has(orig.key)) continue;
      seen.add(orig.key);
      const x = {
        ...orig,
        enabled: typeof item.enabled === 'boolean' ? item.enabled : orig.enabled,
        title: str(item.title, orig.title, 180) || orig.title,
        subtitle: str(item.subtitle, orig.subtitle, 500)
      };
      if ('alternateTitle' in orig) {
        x.alternateTitle = str(item.alternateTitle, orig.alternateTitle, 180) || orig.alternateTitle;
        x.alternateSubtitle = str(item.alternateSubtitle, orig.alternateSubtitle, 500);
      }
      for (const [k, old] of Object.entries(homeExtras[orig.key] || {})) {
        if (k === 'craftImages') {
          x.craftImages = old.map((r, j) => {
            const v = item.craftImages?.[j];
            return {
              image: cmsImage(v?.image, r.image) || r.image,
              alt: str(v?.alt, r.alt, 180),
              caption: str(v?.caption, r.caption, 100)
            };
          });
        } else if (k === 'body' && orig.key === 'craft') {
          x.body = str(item.body, old, 3000);
        } else if (k === 'banners') {
          const supplied = Array.isArray(item.banners) ? item.banners.slice(0, 8) : old;
          const ids = new Set();
          x.banners = supplied.map((v, j) => {
            v = v && typeof v === 'object' ? v : {};
            let id = /^[a-z0-9-]{1,72}$/.test(v.id || '') ? v.id : 'banner-' + j;
            if (ids.has(id)) id = 'banner-' + j + '-copy';
            ids.add(id);
            return {
              id,
              enabled: v.enabled !== false,
              tag: str(v.tag, '', 80),
              title: str(v.title, '', 120),
              button: str(v.button, 'Explore Collection', 60) || 'Explore Collection',
              image: cmsImage(v.image),
              alt: str(v.alt, '', 180),
              destination: bannerDestination(v.destination)
            };
          });
        } else if (k === 'reviews') {
          const supplied = Array.isArray(item.reviews) && item.reviews.length ? item.reviews.slice(0, 20) : old;
          x.reviews = supplied.map((v, j) => {
            let r = old[j] || {
              quote: '',
              name: 'Customer',
              city: '',
              image: ''
            };
            v = v && typeof v === 'object' ? v : {};
            return {
              quote: str(v.quote, r.quote, 500),
              name: str(v.name, r.name, 100) || r.name,
              city: str(v.city, r.city, 100),
              image: cmsImage(v.image, r.image)
            };
          });
        } else if (k === 'categoryImages') {
          x.categoryImages = {};
          for (const [slug, image] of Object.entries(item.categoryImages || {}).slice(0, 30)) if (/^[a-z0-9-]{1,100}$/.test(slug)) {
            const val = cmsImage(image);
            if (val) x.categoryImages[slug] = val;
          }
        } else if (k === 'image' || k === 'alternateImage') x[k] = cmsImage(item[k], old);else x[k] = str(item[k], old, 180) || old;
      }
      mapped.push(x);
    }
    if (!seen.has('banners')) {
      const after = mapped.findIndex(x => x.key === 'categories');
      if (after >= 0) {
        mapped.splice(after + 1, 0, d.home.find(x => x.key === 'banners'));
        seen.add('banners');
      }
    }
    if (!seen.has('journal')) {
      const craftIndex = mapped.findIndex(x => x.key === 'craft'),
        reviewIndex = mapped.findIndex(x => x.key === 'testimonials');
      const index = craftIndex >= 0 ? craftIndex : reviewIndex >= 0 ? reviewIndex + 1 : mapped.length;
      mapped.splice(index, 0, d.home.find(x => x.key === 'journal'));
      seen.add('journal');
    }
    if (!seen.has('craft')) {
      const after = mapped.findIndex(x => x.key === 'journal');
      mapped.splice(after + 1, 0, d.home.find(x => x.key === 'craft'));
      seen.add('craft');
    }
    d.home = [...mapped, ...d.home.filter(x => !seen.has(x.key))];
  }
  for (const [k, v] of Object.entries(d.pages)) {
    let q = src.pages?.[k];
    if (!q || typeof q !== 'object') continue;
    if (k === 'checkout' && /guest checkout/i.test(q.intro || '')) q = {
      ...q,
      intro: v.intro
    };
    if (k === 'privacy' && q.title === "Privacy Policy" && q.intro === "Your information and choices" && q.body === "This concept store uses essential storage for cart and account functionality. The published privacy policy will be configured before commercial launch.") q = {
      ...q,
      title: v.title,
      intro: v.intro,
      body: v.body
    };
    if (k === 'terms' && q.title === "Terms Of Use" && q.intro === "Store terms and conditions" && q.body === "This is a store concept. Final commercial terms will be configured before launch.") q = {
      ...q,
      title: v.title,
      intro: v.intro,
      body: v.body
    };
    if (k === 'contact' && q.title === 'Contact Us.' && q.intro === 'We are here to help with your shopping experience.' && q.body === 'For questions about your order, start with Track Order. Our official customer care contact details will be available when the store launches.') q = {
      ...q,
      title: v.title,
      intro: v.intro,
      body: v.body
    };
    v.title = str(q.title, v.title, 180) || v.title;
    v.intro = str(q.intro, v.intro, 500);
    if ('body' in v) v.body = str(q.body, v.body, 6000);
    if (k === 'about') {
      for (const key of ["storyTitle", "missionTitle", "missionBody", "visionTitle", "visionBody", "whyTitle", "featureOneTitle", "featureOneText", "featureTwoTitle", "featureTwoText", "featureThreeTitle", "featureThreeText"]) {
        v[key] = str(q[key], v[key], key.endsWith('Title') ? 180 : 3000) || (key.endsWith('Title') ? v[key] : '');
      }
    }
    for (const [key, old] of Object.entries(k === 'about' ? aboutExtras : k === 'contact' ? contactExtras : {})) v[key] = key.toLowerCase().endsWith('image') ? cmsImage(q[key], old) : str(q[key], old, 500);
    if (['login', 'signup', 'forgot-password'].includes(k)) v.image = cmsImage(q.image, v.image);
    if (k === 'contact') {
      let e = str(q.email, '', 180),
        p = str(q.phone, '', 30);
      v.email = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e) ? e : v.email;
      v.phone = /^\+?[0-9 ()-]{7,30}$/.test(p) ? p : v.phone;
      v.address = str(q.address, v.address, 500) || v.address;
    }
  }
  return d;
}

// Keep branded prose unchanged; omit a single terminal full stop in storefront headings.
export const displayHeading = value => typeof value === 'string' ? value.replace(/(?<!\.)\.\s*$/, '') : value;
