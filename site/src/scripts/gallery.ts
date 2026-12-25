import {StyleChoice} from './style-choice';
import {
  createIcons,
  Globe, Sun, Moon, Monitor, Search, ChevronDown, Pause, Play,
  Plus,
  Check,
  ArrowUpRight,
  Copy,
  ChevronLeft,
  ChevronRight,
  X,
} from 'lucide';

const icons = {
  Globe, Sun, Moon, Monitor, Search, ChevronDown, Pause, Play,
  Plus,
  Check,
  ArrowUpRight,
  Copy,
  ChevronLeft,
  ChevronRight,
  X,
};
createIcons({ icons, inTemplates: true });

const find = <T extends HTMLElement = HTMLElement>(selector: string) =>
  document.querySelector<T>(selector)!;
const search = find<HTMLInputElement>('input');
const detail = find<HTMLDialogElement>('#detail');
const selection = find<HTMLDialogElement>('#selection');
const cards = new Map(
  Array.from(document.querySelectorAll('article'), (card) => [card.dataset.id!, card]),
);
const picked = new Set<string>();
const filters = document.querySelectorAll<HTMLButtonElement>('[data-filter]');
let category = '';
let visible = [...cards.keys()];
let browsing: string[] = [];
let index = 0;

function filter() {
  const query = search.value.trim().toLowerCase();
  visible = [];
  for (const [id, card] of cards) {
    const groups = card.dataset.categories!;
    const text = [id, groups, card.textContent, card.querySelector('template')!.content.textContent].join(
      ' ',
    );
    card.hidden =
      Boolean(category && !groups.split(' ').includes(category)) || !text.toLowerCase().includes(query);
    if (!card.hidden) visible.push(id);
  }
  for (const button of filters) button.ariaPressed = String(button.dataset.filter === category);
  find('#empty').hidden = visible.length !== 0;
  scrollTo(0, 0);
}

search.oninput = filter;
for (const button of filters)
  button.onclick = () => {
    category = button.dataset.filter!;
    filter();
  };
find('#empty button').onclick = () => {
  search.value = category = '';
  filter();
};

function setPressed(button: HTMLButtonElement) {
  const id = button.dataset.pick!;
  const pressed = picked.has(id);
  const text = pressed ? '取消选择' : '选择参考';
  button.ariaPressed = String(pressed);
  button.ariaLabel = text + ' ' + cards.get(id)!.dataset.title;
  const label = button.querySelector('span');
  if (label) label.textContent = text;
}

function renderSelection() {
  find('#tray').hidden = !picked.size;
  find('#count').textContent = '已选 ' + picked.size;
  find('#citation').textContent = '$bowerbird ' + [...picked].join(' ');
  const thumbs = find('#thumbs');
  const picks = find('#picks');
  thumbs.replaceChildren();
  picks.replaceChildren();
  for (const id of picked) {
    const card = cards.get(id)!;
    const image = card.querySelector('img')!.cloneNode() as HTMLImageElement;
    if (thumbs.childElementCount < 3) thumbs.append(image.cloneNode());
    const row = document.createElement('div');
    row.className = 'pick row';
    const name = document.createElement('button');
    name.className = 'name';
    name.textContent = card.dataset.title!;
    name.dataset.open = id;
    const code = document.createElement('small');
    code.textContent = id;
    name.append(code);
    const remove = document.createElement('button');
    remove.className = 'square';
    remove.dataset.pick = id;
    remove.ariaLabel = '移除' + card.dataset.title;
    remove.append(find('#selection [data-close] svg').cloneNode(true));
    row.append(image, name, remove);
    picks.append(row);
  }
  if (!picked.size) selection.close();
}

function showEntry(next: number) {
  index = (next + browsing.length) % browsing.length;
  const template = cards.get(browsing[index])!.querySelector('template')!;
  const split = find('.split');
  split.replaceChildren(template.content.cloneNode(true));
  find('#steps').hidden = browsing.length === 1;
  find('#position').textContent = index + 1 + ' / ' + browsing.length;
  setPressed(find<HTMLButtonElement>('#detail [data-pick]'));
  for (const link of split.querySelectorAll('a')) {
    link.target = '_blank';
    link.rel = 'noreferrer';
    if (!/\.(mp4|webm)$/i.test(link.pathname)) continue;
    const player = document.createElement('video');
    player.src = link.href;
    player.controls = true;
    player.playsInline = true;
    player.preload = 'metadata';
    player.ariaLabel = link.textContent;
    link.after(player);
  }
  if (!detail.open) detail.showModal();
  split.scrollTop = 0;
  renderSettings();
}

