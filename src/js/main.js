import '../css/style.css';

// --- AYARLAR VE DEĞİŞKENLER ---
const SUPPORTED_LANGS = ['tr', 'en', 'ru'];
const DEFAULT_WA_NUMBER = '905332264773';
const DEFAULT_IG_LINK = 'https://www.instagram.com/sonercagatayofficial/';
const DEFAULT_WA_MESSAGE = 'Merhaba, randevu almak istiyorum.';

const isHomePage = Boolean(document.getElementById('services-grid'));

function getInitialLang() {
  const params = new URLSearchParams(window.location.search);
  const urlLang = params.get('lang');
  if (urlLang && SUPPORTED_LANGS.includes(urlLang)) {
    return urlLang;
  }
  const storedLang = localStorage.getItem('siteLang');
  if (storedLang && SUPPORTED_LANGS.includes(storedLang)) {
    return storedLang;
  }
  return 'tr';
}

let currentLang = isHomePage ? getInitialLang() : 'tr';

// --- DİL ARAYÜZÜ GÜNCELLEME ---
function updateLangUI(lang) {
  document.documentElement.lang = lang;

  SUPPORTED_LANGS.forEach(code => {
    const btn = document.getElementById(`lang-btn-${code}`);
    if (!btn) return;
    if (code === lang) {
      btn.classList.add('text-primary', 'font-bold');
      btn.classList.remove('text-text-muted');
      btn.setAttribute('aria-pressed', 'true');
    } else {
      btn.classList.remove('text-primary', 'font-bold');
      btn.classList.add('text-text-muted');
      btn.setAttribute('aria-pressed', 'false');
    }
  });

  if (lang === 'en') {
    updateElement('nav-home', 'Home');
    updateElement('nav-services', 'Services');
    updateElement('nav-reviews', 'Reviews');
    updateElement('nav-about', 'About Us');
    updateElement('nav-publications', 'Academic');
    updateElement('nav-faq', 'FAQ');
    updateElement('nav-contact', 'Contact');

    updateElement('hero-contact-text', 'Contact Us');
    updateElement('about-badge', 'Expert Surgeon');
    updateElement('about-cv-link', 'Doctor CV & Scientific Publications →');
    updateElement('reviews-cta-text', 'Review Us on Google');
    updateElement('reviews-loading-text', 'Loading reviews...');
    updateElement('footer-rights', 'All Rights Reserved.');
  } else if (lang === 'ru') {
    updateElement('nav-home', 'Главная');
    updateElement('nav-services', 'Услуги');
    updateElement('nav-reviews', 'Отзывы');
    updateElement('nav-about', 'О нас');
    updateElement('nav-publications', 'Публикации');
    updateElement('nav-faq', 'FAQ');
    updateElement('nav-contact', 'Контакты');

    updateElement('hero-contact-text', 'Связаться с нами');
    updateElement('about-badge', 'Опытный хирург');
    updateElement('about-cv-link', 'Резюме врача и научные публикации →');
    updateElement('reviews-cta-text', 'Оцените нас в Google');
    updateElement('reviews-loading-text', 'Загрузка отзывов...');
    updateElement('footer-rights', 'Все права защищены.');
  } else {
    updateElement('nav-home', 'Ana Sayfa');
    updateElement('nav-services', 'Hizmetler');
    updateElement('nav-reviews', 'Yorumlar');
    updateElement('nav-about', 'Hakkımızda');
    updateElement('nav-publications', 'Akademik');
    updateElement('nav-faq', 'SSS');
    updateElement('nav-contact', 'İletişim');

    updateElement('hero-contact-text', 'Bize Ulaşın');
    updateElement('about-badge', 'Uzman Hekim');
    updateElement('about-cv-link', 'Hekim Özgeçmişi & Bilimsel Yayınları →');
    updateElement('reviews-cta-text', "Google'da Bizi Değerlendirin");
    updateElement('reviews-loading-text', 'Yorumlar yükleniyor...');
    updateElement('footer-rights', 'Tüm Hakları Saklıdır.');
  }
}

