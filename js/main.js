// 杜の間ryokan — ページの動き
// head 内のインラインスクリプトで <html> に .js を付けている。
// 演出用の CSS はそのクラスがあるときだけ効く。

const header = document.querySelector('.header');
const hero = document.querySelector('.hero');

/* ---------------------------------------------------------
   1. ヘッダーの切り替え
   ファーストビューがヘッダーの下に隠れたら .is-scrolled を付ける
   --------------------------------------------------------- */
function setupHeader() {
  if (!header || !hero) return;

  let observer;

  const observe = () => {
    observer?.disconnect();
    observer = new IntersectionObserver(
      ([entry]) => {
        header.classList.toggle('is-scrolled', !entry.isIntersecting);
      },
      // ヘッダーの高さぶん上を削り、ファーストビューの下端がヘッダーの下を通ったときに切り替える
      { rootMargin: `-${header.offsetHeight}px 0px 0px 0px` },
    );
    observer.observe(hero);
  };

  observe();

  // ブレイクポイントでヘッダーの高さが変わるので、そのとき監視し直す
  new ResizeObserver(observe).observe(header);
}

/* ---------------------------------------------------------
   2. 写真と地図のカラー化（一度だけ）
   --------------------------------------------------------- */
function setupColorize() {
  const targets = document.querySelectorAll('.js-colorize');
  if (!targets.length) return;

  const observer = new IntersectionObserver(
    (entries, obs) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('is-visible');
        obs.unobserve(entry.target);
      }
    },
    { threshold: 0.25 },
  );

  targets.forEach((target) => observer.observe(target));
}

/* ---------------------------------------------------------
   3. ハンバーガーメニュー（<dialog>）
   6. メニュー内のページ内リンクは、閉じてから移動する
   --------------------------------------------------------- */
function setupMenu() {
  const openButton = document.querySelector('[aria-controls="menu"]');
  const menu = document.getElementById('menu');
  if (!openButton || !(menu instanceof HTMLDialogElement)) return;

  const closeButton = menu.querySelector('.menu__close');
  let pendingHash = null;

  // ボタンには HTML の command 属性も付けてあり、JS がなくても開閉できる。
  // JS が動くときは先にここで開くので、command 属性の動作は何もしない
  openButton.addEventListener('click', () => {
    if (!menu.open) menu.showModal();
    openButton.setAttribute('aria-expanded', 'true');
  });

  closeButton?.addEventListener('click', () => menu.close());

  menu.addEventListener('click', (event) => {
    const link = event.target.closest('a[href^="#"]');
    if (!link) return;
    const hash = link.getAttribute('href');
    if (hash === '#') return; // ダミーリンクは何もしない

    event.preventDefault();
    pendingHash = hash;
    menu.close();
  });

  // 閉じるボタン・Esc・リンクのどれで閉じても、ここでまとめて後始末をする
  menu.addEventListener('close', () => {
    openButton.setAttribute('aria-expanded', 'false');
    openButton.focus({ preventScroll: true });

    if (pendingHash) {
      navigateTo(pendingHash);
      pendingHash = null;
    }
  });
}

// ページ内の移動。フラグメントの移動にすると、次の Tab の起点も移動先になる
function navigateTo(hash) {
  const target = document.getElementById(hash.slice(1));
  if (!target) return;

  if (location.hash === hash) {
    target.scrollIntoView();
  } else {
    location.hash = hash;
  }
}

/* ---------------------------------------------------------
   4. 言語切り替え
   --------------------------------------------------------- */
function setupLang() {
  const lang = document.querySelector('.lang');
  const toggle = lang?.querySelector('.lang__toggle');
  const list = lang?.querySelector('.lang__list');
  if (!toggle || !list) return;

  const setOpen = (open) => {
    toggle.setAttribute('aria-expanded', String(open));
    list.hidden = !open;
  };

  // JS がないときは一覧をそのまま見せ、JS があるときだけ閉じた状態から始める
  setOpen(false);

  toggle.addEventListener('click', () => {
    setOpen(toggle.getAttribute('aria-expanded') !== 'true');
  });

  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape' || list.hidden) return;
    const focusWasInside = lang.contains(document.activeElement);
    setOpen(false);
    if (focusWasInside) toggle.focus();
  });

  document.addEventListener('click', (event) => {
    if (!list.hidden && !lang.contains(event.target)) setOpen(false);
  });

  // Tab で一覧の外に出たら閉じる
  lang.addEventListener('focusout', (event) => {
    if (!lang.contains(event.relatedTarget)) setOpen(false);
  });
}

/* ---------------------------------------------------------
   5. 移動先のないリンク（href="#"）でページの先頭に飛ばないようにする
   --------------------------------------------------------- */
function setupDummyLinks() {
  document.addEventListener('click', (event) => {
    if (event.target.closest('a[href="#"]')) event.preventDefault();
  });
}

setupHeader();
setupColorize();
setupMenu();
setupLang();
setupDummyLinks();
