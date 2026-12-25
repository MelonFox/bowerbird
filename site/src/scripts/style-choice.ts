export class StyleChoice extends HTMLElement {
  get options() { return Array.from(this.querySelectorAll<HTMLButtonElement>('[role=option]')); }
  get selectedIndex() { return this.options.findIndex(option => option.ariaSelected === 'true'); }
  set selectedIndex(index: number) {
    const options = this.options;
    this.querySelector('span')!.textContent = options[index].textContent;
    options.forEach((option, i) => option.ariaSelected = String(i === index));
  }
  get value() { return this.options[this.selectedIndex].textContent!; }
  set value(name: string) { this.selectedIndex = this.options.findIndex(option => option.textContent === name); }

  connectedCallback() {
    const trigger = this.querySelector('button')!;
    const menu = this.querySelector<HTMLElement>('[role=listbox]')!;
    const options = this.options;
    const isOpen = () => menu.dataset.open === 'true';
    const toggle = (open: boolean) => {
      trigger.ariaExpanded = String(open);
      menu.dataset.open = String(open);
      menu.inert = !open;
      if (open) options[this.selectedIndex].focus({preventScroll:true});
    };
    this.onmousedown = event => { if (isOpen()) event.preventDefault(); };
    trigger.onclick = () => toggle(!isOpen());
    options.forEach((option, index) => {
      option.onclick = () => {
        this.selectedIndex = index;
        toggle(false);
        trigger.focus();
        this.dispatchEvent(new Event('change', {bubbles:true}));
      };
    });
    this.onkeydown = event => {
      const {key} = event;
      if (key === 'Escape' && isOpen()) {
        event.preventDefault();
        event.stopPropagation();
        toggle(false);
        trigger.focus();
      }
      if (!['ArrowDown','ArrowUp','Home','End'].includes(key)) return;
      event.preventDefault();
      if (!isOpen()) return toggle(true);
      const i = options.indexOf(event.target as HTMLButtonElement);
      const next = (i + (key === 'ArrowDown' ? 1 : -1) + options.length) % options.length;
      options[key === 'Home' ? 0 : key === 'End' ? options.length - 1 : next].focus();
    };
    this.addEventListener('focusout', event => {
      if (!this.contains(event.relatedTarget as Node)) toggle(false);
    });
  }
}
declare global {
  interface HTMLElementTagNameMap { 'style-choice': StyleChoice }
}
customElements.define('style-choice', StyleChoice);
