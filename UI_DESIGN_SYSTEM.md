# UI/UX 디자인 시스템 가이드 (우리끼리 당근)

## 1. 프리미엄 테마 디자인 토큰

### 컬러 팔레트
- **Primary (Navy):** #1e3a8a, #1e40af, #1e293b
- **Gold:** #fbbf24, #f59e0b, #ffd700
- **Gray/White:** #f8fafc, #e5e7eb, #fff
- **Danger/Success:** #e63946, #2ecc40

### 폰트
- **프리미엄 폰트:** Pretendard, Montserrat, Noto Sans KR, Inter, sans-serif

### 그림자/라운드/그라데이션
- **Box Shadow:** premium, premium-lg
- **Border Radius:** 1.25rem (lg)
- **Gradient:** navy-gold, gold, premium

---

## 2. 글로벌 스타일 가이드
- Tailwind CSS + 커스텀 CSS(`src/styles/premium-theme.css`)
- 다크모드 지원: `dark:` 클래스, 전역 다크모드 토글
- 반응형: 모바일/태블릿/PC 대응, grid/flex 활용
- 접근성: aria-label, role, tabIndex, focus 스타일, 명도 대비

---

## 3. 주요 컴포넌트 사용법

### PremiumButton
- 프리미엄 버튼, 3가지 variant(primary, secondary, outline), 3가지 size(sm, md, lg)
- 예시:
  ```tsx
  <PremiumButton variant="primary" size="lg">확인</PremiumButton>
  <PremiumButton variant="secondary">취소</PremiumButton>
  <PremiumButton variant="outline" disabled>비활성</PremiumButton>
  ```

### PremiumCard
- 프리미엄 카드, hover 효과, padding(sm, md, lg) 옵션
- 예시:
  ```tsx
  <PremiumCard padding="lg">내용</PremiumCard>
  ```

### PremiumInput
- 프리미엄 입력폼, 에러/아이콘/disabled 지원
- 예시:
  ```tsx
  <PremiumInput placeholder="이메일" error={error} icon={<MailIcon />} />
  ```

### AppHeader/AppFooter
- 프리미엄 네비게이션/푸터, 다크모드/반응형 지원

### Modal
- Create/Join/ThankCard 등 모든 모달 프리미엄 스타일, 접근성 지원

---

## 4. 다크모드/반응형/접근성
- 전역 다크모드 토글(우측 하단)
- 모든 주요 컴포넌트에 `dark:` Tailwind 클래스 적용
- 모바일/태블릿 레이아웃: grid-cols, flex, px-4, sm:px-6, lg:px-8 등
- 키보드 네비게이션: tabIndex, focus:ring, role=button 등
- 명도 대비: 텍스트/배경/버튼 컬러 조합 최적화

---

## 5. 확장/커스텀 가이드
- 새로운 컴포넌트도 위 토큰/스타일/접근성 패턴을 따라 구현
- Tailwind config와 premium-theme.css 참고
- 디자인 시스템 유지보수: 이 문서에 추가/수정 기록

---

## 6. 참고 파일
- `tailwind.config.js`: 테마 확장, 다크모드 설정
- `src/styles/premium-theme.css`: 글로벌 커스텀 스타일
- 각 컴포넌트 폴더: 실제 구현 예시

---

> 본 가이드는 우리끼리 당근 프리미엄 UI/UX 일관성 유지를 위한 공식 문서입니다.