// --- DİL DEĞİŞTİRME FONKSİYONU ---
window.changeLanguage = function(lang) {
  if (!SUPPORTED_LANGS.includes(lang) || !isHomePage || currentLang === lang) return;

  currentLang = lang;
  localStorage.setItem('siteLang', lang);

  // URL parametresini güncelle (hreflang uyumu)
  const url = new URL(window.location.href);
  if (lang === 'tr') {
    url.searchParams.delete('lang');
  } else {
    url.searchParams.set('lang', lang);
  }
  window.history.replaceState({}, '', url.pathname + url.search + url.hash);

  updateLangUI(lang);
  loadContent();
};

window.toggleFaq = function(index) {
  const ans = document.getElementById(`faq-ans-${index}`);
  const icon = document.getElementById(`faq-icon-${index}`);
  if (ans) {
    const isHidden = ans.classList.toggle('hidden');
    if (icon) {
      icon.innerText = isHidden ? '+' : '−';
      icon.style.transform = isHidden ? 'rotate(0deg)' : 'rotate(180deg)';
    }
  }
};

// --- İÇERİK YÜKLEME ---
async function loadContent() {
  try {
    const response = await fetch(`/data/content-${currentLang}.json`);
    const data = await response.json();
    renderPage(data);
  } catch (error) {
    console.error('Veri yüklenirken hata oluştu:', error);
  }
}

