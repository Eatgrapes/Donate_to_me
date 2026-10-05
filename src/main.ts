import '@fontsource-variable/roboto-flex';
import './styles.css';
import alipayQr from '../Images/Alipay.jpg';
import wechatQr from '../Images/WeChat.png';

const payments = {
  alipay: { name: 'Alipay', image: alipayQr, filename: 'Eatgrapes-Alipay.jpg' },
  wechat: { name: 'WeChat', image: wechatQr, filename: 'Eatgrapes-WeChat.png' },
} as const;

type PaymentMethod = keyof typeof payments;

function requiredElement<T extends HTMLElement>(selector: string): T {
  const element = document.querySelector<T>(selector);
  if (!element) throw new Error(`Missing page element: ${selector}`);
  return element;
}

const tabs = Array.from(document.querySelectorAll<HTMLButtonElement>('.payment-tab'));
const panel = requiredElement<HTMLDivElement>('#payment-panel');
const image = requiredElement<HTMLImageElement>('#qr-image');
const scanLabel = requiredElement<HTMLSpanElement>('#scan-label');
const saveLink = requiredElement<HTMLAnchorElement>('#save-qr');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
let activePayment: PaymentMethod = 'alipay';
let panelAnimation: Animation | undefined;

function selectPayment(method: PaymentMethod, animate = true): void {
  const payment = payments[method];
  activePayment = method;

  for (const tab of tabs) {
    const selected = tab.dataset.payment === method;
    tab.setAttribute('aria-selected', String(selected));
    tab.tabIndex = selected ? 0 : -1;
  }

  panel.setAttribute('aria-labelledby', `tab-${method}`);
  image.src = payment.image;
  image.alt = `${payment.name} donation QR code`;
  scanLabel.textContent = `Scan with ${payment.name}`;
  saveLink.href = payment.image;
  saveLink.download = payment.filename;
  panelAnimation?.cancel();
  if (animate && !reducedMotion.matches) {
    panelAnimation = panel.animate(
      [{ opacity: 0.25, transform: 'translateY(5px)' }, { opacity: 1, transform: 'translateY(0)' }],
      { duration: 220, easing: 'cubic-bezier(0.2, 0, 0, 1)' },
    );
  }
}

for (const tab of tabs) {
  tab.addEventListener('click', (event) => {
    event.preventDefault();
    const method = tab.dataset.payment;
    if (method === 'alipay' || method === 'wechat') selectPayment(method);
  });

  tab.addEventListener('keydown', (event: KeyboardEvent) => {
    let nextTab: HTMLButtonElement | undefined;
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      const step = event.key === 'ArrowRight' ? 1 : -1;
      nextTab = tabs[(tabs.indexOf(tab) + step + tabs.length) % tabs.length];
    } else if (event.key === 'Home') {
      nextTab = tabs[0];
    } else if (event.key === 'End') {
      nextTab = tabs[tabs.length - 1];
    }

    const method = nextTab?.dataset.payment;
    if (nextTab && (method === 'alipay' || method === 'wechat')) {
      event.preventDefault();
      nextTab.focus();
      if (method !== activePayment) selectPayment(method);
    }
  });
}

selectPayment('alipay', false);