find('#review').onclick = () => selection.showModal();
detail.onclose = () => find('.split').replaceChildren();
for (const dialog of [detail, selection]) {
  dialog.onclick = (event) => {
    if (event.target !== dialog) return;
    const r = dialog.getBoundingClientRect();
    if (
      event.clientX < r.left ||
      event.clientX > r.right ||
      event.clientY < r.top ||
      event.clientY > r.bottom
    )
      dialog.close();
  };
}

document.addEventListener('click', async (event) => {
  const button = (event.target as Element).closest('button');
  if (!button) return;
  const { open, pick, step } = button.dataset;
  if (open) {
    if(open==='shadcn-ui' && button.classList.contains('art')) root.dataset.scene = button.querySelector('iframe')?.dataset.slide || '0';
    browsing = selection.open ? [...picked] : visible;
    selection.close();
    showEntry(browsing.indexOf(open));
  } else if (step) {
    showEntry(index + Number(step));
  } else if (pick) {
    if (picked.has(pick)) picked.delete(pick);
    else picked.add(pick);
    document.querySelectorAll<HTMLButtonElement>('[data-pick]').forEach(setPressed);
    renderSelection();
  } else if (button.hasAttribute('data-close')) {
    button.closest('dialog')!.close();
  } else if (button.hasAttribute('data-copy')) {
    try {
      await navigator.clipboard.writeText(find('#citation').textContent!);
      const toast = find('#toast');
      (selection.open ? selection : document.body).append(toast);
      toast.textContent = '已复制引用，可粘贴到 Codex';
      setTimeout(() => {
        toast.textContent = '';
      }, 2100);
    } catch {
      if (!selection.open) selection.showModal();
      getSelection()?.selectAllChildren(find('#citation'));
    }
  }
});

document.addEventListener('keydown', (event) => {
  if ((event.target as Element).closest('.style-menu')) return;
  if ((event.target as Element).closest('.style-picker') && ['ArrowLeft','ArrowRight'].includes(event.key)){
    event.preventDefault();
    find<HTMLButtonElement>(event.key==='ArrowLeft'?'[data-shift="-1"]':'[data-shift="1"]').click();
    return;
  }
  if ((event.target as Element).closest('.workbench nav') && ['ArrowLeft','ArrowRight'].includes(event.key)){
    event.preventDefault();
    find<HTMLButtonElement>(event.key==='ArrowLeft'?'[data-dir="-1"]':'[data-dir="1"]').click();
    return;
  }
  if (
    detail.open &&
    ['ArrowLeft', 'ArrowRight'].includes(event.key) &&
    !(event.target instanceof HTMLVideoElement)
  ) {
    event.preventDefault();
    showEntry(index + (event.key === 'ArrowLeft' ? -1 : 1));
  }
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
    event.preventDefault();
    detail.close();
    selection.close();
    search.focus();
  }
});

const root = document.documentElement;
function renderSettings(){
  const scene=Number(root.dataset.scene||0);
  document.querySelectorAll<HTMLButtonElement>('[data-scene-index]').forEach((button,i)=>{
    button.ariaPressed=String(i===scene);
    if(i===scene)find('#scene-name').textContent=button.title;
  });
  const picker=detail.querySelector('style-choice');
  if(picker && detail.querySelector('[data-shadcn-preview]')) picker.value=root.dataset.shadcn || 'Nova';
  document.querySelectorAll<HTMLElement>('.palette [data-color]').forEach(b=>b.ariaPressed=String(b.dataset.color===(root.dataset.color || '1')));
}
new MutationObserver(renderSettings).observe(root,{attributes:true,attributeFilter:['data-color','data-shadcn','data-scene']});
detail.addEventListener('click',e=>{
  const b=(e.target as Element).closest('button');
  if(b?.dataset.dir){
    const count=detail.querySelectorAll('[data-scene-index]').length;
    root.dataset.scene=String((Number(root.dataset.scene||0)+Number(b.dataset.dir)+count)%count);
  }
  if(b?.dataset.shift){
    const picker=find<StyleChoice>('#detail style-choice');
    const n=picker.options.length;
    picker.selectedIndex=(picker.selectedIndex+Number(b.dataset.shift)+n)%n;
    picker.dispatchEvent(new Event('change',{bubbles:true}));
  }
  if(b?.dataset.sceneIndex)root.dataset.scene=b.dataset.sceneIndex;

  if (b?.dataset.color) root.dataset.color=b.dataset.color;
});
detail.addEventListener('change',event=>{
  if(event.target instanceof StyleChoice && detail.querySelector('[data-shadcn-preview]')) root.dataset.shadcn=event.target.value;
});
const initial=location.hash.slice(1);
if(cards.has(initial)) cards.get(initial)!.querySelector<HTMLButtonElement>('.art')!.click();