// --- SAYFAYI ÇİZME (RENDER) ---
function renderPage(data) {
  // 1. Meta Bilgileri (Sadece ana sayfada)
  document.title = data.meta.title;
  const metaDesc = document.querySelector('meta[name="description"]');
  if (metaDesc) metaDesc.setAttribute('content', data.meta.description);

  // 2. Genel Bilgiler
  updateElement('brand-name', data.general.brandName);

  // 3. Hero Bölümü
  updateElement('hero-title', data.hero.title, true);
  updateElement('hero-subtitle', data.hero.subtitle);
  const heroCta = document.getElementById('hero-cta');
  if (heroCta) {
    heroCta.innerText = data.hero.ctaText;
    heroCta.href = data.hero.ctaLink;
  }

  // 4. Hizmetler Bölümü (Dinamik, alt sayfa linkleri korunur)
  updateElement('services-title', data.services.title);
  updateElement('services-subtitle', data.services.subtitle);
  const servicesGrid = document.getElementById('services-grid');
  if (servicesGrid) {
    servicesGrid.innerHTML = '';
    data.services.items.forEach(item => {
      const card = document.createElement('div');
      card.className = "group relative bg-white p-8 rounded-2xl shadow-sm hover:shadow-md transition-all border border-gray-100 hover:border-primary/20";

      let linksHtml = '';
      if (Array.isArray(item.links) && item.links.length > 0) {
        const anchors = item.links
          .map(l => `<a href="${l.href}" class="text-sm font-semibold text-primary hover:underline inline-flex items-center gap-1">${l.label} &rarr;</a>`)
          .join('');
        linksHtml = `<div class="mt-4 pt-4 border-t border-gray-100 flex flex-wrap gap-3">${anchors}</div>`;
      }

      card.innerHTML = `
        <div class="inline-flex items-center justify-center p-3 bg-primary/10 rounded-xl text-4xl mb-6 group-hover:scale-110 transition-transform">
            ${item.icon}
        </div>
        <h3 class="text-xl font-semibold text-text-main mb-3 group-hover:text-primary transition-colors">
            ${item.title}
        </h3>
        <p class="text-text-muted leading-relaxed">
            ${item.desc}
        </p>
        ${linksHtml}
      `;
      servicesGrid.appendChild(card);
    });
  }

  // 5. Yorumlar Bölümü
  if (data.reviews) {
    updateElement('reviews-title', data.reviews.title);
    updateElement('reviews-subtitle', data.reviews.subtitle);

    const reviewsGrid = document.getElementById('reviews-grid');
    if (reviewsGrid && data.reviews.items) {
      reviewsGrid.innerHTML = '';

      data.reviews.items.forEach(review => {
        let starsHtml = '';
        for (let i = 0; i < 5; i++) {
          if (i < review.stars) {
            starsHtml += `<svg class="w-5 h-5 text-yellow-400" fill="currentColor" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/></svg>`;
          } else {
            starsHtml += `<svg class="w-5 h-5 text-gray-300" fill="currentColor" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/></svg>`;
          }
        }
        const initials = review.name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
        const reviewSourceLabel = currentLang === 'ru' ? 'Отзыв Google' : (currentLang === 'en' ? 'Google Review' : 'Google Yorumu');

        const card = document.createElement('div');
        card.className = "bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex flex-col h-full";
        card.innerHTML = `
            <div class="flex items-center mb-4 space-x-1">${starsHtml}</div>
            <p class="text-text-muted italic mb-6 flex-grow">"${review.comment}"</p>
            <div class="flex items-center mt-auto">
                <div class="flex-shrink-0 w-10 h-10 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold text-sm">${initials}</div>
                <div class="ml-3">
                    <p class="text-sm font-semibold text-text-main">${review.name}</p>
                    <div class="flex items-center text-xs text-text-muted"><span class="mr-1">${reviewSourceLabel}</span></div>
                </div>
            </div>
        `;
        reviewsGrid.appendChild(card);
      });
    }
  }

  // Yorum Yap Butonu
  if (data.social && data.social.googleMaps) {
    const btn = document.getElementById('leave-review-btn');
    if (btn) btn.href = data.social.googleMaps;
  }

  // 6. Hakkımızda (Hekim) Bölümü
  if (data.about) {
    updateElement('about-title', data.about.title);
    updateElement('about-name', data.about.name);
    updateElement('about-bio', data.about.bio);
  }

  // 6.5 Akademik Çalışmalar
  if (data.publications) {
    updateElement('publications-title', data.publications.title);
    updateElement('publications-subtitle', data.publications.subtitle);
    const pubGrid = document.getElementById('publications-grid');
    if (pubGrid && data.publications.items) {
      pubGrid.innerHTML = '';
      data.publications.items.forEach(pub => {
        const card = document.createElement('div');
        card.className = "bg-white p-8 rounded-2xl shadow-sm hover:shadow-md transition-all border border-gray-100 flex flex-col justify-between";

        const linkLabel = currentLang === 'ru'
          ? 'Посмотреть на Google Scholar'
          : (currentLang === 'en' ? 'View on Google Scholar' : "Google Scholar'da İncele");

        card.innerHTML = `
          <div>
            <div class="flex flex-wrap items-center gap-2 mb-4">
              <span class="px-2.5 py-0.5 text-xs font-semibold rounded bg-primary/10 text-primary">${pub.year}</span>
              <span class="text-xs text-text-muted italic">${pub.journal}</span>
            </div>
            <h3 class="text-lg font-bold text-text-main mb-2">${pub.title}</h3>
            <p class="text-xs text-text-muted mb-4 font-mono">${pub.originalTitle}</p>
            <p class="text-text-muted leading-relaxed mb-6">${pub.desc}</p>
          </div>
          <div class="mt-auto">
            <a href="${pub.link}" target="_blank" rel="noopener noreferrer" class="text-sm font-semibold text-primary hover:text-secondary transition-colors inline-flex items-center gap-1">
              ${linkLabel} <span>&rarr;</span>
            </a>
          </div>
        `;
        pubGrid.appendChild(card);
      });
    }
  }

  // 6.6 Sıkça Sorulan Sorular
  if (data.faq) {
    updateElement('faq-title', data.faq.title);
    updateElement('faq-subtitle', data.faq.subtitle);
    const faqContainer = document.getElementById('faq-container');
    if (faqContainer && data.faq.items) {
      faqContainer.innerHTML = '';
      data.faq.items.forEach((item, index) => {
        const wrapper = document.createElement('div');
        wrapper.className = "border border-gray-100 rounded-xl bg-white overflow-hidden shadow-sm";

        const btn = document.createElement('button');
        btn.className = "w-full text-left px-6 py-4 font-semibold text-text-main flex items-center justify-between gap-4 hover:bg-gray-50 transition-colors focus:outline-none";
        btn.innerHTML = `
          <span>${item.question}</span>
          <span class="text-primary text-xl font-bold transition-transform duration-300" id="faq-icon-${index}">+</span>
        `;

        const ans = document.createElement('div');
        ans.id = `faq-ans-${index}`;
        ans.className = "hidden px-6 py-4 border-t border-gray-100 text-text-muted leading-relaxed bg-gray-50/50";
        ans.innerHTML = item.answer;

        btn.addEventListener('click', () => {
          window.toggleFaq(index);
        });

        wrapper.appendChild(btn);
        wrapper.appendChild(ans);
        faqContainer.appendChild(wrapper);
      });
    }
  }

  // 7. İletişim Bölümü
  updateElement('contact-title', data.contact.title);
  updateElement('contact-subtitle', data.contact.subtitle);
  updateElement('contact-address', data.general.address);

  // Tıklanabilir telefon linki korunur
  const phoneElement = document.getElementById('contact-phone');
  if (phoneElement && data.general.phone) {
    const cleanPhone = data.general.whatsappNumber
      ? `+${data.general.whatsappNumber}`
      : data.general.phone.replace(/[^\d+]/g, '');
    phoneElement.innerHTML = `<a href="tel:${cleanPhone}" class="hover:underline">${data.general.phone}</a>`;
  }

  // E-posta Adresi
  const emailElement = document.getElementById('contact-email');
  if (emailElement && data.general.email) {
    const parts = data.general.email.split('@');
    if (parts.length === 2) {
      emailElement.innerHTML = `<a href="mailto:${parts[0]}@${parts[1]}" class="hover:text-primary transition-colors font-semibold">${parts[0]}@${parts[1]}</a>`;
    } else {
      emailElement.innerText = data.general.email;
    }
  }

  if (data.contact.workingHours) {
    updateElement('hours-title', data.contact.workingHours.title);
    const prefixWeekdays = currentLang === 'ru' ? 'Пн - Сб: ' : (currentLang === 'en' ? 'Mon - Sat: ' : 'Pazartesi - Cumartesi: ');
    const prefixWeekend = currentLang === 'ru' ? 'Воскресенье: ' : (currentLang === 'en' ? 'Sunday: ' : 'Pazar: ');

    updateElement('hours-weekdays', `${prefixWeekdays}${data.contact.workingHours.weekdays}`);
    updateElement('hours-weekend', `${prefixWeekend}${data.contact.workingHours.weekend}`);
  }

  // 8. Harita (aynı URL ise yeniden yükleme yapma)
  const mapFrame = document.getElementById('google-map');
  if (mapFrame && data.general.mapEmbed && mapFrame.getAttribute('src') !== data.general.mapEmbed) {
    mapFrame.src = data.general.mapEmbed;
  }

  // 9. Sosyal Medya İkonları
  const socialContainer = document.getElementById('social-links-container');
  if (socialContainer && data.social) {
    socialContainer.innerHTML = '';

    const iconInsta = '<svg class="w-6 h-6" fill="currentColor" viewBox="0 0 24 24"><path fill-rule="evenodd" d="M12.315 2c2.43 0 2.784.013 3.808.06 1.064.049 1.791.218 2.427.465a4.902 4.902 0 011.772 1.153 4.902 4.902 0 011.153 1.772c.247.636.416 1.363.465 2.427.048 1.067.06 1.407.06 4.123v.08c0 2.643-.012 2.987-.06 4.043-.049 1.064-.218 1.791-.465 2.427a4.902 4.902 0 01-1.153 1.772 4.902 4.902 0 01-1.772 1.153c-.636.247-1.363.416-2.427.465-1.067.048-1.407.06-4.123.06h-.08c-2.643 0-2.987-.012-4.043-.06-1.064-.049-1.791-.218-2.427-.465a4.902 4.902 0 01-1.772-1.153 4.902 4.902 0 01-1.153-1.772c-.247-.636-.416-1.363-.465-2.427-.047-1.024-.06-1.379-.06-3.808v-.63c0-2.43.013-2.784.06-3.808.049-1.064.218-1.791.465-2.427a4.902 4.902 0 011.153-1.772A4.902 4.902 0 015.45 2.525c.636-.247 1.363-.416 2.427-.465C8.901 2.013 9.256 2 11.685 2h.63zm-.081 1.802h-.468c-2.456 0-2.784.011-3.807.058-.975.045-1.504.207-1.857.344-.467.182-.8.398-1.15.748-.35.35-.566.683-.748 1.15-.137.353-.3.882-.344 1.857-.047 1.023-.058 1.351-.058 3.807v.468c0 2.456.011 2.784.058 3.807.045.975.207 1.504.344 1.857.182.466.399.8.748 1.15.35.35.683.566 1.15.748.353.137.882.3 1.857.344 1.054.048 1.37.058 4.041.058h.08c2.597 0 2.917-.01 3.96-.058.976-.045 1.505-.207 1.858-.344.466-.182.8-.398 1.15-.748.35-.35.566-.683.748-1.15.137-.353.3-.882.344-1.857.048-1.055.058-1.37.058-4.041v-.08c0-2.597-.01-2.917-.058-3.96-.045-.976-.207-1.505-.344-1.858a3.097 3.097 0 00-.748-1.15 3.098 3.098 0 00-1.15-.748c-.353-.137-.882-.3-1.857-.344-1.023-.047-1.351-.058-3.807-.058zM12 6.865a5.135 5.135 0 110 10.27 5.135 5.135 0 010-10.27zm0 1.802a3.333 3.333 0 100 6.666 3.333 3.333 0 000-6.666zm5.338-3.205a1.2 1.2 0 110 2.4 1.2 1.2 0 010-2.4z" clip-rule="evenodd"/></svg>';
    const iconFb = '<svg class="w-6 h-6" fill="currentColor" viewBox="0 0 24 24"><path fill-rule="evenodd" d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z" clip-rule="evenodd"/></svg>';
    const iconMaps = '<svg class="w-6 h-6" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/></svg>';
    const iconScholar = '<svg class="w-6 h-6" fill="currentColor" viewBox="0 0 24 24"><path d="M12 3L1 9l11 6 9-4.91V17h2V9M5 13.18v4L12 21l7-3.82v-4L12 17l-7-3.82Z"/></svg>';

    if (data.social.instagram) {
      socialContainer.innerHTML += `<a href="${data.social.instagram}" target="_blank" rel="noopener noreferrer" title="Instagram" aria-label="Instagram" class="text-text-muted hover:text-[#E1306C] transition-colors p-2 bg-white rounded-full shadow-sm hover:shadow-md border border-gray-100 flex items-center justify-center w-10 h-10">${iconInsta}</a>`;
    }
    if (data.social.facebook) {
      socialContainer.innerHTML += `<a href="${data.social.facebook}" target="_blank" rel="noopener noreferrer" title="Facebook" aria-label="Facebook" class="text-text-muted hover:text-[#1877F2] transition-colors p-2 bg-white rounded-full shadow-sm hover:shadow-md border border-gray-100 flex items-center justify-center w-10 h-10">${iconFb}</a>`;
    }
    if (data.social.googleMaps) {
      socialContainer.innerHTML += `<a href="${data.social.googleMaps}" target="_blank" rel="noopener noreferrer" title="Google Maps" aria-label="Google Maps" class="text-text-muted hover:text-[#EA4335] transition-colors p-2 bg-white rounded-full shadow-sm hover:shadow-md border border-gray-100 flex items-center justify-center w-10 h-10">${iconMaps}</a>`;
    }
    if (data.social.googleScholar) {
      socialContainer.innerHTML += `<a href="${data.social.googleScholar}" target="_blank" rel="noopener noreferrer" title="Google Scholar" aria-label="Google Scholar" class="text-text-muted hover:text-[#4285f4] transition-colors p-2 bg-white rounded-full shadow-sm hover:shadow-md border border-gray-100 flex items-center justify-center w-10 h-10">${iconScholar}</a>`;
    }
  }

  // 10. Footer ve Yüzen Butonlar
  updateElement('footer-brand', data.general.brandName);
  updateElement('current-year', new Date().getFullYear());
  addFloatingButtons(data.general.whatsappNumber, data.social.instagram, data.general.whatsappMessage);
}

