import { createIcon, animate, type KubaiController } from 'kubai-icons';
import * as layered from 'kubai-icons';
import * as duo from 'kubai-icons/duotone';
import * as line from 'kubai-icons/line';
import './kubai-icons.css';

const styles = [
  [
    layered.Folder, layered.Mail, layered.Calendar, layered.Lock, layered.Settings,
    layered.Trash, layered.Bell, layered.Camera, layered.Bookmark, layered.AlarmClock,
    layered.Notebook, layered.Compass, layered.Download, layered.CloudUpload, layered.Gift,
    layered.Package, layered.Heart, layered.Lightbulb, layered.Key, layered.Smartphone,
  ],
  [
    duo.Folder, duo.Mail, duo.Calendar, duo.Lock, duo.Settings,
    duo.Trash, duo.Bell, duo.Camera, duo.Bookmark, duo.AlarmClock,
    duo.Notebook, duo.Compass, duo.Download, duo.CloudUpload, duo.Gift,
    duo.Package, duo.Heart, duo.Lightbulb, duo.Key, duo.Smartphone,
  ],
  [
    line.Folder, line.Mail, line.Calendar, line.Lock, line.Settings,
    line.Trash, line.Bell, line.Camera, line.Bookmark, line.AlarmClock,
    line.Notebook, line.Compass, line.Download, line.CloudUpload, line.Gift,
    line.Package, line.Heart, line.Lightbulb, line.Key, line.Smartphone,
  ],
];
const colors = ['#5393ff','#6366f1','#ec4899','#f97316','#22c55e',
                '#06b6d4','#8b5cf6','#f43f5e','#14b8a6','#0284c7'];

const stagger = [0, 28, 52, 74, 94, 112, 128, 142];

class KubaiPreview extends HTMLElement {
  private static heldStyle?: number;
  private grid = document.createElement('span');
  private controllers: KubaiController[] = [];
  private touchTimers = new Set<number>();
  private styleIndex = 0;
  private paused = matchMedia('(prefers-reduced-motion: reduce)').matches;
  private timer?: number;
  private visible = false;
  private observer = new IntersectionObserver(([entry]) => {
    this.visible = entry.isIntersecting;
    this.schedule();
  });

  connectedCallback() {
    this.grid.className = 'kubai-grid';
    this.append(this.grid);
    const tools=this.closest('.workbench');
    const play=tools?.querySelector<HTMLButtonElement>('.kubai-play');
    const picker=tools?.querySelector('style-choice');
    if (play && picker) {
      this.dataset.detail='true';
      if (KubaiPreview.heldStyle !== undefined) this.paused = true;
      const updatePlayback=()=>{
        if (!this.paused) KubaiPreview.heldStyle = undefined;
        const label = this.paused ? '播放轮播' : '暂停轮播';
        play.dataset.tip = label;
        play.ariaLabel = label;
        play.dataset.paused=String(this.paused);
        this.schedule();
      };
      updatePlayback();
      play.onclick=()=>{this.paused=!this.paused;updatePlayback()};
      picker.onchange=()=>{
        this.paused=true;
        this.renderStyle(picker.selectedIndex);
        updatePlayback();
      };
    }
    // 打开详情时延续卡片当前的风格。
    const card = document.querySelector<KubaiPreview>('.art kubai-preview');
    this.renderStyle((tools && KubaiPreview.heldStyle) ?? card?.styleIndex ?? 0);
    this.dataset.ready = '';
    this.observer.observe(this);
    document.addEventListener('visibilitychange', this.schedule);
    document.addEventListener('toggle', this.schedule, true);
  }

  disconnectedCallback() {
    if (!this.closest('.art') && this.paused && this.dataset.detail) KubaiPreview.heldStyle = this.styleIndex;
    this.observer.disconnect();
    document.removeEventListener('visibilitychange', this.schedule);
    document.removeEventListener('toggle', this.schedule, true);
    window.clearInterval(this.timer);
    this.touchTimers.forEach(id => window.clearTimeout(id));
    this.touchTimers.clear();
    this.controllers.forEach(icon => icon.destroy());
  }

  private renderStyle(index: number) {
    this.styleIndex = index;
    const picker=this.closest('.workbench')?.querySelector('style-choice');
    if(picker) picker.selectedIndex=index;
    this.touchTimers.forEach(id => window.clearTimeout(id));
    this.touchTimers.clear();
    this.controllers.forEach(icon => icon.destroy());
    this.grid.replaceChildren();
    this.controllers = styles[index].map((icon, i) => {
      const tile = document.createElement('span');
      const svg = createIcon(icon, { size: 36, color: colors[i % colors.length], trigger: 'none' });
      const controller = animate(svg, icon);
      const delay = stagger[(i % 5) + Math.floor(i / 5)] ?? 142;
      svg.style.animationDelay = delay + 'ms';
      let touchResetTimer: number | undefined;
      tile.onpointerenter = (e) => {
        if (e.pointerType === 'touch') return;
        controller.hover(true);
      };
      tile.onpointerleave = (e) => {
        if (e.pointerType === 'touch') return;
        controller.hover(false);
      };
      if (this.dataset.detail) {
        tile.onpointerdown = (e) => {
          if (e.pointerType !== 'touch') return;
          if (touchResetTimer !== undefined) {
            window.clearTimeout(touchResetTimer);
            this.touchTimers.delete(touchResetTimer);
            touchResetTimer = undefined;
          }
          controller.hover(true);
        };
        tile.onpointerup = (e) => {
          if (e.pointerType !== 'touch') return;
          const timer = window.setTimeout(() => {
            this.touchTimers.delete(timer);
            touchResetTimer = undefined;
            controller.hover(false);
          }, 360);
          touchResetTimer = timer;
          this.touchTimers.add(timer);
        };
        tile.onpointercancel = (e) => {
          if (e.pointerType !== 'touch') return;
          if (touchResetTimer !== undefined) {
            window.clearTimeout(touchResetTimer);
            this.touchTimers.delete(touchResetTimer);
            touchResetTimer = undefined;
          }
          controller.hover(false);
        };
      } else {
        tile.onpointercancel = () => controller.hover(false);
      }
      tile.append(svg);
      this.grid.append(tile);
      return controller;
    });
  }

  private schedule = () => {
    window.clearInterval(this.timer);
    this.controllers.forEach(icon => icon.hover(false));
    if (this.paused || !this.visible || document.hidden ||
        (!this.closest('dialog') && document.querySelector('dialog[open]'))) return;

    // 按远近交错的顺序触发图标，每枚保持两个节拍。
    let tick = 0;
    this.timer = window.setInterval(() => {
      const n = this.controllers.length;
      const start = (tick * 9) % n;
      const end = ((tick + n - 2) * 9) % n;
      if (!this.grid.children[end].matches(':hover')) this.controllers[end].hover(false);
      if (tick < n) this.controllers[start].hover(true);
      if (++tick === n + 2) {
        tick = 0;
        if(!this.closest('.workbench')?.querySelector('.style-trigger[aria-expanded=true]')) this.renderStyle((this.styleIndex + 1) % styles.length);
      }
    }, 240);
  };
}

customElements.define('kubai-preview', KubaiPreview);
