const koreanCopy = {
  body: '[한국어 본문 · 클라이언트 제공]',
  price: '₩[가격]',
  benefit: '[승인 효능 문구]',
  concerns: {
    aging: '건강한 노화 · 활력',
    immune: '면역 · 호흡기',
    women: '여성 건강 · 생애 주기',
    heart: '심혈관 · 대사',
    gut: '장 · 소화 · 구강',
    sleep: '마음 · 스트레스 · 수면',
    family: '가족 건강',
  },
};

function applyKoreanHomepage(market) {
  const { body, price, benefit, concerns } = koreanCopy;
  document.title = '베스타 | 엄마를 위해 만든 자연 건강 제품';
  document.querySelector('meta[name="description"]').content = '엄마를 위해 만든 자연 건강 제품.';

  // Headings and body placeholders come from the Korean launch reference.
  const text = {
    '.skip-link': '본문으로 이동',
    '.nav-button[data-preview="Contact us"]': '문의하기',
    '.header-shop-categories > .eyebrow, .menu-subheader h3': '고민별 쇼핑',
    '.header-featured > .eyebrow': '이 고민의 추천 제품',
    '.header-shop-shortcuts a span, .menu-concern-shortcuts a:first-child span': '베스트셀러',
    '.header-shop-shortcuts button span': '전체 제품',
    '.header-about > .eyebrow': '베스타 소개',
    '.header-about-card[href="#our-story"] h2, .footer-links a[href="#our-story"], .menu-drawer-link[href="#our-story"]': '브랜드 이야기',
    '.header-about-card[href="#our-story"] p, .hero-lead': body,
    '.header-about-card[href="#our-standard"] h2, .footer-links a[href="#our-standard"], .menu-drawer-link[href="#our-standard"]': '베스타 기준',
    '.header-about-card[href="#our-standard"] p': '직접 확인해 보세요.',
    '.header-about-card strong, .footer-links [data-preview="Where to buy"]': '구매처',
    '.header-about-card small': '공식몰 또는 쿠팡 · 네이버에서 구매하세요.',
    '.header-about-link[data-preview="FAQ"] strong, .footer-links [data-preview="FAQ"]': '자주 묻는 질문',
    '.header-about-link[data-preview="FAQ"] small': '쉽게 답해드려요',
    '.header-about-link[data-preview="Partners"] strong, .footer-links [data-preview="Partners"]': '파트너',
    '.header-about-link[data-preview="Partners"] small': '입점 문의',
    '.header-about-link[href="#newsletter"] strong': '레터',
    '.header-about-link[href="#newsletter"] small': '베스타 소식',
    '.hero-label-wide, .hero-label-mobile': '엄마를 위해 만든 자연 건강 제품',
    '#hero-title': '모두를 돌보는\n그녀를 위한 돌봄.',
    '.hero .button': '고민별 쇼핑',
    '.best-sellers .eyebrow': '베스트셀러',
    '#best-sellers-title': '가장 많이 선택한 제품',
    '.best-sellers .section-heading > p:last-child': body,
    '[data-concern="immune"]': concerns.immune,
    '[data-concern="women"]': '여성 건강',
    '[data-concern="heart"]': concerns.heart,
    '[data-concern="sleep"]': concerns.sleep,
    '.product-info h3 + p': market === 'KR' ? price : '[가격]',
    '.product-benefit': benefit,
    '.product-format': '식물성 캡슐 120정',
    '#magnesium .product-format': '캡슐 120정',
    '.concern-card-copy small': '[n]개 제품',
    '.shop-all .button': '전체 보기',
    '.proof .eyebrow': '직접 확인해 보세요',
    '#proof-title': '말보다 증거로 보여드립니다.',
    '#proof-label h3': '읽기 쉬운 라벨',
    '#proof-licence h3': '조회 가능한 허가 번호',
    '#proof-testing h3': '세 단계 품질 검사',
    '.proof-note p, .proof-bottom p': body,
    '.proof-bottom a': '확인 방법 보기',
    '.standard .eyebrow': '우리의 기준',
    '#standard-title': '베스타\n기준',
    '.standard-grid li:nth-child(1) h3': '그녀가 먼저입니다.',
    '.standard-grid li:nth-child(2) h3': '분명한 이유로 만듭니다.',
    '.standard-grid li:nth-child(3) h3': '더 높은 기준으로.',
    '.standard-grid li:nth-child(4) h3': '실제 일상에 맞게.',
    '.standard-grid p': body,
    '.standard-action': '자세히 보기',
    '.story .eyebrow': '베스타가 존재하는 이유',
    '#story-title': '건강한 가족은\n우연히 만들어지지 않습니다.',
    '.story-copy > p:not(.eyebrow)': body,
    '.story .button': '브랜드 이야기 읽기',
    '#reviews-title': market === 'KR' ? '한국 고객 후기' : '고객 후기',
    '.review-links > span': '후기 더 보기',
    '.translation-label': '한국어 원문의 영어 번역',
    '.review-note': market === 'KR'
      ? '쿠팡과 네이버의 한국어 원문과 영어 번역입니다.'
      : '쿠팡과 네이버 후기입니다. 원문을 볼 수 있습니다.',
    '.promotion-label': '신제품',
    '.promotion-description': body,
    '.promotion-actions .button': '슬립 포뮬러 보기',
    '.promotion-actions .text-link': '성분 보기',
    '.newsletter .eyebrow': '뉴스레터',
    '#newsletter-title, .footer-form > label': '조용한 시간의 편지',
    '.newsletter .section-heading > p:last-child, .signup-consent, .footer .disclaimer': body,
    '.newsletter .email-row label': '이메일 주소',
    '.newsletter .button': '구독하기',
    '.footer-brand p': '엄마를 위해 만든 자연 건강 제품.',
    '.footer-tagline': '그녀가 가족의 기반입니다.',
    '.footer-shop .eyebrow, .menu-drawer-group:first-child .eyebrow': '쇼핑',
    '.footer-links > div:nth-child(2) .eyebrow, .menu-drawer-group:nth-child(2) .eyebrow': '소개',
    '.footer-links > div:nth-child(3) .eyebrow': '도움말',
    '.footer-shop a[data-show-concern="all"], .menu-drawer-link[data-show-concern="all"], .menu-concern-shortcuts a:last-child span': '전체 제품 A–Z',
    '.footer-links [data-preview="Track your order"], .menu-drawer-link[data-preview="Track your order"]': '주문 조회',
    '.footer-links [data-preview="Shipping"]': '배송',
    '.footer-links [data-preview="Returns and refunds"]': '반품 및 환불',
    '.footer-links [data-preview="Contact"]': '문의하기',
    '.footer-shop .category-family small': '준비 중',
    '.footer-legal [data-preview="Privacy policy"]': '개인정보처리방침',
    '.footer-legal [data-preview="Terms of service"]': '이용약관',
    '.footer-legal [data-preview="Accessibility"]': '접근성',
    '.footer-legal [data-preview="Cookie preferences"]': '쿠키 설정',
    '#menu-title': '메뉴',
    '.menu-drawer-link[data-preview="Journal"]': '저널',
    '.menu-drawer-link[data-preview="Sign in"]': '로그인',
    '.menu-concern-list h4': '고민별 쇼핑',
    '.menu-preferences fieldset:first-child legend': '배송 국가',
    '.menu-preferences fieldset:nth-of-type(2) legend': '언어',
    '.menu-preferences [value="CA"] + span, .market-option [value="CA"] + span strong': '캐나다',
    '.menu-preferences [value="KR"] + span': '대한민국',
    '.menu-preferences [value="EN"] + span': '영어',
    '.menu-preferences > p': '상품과 구매처는 선택한 배송 국가에 따라 달라집니다.',
    '.menu-preferences > button': '적용',
    '#header-region-title, #market-title': '배송 국가',
    '.market-option [value="CA"] + span small': '영어 · CAD · Amazon',
    '.market-option [value="KR"] + span small': '한국어 · KRW · 쿠팡 · 네이버',
    '.market-option [value="KR"] + span strong': '대한민국',
    '.header-region-description, #market-dialog .market-form > p': '상품과 구매처는 선택한 배송 국가에 따라 달라집니다.',
    '.market-form button[type="submit"]': '배송 국가 변경',
    '#search-title, label[for="catalogue-search"]': '제품 검색',
    '#cart-title': '장바구니',
    '.cart-shipping [data-dialog="market-dialog"]': '배송지 변경',
    '#cart-empty-title': '장바구니가 비어 있습니다',
    '.cart-empty-copy p': '아직 담긴 상품이 없습니다. 제품을 둘러보거나 인기 상품부터 살펴보세요.',
    '.cart-empty-actions .button-primary': '고민별 쇼핑',
    '.cart-empty-actions .button-outline': '전체 제품 보기',
    '.cart-empty-marketplaces p': '평소 이용하는 쇼핑몰에서도 구매하실 수 있습니다.',
    '.cart-empty-marketplaces [data-preview="Coupang"]': '쿠팡에서 보기',
    '.cart-empty-marketplaces [data-preview="Naver"]': '네이버에서 보기',
    '.cart-empty-marketplaces span': '및',
    'label[for="cart-discount-code"]': '할인 코드',
    '.cart-discount button': '적용',
    '.cart-subtotal > span': '소계',
    '[data-cart-checkout]': '결제하기',
    '.cart-wallet': 'Shopify 간편 결제 버튼',
    '.cart-keep-looking': '쇼핑 계속하기',
    '[data-undo-cart]': '실행 취소',
    '.form-status': '이 미리보기에서는 구독을 신청할 수 없습니다.',
    '#preview-dialog > p': '이 미리보기에서는 이 페이지를 열 수 없습니다.',
  };
  for (const [selector, copy] of Object.entries(text)) {
    for (const element of document.querySelectorAll(selector)) element.textContent = copy;
  }

  const inlineText = {
    '.nav-button[data-panel="shop"]': '쇼핑',
    '.nav-button[data-panel="about"]': '소개',
    '[data-drawer-screen="concerns"]': '고민별 쇼핑',
    '.add-button': '장바구니에 담기',
    '.reorder': '재구매 시기 알림 받기',
  };
  for (const [selector, copy] of Object.entries(inlineText)) {
    for (const element of document.querySelectorAll(selector)) {
      const node = [...element.childNodes].find(child => child.nodeType === Node.TEXT_NODE && child.textContent.trim());
      if (node) node.textContent = copy;
    }
  }

  for (const [key, name] of Object.entries(concerns)) {
    const selector = `.header-concern[data-menu-concern="${key}"] span, .menu-concern.category-${key} span, .product-info .category-${key}, .footer-shop .category-${key}`;
    for (const element of document.querySelectorAll(selector)) {
      if (element.firstElementChild) element.firstChild.textContent = name + ' ';
      else element.textContent = name;
    }
  }

  const accessible = {
    '.brand, .footer-brand a': '베스타 홈',
    '.header-tools [data-dialog="search-dialog"]': '검색',
    '.header-tools .account-button': '계정',
    '.cart-close': '장바구니 닫기',
    '.cart-content': '장바구니 상품',
    '.menu-button': '메뉴',
    '.menu-drawer-close, .close-dialog': '닫기',
    '[data-drawer-screen="home"]': '메뉴로 돌아가기',
    '.filters, .menu-concern-list': '고민별 쇼핑',
    '.product-grid': '베스트셀러',
    '.desktop-nav, .drawer-menu': '주 메뉴',
    '.footer-links': '하단 메뉴',
    '.footer-form .button': '구독하기',
    '#footer-email': '이메일 주소',
    '[data-proof="label"]': '읽기 쉬운 라벨',
    '[data-proof="licence"]': '조회 가능한 허가 번호',
    '[data-proof="testing"]': '세 단계 품질 검사',
    '.proof-pins, .proof-dots': '라벨 확인',
    '.review-grid': '고객 후기',
    '.review-dots': '후기 선택',
    '[data-review="review-1"]': '후기 1 보기',
    '[data-review="review-2"]': '후기 2 보기',
    '[data-review="review-3"]': '후기 3 보기',
    '.product-image-button, .product-title-button': 'Policosanol 자세히 보기',
  };
  for (const [selector, name] of Object.entries(accessible)) {
    for (const element of document.querySelectorAll(selector)) element.setAttribute('aria-label', name);
  }
  for (const email of document.querySelectorAll('[type="email"]')) email.placeholder = '이메일 주소';
  document.querySelector('#catalogue-search').placeholder = '제품 검색';
  document.querySelector('#cart-discount-code').placeholder = '할인 코드 입력';
  for (const translation of document.querySelectorAll('.review-translation')) translation.lang = 'en';
  document.querySelector('.proof-bottle > img').alt = 'Policosanol 제품과 라벨';
  for (const card of document.querySelectorAll('.product-card')) {
    const product = card.querySelector('h3').textContent;
    card.querySelector('.product-visual > img').alt = `베스타 ${product} 제품`;
    card.querySelector('.add-button').setAttribute('aria-label', `${product} 장바구니에 담기`);
  }
}