// --- YARDIMCI FONKSİYONLAR ---
function updateElement(id, content, isHTML = false) {
  const element = document.getElementById(id);
  if (element) {
    if (isHTML) element.innerHTML = content;
    else element.innerText = content;
  }
}

function addFloatingButtons(waNumber, igLink, waMessage) {
  let container = document.getElementById('floating-buttons-container');
  if (container) {
    container.remove();
  }

  container = document.createElement('div');
  container.id = 'floating-buttons-container';
  container.className = "fixed bottom-6 right-6 z-50 flex items-center gap-3";

  if (igLink) {
    const igBtn = document.createElement('a');
    igBtn.href = igLink;
    igBtn.target = "_blank";
    igBtn.rel = "noopener noreferrer";
    igBtn.setAttribute('aria-label', 'Instagram');
    igBtn.className = "bg-gradient-to-tr from-[#f09433] via-[#dc2743] to-[#bc1888] text-white p-3.5 rounded-full shadow-lg hover:scale-110 transition-transform flex items-center justify-center";
    igBtn.innerHTML = '<svg class="w-7 h-7" fill="currentColor" viewBox="0 0 24 24"><path fill-rule="evenodd" d="M12.315 2c2.43 0 2.784.013 3.808.06 1.064.049 1.791.218 2.427.465a4.902 4.902 0 011.772 1.153 4.902 4.902 0 011.153 1.772c.247.636.416 1.363.465 2.427.048 1.067.06 1.407.06 4.123v.08c0 2.643-.012 2.987-.06 4.043-.049 1.064-.218 1.791-.465 2.427a4.902 4.902 0 01-1.153 1.772 4.902 4.902 0 01-1.772 1.153c-.636.247-1.363.416-2.427.465-1.067.048-1.407.06-4.123.06h-.08c-2.643 0-2.987-.012-4.043-.06-1.064-.049-1.791-.218-2.427-.465a4.902 4.902 0 01-1.772-1.153 4.902 4.902 0 01-1.153-1.772c-.247-.636-.416-1.363-.465-2.427-.047-1.024-.06-1.379-.06-3.808v-.63c0-2.43.013-2.784.06-3.808.049-1.064.218-1.791.465-2.427a4.902 4.902 0 011.153-1.772A4.902 4.902 0 015.45 2.525c.636-.247 1.363-.416 2.427-.465C8.901 2.013 9.256 2 11.685 2h.63zm-.081 1.802h-.468c-2.456 0-2.784.011-3.807.058-.975.045-1.504.207-1.857.344-.467.182-.8.398-1.15.748-.35.35-.566.683-.748 1.15-.137.353-.3.882-.344 1.857-.047 1.023-.058 1.351-.058 3.807v.468c0 2.456.011 2.784.058 3.807.045.975.207 1.504.344 1.857.182.466.399.8.748 1.15.35.35.683.566 1.15.748.353.137.882.3 1.857.344 1.054.048 1.37.058 4.041.058h.08c2.597 0 2.917-.01 3.96-.058.976-.045 1.505-.207 1.858-.344.466-.182.8-.398 1.15-.748.35-.35.566-.683.748-1.15.137-.353.3-.882.344-1.857.048-1.055.058-1.37.058-4.041v-.08c0-2.597-.01-2.917-.058-3.96-.045-.976-.207-1.505-.344-1.858a3.097 3.097 0 00-.748-1.15 3.098 3.098 0 00-1.15-.748c-.353-.137-.882-.3-1.857-.344-1.023-.047-1.351-.058-3.807-.058zM12 6.865a5.135 5.135 0 110 10.27 5.135 5.135 0 010-10.27zm0 1.802a3.333 3.333 0 100 6.666 3.333 3.333 0 000-6.666zm5.338-3.205a1.2 1.2 0 110 2.4 1.2 1.2 0 010-2.4z" clip-rule="evenodd"/></svg>';
    container.appendChild(igBtn);
  }

  const encodedMsg = waMessage ? `?text=${encodeURIComponent(waMessage)}` : '';
  const waLink = `https://wa.me/${waNumber}${encodedMsg}`;

  const waBtn = document.createElement('a');
  waBtn.href = waLink;
  waBtn.target = "_blank";
  waBtn.rel = "noopener noreferrer";
  waBtn.setAttribute('aria-label', 'WhatsApp ile iletişime geçin');
  waBtn.className = "bg-[#25D366] text-white p-3.5 rounded-full shadow-lg hover:scale-110 transition-transform flex items-center justify-center";
  waBtn.innerHTML = '<svg class="w-7 h-7" fill="currentColor" viewBox="0 0 24 24"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>';
  container.appendChild(waBtn);

  document.body.appendChild(container);
}

// --- MOBİL MENÜ ---
function initMobileMenu() {
  const menuBtn = document.querySelector('[data-collapse-toggle="navbar-default"]');
  const mobileMenu = document.getElementById('navbar-default');
  if (menuBtn && mobileMenu) {
    menuBtn.addEventListener('click', () => {
      const isHidden = mobileMenu.classList.toggle('hidden');
      menuBtn.setAttribute('aria-expanded', String(!isHidden));
    });

    // Menü linkine tıklandığında mobil menüyü kapat
    mobileMenu.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        if (!mobileMenu.classList.contains('hidden')) {
          mobileMenu.classList.add('hidden');
          menuBtn.setAttribute('aria-expanded', 'false');
        }
      });
    });
  }
}

// --- GA4 DÖNÜŞÜM TAKİBİ ---
function trackEvent(eventName, params = {}) {
  if (typeof window.gtag === 'function') {
    window.gtag('event', eventName, params);
  }
}

function initConversionTracking() {
  document.addEventListener('click', (event) => {
    const link = event.target.closest('a[href]');
    if (!link) return;
    const href = link.getAttribute('href') || '';

    if (href.startsWith('tel:')) {
      trackEvent('phone_click', { event_category: 'contact', link_url: href });
    } else if (href.includes('wa.me')) {
      trackEvent('whatsapp_click', { event_category: 'contact', link_url: href });
    } else if (href.startsWith('mailto:')) {
      trackEvent('email_click', { event_category: 'contact' });
    } else if (href.includes('google.com/maps') || href.includes('maps.google.com')) {
      trackEvent('maps_click', { event_category: 'contact', link_url: href });
    }
  });
}

// --- BAŞLAT ---
document.addEventListener('DOMContentLoaded', () => {
  initMobileMenu();
  initConversionTracking();
  updateElement('current-year', new Date().getFullYear());

  if (!isHomePage) {
    addFloatingButtons(DEFAULT_WA_NUMBER, DEFAULT_IG_LINK, DEFAULT_WA_MESSAGE);
    return;
  }

  updateLangUI(currentLang);

  if (currentLang === 'en' || currentLang === 'ru') {
    loadContent();
  } else {
    // TR varsayılan içerik HTML içinde pre-render edildiğinden tekrar fetch / harita reload yapma
    addFloatingButtons(DEFAULT_WA_NUMBER, DEFAULT_IG_LINK, DEFAULT_WA_MESSAGE);
  }
});
