// @vitest-environment jsdom
import React, { act } from 'react';
import { JSDOM } from 'jsdom';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { TFile } from 'obsidian';
import RookKanbanBoardPlugin, { BoardApp } from './main';
import { parseTaskTemplate } from './taskTemplate';

type Frontmatter = Record<string, any>;
function fixture(config?: Record<string, unknown>) {
  const notes = new Map<TFile, Frontmatter>();
  const listeners = new Map<string, Set<() => void>>();
  const events = {
    on: vi.fn((name: string, callback: () => void) => {
      if (!listeners.has(name)) listeners.set(name, new Set());
      listeners.get(name)!.add(callback);
      return { name, callback };
    }),
    offref: vi.fn(({ name, callback }: any) => listeners.get(name)?.delete(callback))
  };
  const adapter = {
    exists: vi.fn(async () => !!config),
    read: vi.fn(async () => JSON.stringify(config)),
    write: vi.fn(async () => {}),
    getResourcePath: vi.fn(() => 'app://vault-one/')
  };
  const app = {
    vault: {
      ...events, adapter, configDir: '.obsidian',
      getMarkdownFiles: () => [...notes.keys()],
      getAbstractFileByPath: (path: string) => [...notes.keys()].find((file) => file.path === path) ?? null,
      read: vi.fn(async () => '---\npriority: high\n---\nTemplate body'),
      create: vi.fn(async () => {}), delete: vi.fn(async () => {})
    },
    metadataCache: { ...events, getFileCache: (file: TFile) => ({ frontmatter: notes.get(file) }) },
    fileManager: { processFrontMatter: vi.fn(async (file: TFile, update: (fm: Frontmatter) => void) => update(notes.get(file)!)) },
    workspace: { getLeavesOfType: () => [], getLeaf: vi.fn(() => ({ openFile: vi.fn() })) }
  };
  const plugin = new RookKanbanBoardPlugin(app as never, { id: 'obsidian-kanban-board' } as never);
  function add(title: string, status: string, order = 1000, extra: Frontmatter = {}) {
    const file = Object.assign(new TFile(), { path: `Tasks/${title}.md`, basename: title, parent: { path: 'Tasks' } });
    notes.set(file, { status, board_order: order, touched: '2000-01-01', status_history: ['initial'], custom: 'keep', ...extra });
    return file;
  }
  return { plugin, app, adapter, notes, add, emit: (name: string) => listeners.get(name)?.forEach((callback) => callback()) };
}

let root: Root | undefined;
let host: HTMLDivElement;
beforeEach(() => {
  (globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;
  vi.stubGlobal('localStorage', new JSDOM('', { url: 'http://localhost' }).window.localStorage);
  host = document.createElement('div');
  document.body.append(host);
});
afterEach(async () => {
  if (root) await act(async () => root!.unmount());
  root = undefined;
  host.remove();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  vi.useRealTimers();
});
async function mount(plugin: RookKanbanBoardPlugin) {
  root = createRoot(host);
  await act(async () => root!.render(React.createElement(BoardApp, { plugin })));
}
function button(label: string) {
  const found = [...host.querySelectorAll('button')].find((el) => el.getAttribute('aria-label') === label || el.textContent?.includes(label));
  if (!found) throw new Error(`No button ${label}`);
  return found;
}
async function click(el: Element) { await act(async () => (el as HTMLElement).click()); }
async function drag(el: Element, type: string, x: number, y: number, path: string) {
  const event = new Event(type, { bubbles: true, cancelable: true });
  Object.assign(event, { clientX: x, clientY: y, dataTransfer: { setData: vi.fn(), getData: () => path, effectAllowed: '', dropEffect: '' } });
  await act(async () => { el.dispatchEvent(event); });
}
function rect(left: number, top: number, width = 100, height = 80) {
  return { left, top, width, height, right: left + width, bottom: top + height, x: left, y: top, toJSON: () => ({}) };
}

describe('Ongoing status configuration and Markdown operations', () => {
  it.each([undefined, false])('discovers vertical ongoing normally when flag is %s', async (flag) => {
    const f = fixture({ statuses: ['backlog'], ...(flag === undefined ? {} : { has_ongoing_row: flag }) });
    f.add('Long task', 'ongoing'); f.add('Unknown', 'custom');
    await f.plugin.loadStatuses(); await f.plugin.getTasks();
    expect(f.plugin.hasOngoingRow).toBe(false);
    expect(f.plugin.getColumnStatuses()).toEqual(['ongoing', 'custom', 'backlog']);
  });

  it('reserves ongoing only for the enabled row and retains opt-in through discovery, removal and saves', async () => {
    const f = fixture({ statuses: ['ongoing', 'backlog', 'done'], has_ongoing_row: true });
    f.add('Long task', 'ongoing'); f.add('Unknown', 'custom');
    await f.plugin.loadStatuses(); await f.plugin.getTasks();
    expect(f.plugin.getColumnStatuses()).toEqual(['custom', 'backlog', 'done']);
    await f.plugin.removeStatus('done'); await f.plugin.ensureStatusExists('blocked');
    for (const [, raw] of f.adapter.write.mock.calls as unknown as [string, string][]) {
      expect(JSON.parse(raw).has_ongoing_row).toBe(true);
    }
  });

  it('keeps true even if statuses require fallback, and does not discover ongoing into default destination', async () => {
    const f = fixture({ has_ongoing_row: true });
    f.add('Long task', 'ongoing');
    await f.plugin.loadStatuses(); await f.plugin.getTasks();
    expect(f.plugin.hasOngoingRow).toBe(true);
    expect(f.plugin.statuses).toEqual(['backlog', 'in_progress', 'done']);
    await f.plugin.createTask({ title: 'Default' });
    expect(parseTaskTemplate((f.app.vault.create.mock.calls[0] as unknown as [string, string])[1]).frontmatter.status).toBe('backlog');
  });

  it('keeps disabled configuration and normal defaults when no config exists', async () => {
    const f = fixture();
    await f.plugin.loadStatuses();
    expect(f.plugin.hasOngoingRow).toBe(false);
    const saved = JSON.parse((f.adapter.write.mock.calls[0] as unknown as [string, string])[1]);
    expect(saved).toEqual({ statuses: ['backlog', 'in_progress', 'done'], has_ongoing_row: false });
    f.plugin.statuses = ['ongoing', 'backlog'];
    f.plugin.hasOngoingRow = true;
    await f.plugin.createTask({ title: 'Default' });
    expect(parseTaskTemplate((f.app.vault.create.mock.calls[0] as unknown as [string, string])[1]).frontmatter.status).toBe('backlog');
  });

  it('creates ongoing using the same template and top order without a vertical column', async () => {
    const f = fixture({ statuses: ['backlog'], has_ongoing_row: true });
    f.add('Existing', 'ongoing', 2000);
    await f.plugin.loadStatuses();
    await f.plugin.createTask({ title: 'New', status: 'ongoing', tags: ['repeat'] });
    const parsed = parseTaskTemplate((f.app.vault.create.mock.calls[0] as unknown as [string, string])[1]);
    expect(parsed.frontmatter).toMatchObject({ status: 'ongoing', board_order: 1000, priority: 'high', tags: ['repeat'] });
    expect(parsed.body).toBe('Template body');
    expect(f.plugin.statuses).toEqual(['backlog']);
  });

  it('moves both ways with history/touched, and same-status reorder changes order only', async () => {
    const f = fixture({ statuses: ['backlog'], has_ongoing_row: true });
    const a = f.add('A', 'ongoing', 1000), b = f.add('B', 'ongoing', 2000), c = f.add('C', 'backlog');
    await f.plugin.loadStatuses();
    await f.plugin.moveTask(c, { status: 'ongoing', previousPath: a.path, nextPath: b.path });
    expect(f.notes.get(c)).toMatchObject({ status: 'ongoing', board_order: 1500, custom: 'keep' });
    expect(f.notes.get(c)!.status_history).toEqual(['initial', expect.stringMatching(/backlog -> ongoing$/)]);
    expect(f.notes.get(c)!.touched).not.toBe('2000-01-01');
    await f.plugin.moveTask(b, { status: 'ongoing', nextPath: a.path });
    expect(f.notes.get(b)).toMatchObject({ board_order: 0, touched: '2000-01-01', status_history: ['initial'] });
    await f.plugin.moveTask(c, { status: 'backlog' });
    expect(f.notes.get(c)!.status_history.at(-1)).toMatch(/ongoing -> backlog$/);
    expect(f.plugin.statuses).toEqual(['backlog']);
  });

  it('does not write metadata for a no-op ongoing reorder', async () => {
    const f = fixture({ statuses: ['backlog'], has_ongoing_row: true });
    const a = f.add('A', 'ongoing'), b = f.add('B', 'ongoing', 2000);
    await f.plugin.loadStatuses();
    await f.plugin.moveTask(a, { status: 'ongoing', nextPath: b.path });
    expect(f.app.fileManager.processFrontMatter).not.toHaveBeenCalled();
  });

  it('rebalances tight ongoing neighbors and normalizes missing order', async () => {
    const f = fixture({ statuses: ['backlog'], has_ongoing_row: true });
    const a = f.add('A', 'ongoing', 1), b = f.add('B', 'ongoing', 1.1), c = f.add('C', 'backlog');
    await f.plugin.loadStatuses();
    await f.plugin.moveTask(c, { status: 'ongoing', previousPath: a.path, nextPath: b.path });
    expect(f.notes.get(c)!.board_order).toBe(1500);
    f.notes.get(c)!.board_order = undefined;
    await f.plugin.getTasks();
    expect(f.notes.get(c)!.board_order).toBeTypeOf('number');
    expect(f.notes.get(a)!.status_history).toEqual(['initial']);
  });
});

describe('Ongoing disclosure storage', () => {
  it('starts closed and remembers via vault-local native helpers when available', () => {
    const f = fixture();
    const store = new Map();
    Object.assign(f.app, { loadLocalStorage: (key: string) => store.get(key), saveLocalStorage: (key: string, value: unknown) => store.set(key, value) });
    expect(f.plugin.loadOngoingExpanded()).toBe(false);
    f.plugin.saveOngoingExpanded(true);
    expect(f.plugin.loadOngoingExpanded()).toBe(true);
  });
  it('restores the 1.6 choice after upgrading, prefers native values, and falls back when helpers throw', () => {
    const f = fixture();
    f.plugin.saveOngoingExpanded(true);
    Object.assign(f.app, { loadLocalStorage: () => null, saveLocalStorage: () => { throw new Error('denied'); } });
    expect(f.plugin.loadOngoingExpanded()).toBe(true);
    Object.assign(f.app, { loadLocalStorage: () => false });
    expect(f.plugin.loadOngoingExpanded()).toBe(false);
    Object.assign(f.app, { loadLocalStorage: () => { throw new Error('denied'); } });
    f.plugin.saveOngoingExpanded(false);
    expect(f.plugin.loadOngoingExpanded()).toBe(false);
  });
  it('supports 1.6 fallback scoped to plugin and vault, and ignores storage failures', () => {
    const a = fixture(), b = fixture();
    b.adapter.getResourcePath.mockReturnValue('app://vault-two/');
    a.plugin.saveOngoingExpanded(true);
    expect(a.plugin.loadOngoingExpanded()).toBe(true);
    expect(b.plugin.loadOngoingExpanded()).toBe(false);
    vi.spyOn(Object.getPrototypeOf(localStorage), 'getItem').mockImplementation(() => { throw new Error('denied'); });
    vi.spyOn(Object.getPrototypeOf(localStorage), 'setItem').mockImplementation(() => { throw new Error('denied'); });
    expect(a.plugin.loadOngoingExpanded()).toBe(false);
    expect(() => a.plugin.saveOngoingExpanded(true)).not.toThrow();
  });
});

describe('Ongoing board interaction', () => {
  it('renders no hidden gap/duplicate column, remembers disclosure, filters count, and refreshes external edits', async () => {
    const f = fixture({ statuses: ['ongoing', 'backlog'], has_ongoing_row: true });
    const a = f.add('Alpha', 'ongoing', 1000, { tags: ['repeat'] }); f.add('Beta', 'ongoing', 2000);
    await f.plugin.loadStatuses(); await mount(f.plugin);
    expect(button('Ongoing (2)').getAttribute('aria-expanded')).toBe('false');
    expect(host.querySelector('.rook-board-ongoing')).toBeNull();
    expect(host.querySelectorAll('.rook-board-column')).toHaveLength(1);
    await click(button('Ongoing (2)'));
    expect(host.querySelectorAll('.rook-board-ongoing .rook-board-card')).toHaveLength(2);
    const tag = host.querySelector('select')!;
    await act(async () => { tag.value = 'repeat'; tag.dispatchEvent(new Event('change', { bubbles: true })); });
    expect(button('Ongoing (1)')).toBeTruthy();
    f.notes.get(a)!.status = 'backlog';
    await act(async () => f.emit('changed'));
    expect(button('Ongoing (0)')).toBeTruthy();
    expect(host.querySelector('.rook-board-ongoing .rook-board-empty')).not.toBeNull();
    await act(async () => root!.unmount()); root = undefined;
    await mount(f.plugin);
    expect(button('Ongoing (1)').getAttribute('aria-expanded')).toBe('true');
  });

  it('filters by text as well as tags and toggles even if persistence fails', async () => {
    const f = fixture({ statuses: ['backlog'], has_ongoing_row: true });
    f.add('Alpha', 'ongoing'); f.add('Beta', 'ongoing', 2000);
    await f.plugin.loadStatuses();
    vi.spyOn(Object.getPrototypeOf(localStorage), 'setItem').mockImplementation(() => { throw new Error('denied'); });
    await mount(f.plugin); await click(button('Ongoing (2)'));
    const input = host.querySelector('input')!;
    await act(async () => {
      Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value')!.set!.call(input, 'alpha');
      input.dispatchEvent(new Event('input', { bubbles: true }));
    });
    expect(button('Ongoing (1)')).toBeTruthy();
    expect(host.querySelector('.rook-board-ongoing .rook-board-card-title')!.textContent).toBe('Alpha');
    await click(button('Ongoing (1)'));
    expect(host.querySelector('.rook-board-ongoing')).toBeNull();
  });

  it('has no row/toggle when disabled and exposes ongoing in a vertical column', async () => {
    const f = fixture({ statuses: ['backlog'] });
    f.add('Alpha', 'ongoing');
    await f.plugin.loadStatuses(); await mount(f.plugin);
    expect(host.querySelector('.rook-board-ongoing-toggle')).toBeNull();
    expect(host.querySelector('.rook-board-ongoing')).toBeNull();
    expect(host.querySelectorAll('.rook-board-column')).toHaveLength(2);
    expect(host.querySelector('.rook-board-column .rook-board-card-title')!.textContent).toBe('Alpha');
  });

  it('shares creation/template, note opening and deletion actions', async () => {
    const f = fixture({ statuses: ['backlog'], has_ongoing_row: true });
    f.add('Alpha', 'ongoing');
    await f.plugin.loadStatuses(); await mount(f.plugin); await click(button('Ongoing (1)'));
    await click(button('Add ongoing card'));
    expect((host.querySelector('textarea') as HTMLTextAreaElement).value).toBe('Template body');
    expect(host.querySelector('.rook-board-modal-title')!.textContent).toBe('New ongoing task');
    await click(button('Cancel'));
    const card = host.querySelector('.rook-board-ongoing .rook-board-card')!;
    await act(async () => { card.dispatchEvent(new MouseEvent('dblclick', { bubbles: true })); });
    expect(f.app.workspace.getLeaf).toHaveBeenCalledWith(true);
    await click(button('Delete Alpha'));
    expect(f.app.vault.delete).toHaveBeenCalledOnce();
  });

  it('uses horizontal midpoints and indicators, excluding dragged/filtered cards; toolbar is not a target', async () => {
    const f = fixture({ statuses: ['backlog'], has_ongoing_row: true });
    const a = f.add('A', 'ongoing'), b = f.add('B', 'ongoing', 2000), c = f.add('C', 'backlog');
    await f.plugin.loadStatuses(); await mount(f.plugin); await click(button('Ongoing (2)'));
    const move = vi.spyOn(f.plugin, 'moveTask').mockResolvedValue();
    const row = host.querySelector('.rook-board-ongoing-body')!;
    const wrappers = row.querySelectorAll<HTMLElement>('.rook-board-card-wrap');
    wrappers.forEach((el, index) => { el.getBoundingClientRect = () => rect(index * 120, 100); });
    await drag(host.querySelector('.rook-board-column .rook-board-card')!, 'dragstart', 0, 0, c.path);
    await drag(row, 'dragover', 130, 999, c.path);
    expect(wrappers[1].classList.contains('is-drop-before')).toBe(true);
    await drag(row, 'drop', 130, 999, c.path);
    expect(move).toHaveBeenLastCalledWith(c, { status: 'ongoing', previousPath: a.path, nextPath: b.path });
    await drag(wrappers[0].firstElementChild!, 'dragstart', 0, 0, a.path);
    await drag(row, 'drop', 300, -999, a.path);
    expect(move).toHaveBeenLastCalledWith(a, { status: 'ongoing', previousPath: b.path });
    const calls = move.mock.calls.length;
    await drag(button('Ongoing (2)'), 'drop', 0, 0, a.path);
    expect(move).toHaveBeenCalledTimes(calls);
    const column = host.querySelector('.rook-board-column-body')!;
    column.querySelector<HTMLElement>('.rook-board-card-wrap')!.getBoundingClientRect = () => rect(0, 100);
    await drag(column, 'drop', 0, 0, a.path);
    expect(move).toHaveBeenLastCalledWith(a, { status: 'backlog', nextPath: c.path });
  });

  it('drops into an empty row and respects filtered visible neighbors', async () => {
    const f = fixture({ statuses: ['backlog'], has_ongoing_row: true });
    const c = f.add('C', 'backlog');
    await f.plugin.loadStatuses(); await mount(f.plugin); await click(button('Ongoing (0)'));
    const move = vi.spyOn(f.plugin, 'moveTask').mockResolvedValue();
    await drag(host.querySelector('.rook-board-ongoing-body')!, 'drop', 0, 0, c.path);
    expect(move).toHaveBeenLastCalledWith(c, { status: 'ongoing' });
    f.add('A', 'ongoing', 1000, { tags: ['show'] }); f.add('Hidden', 'ongoing', 2000); const b = f.add('B', 'ongoing', 3000, { tags: ['show'] });
    await act(async () => f.emit('changed'));
    const select = host.querySelector('select')!;
    await act(async () => { select.value = 'show'; select.dispatchEvent(new Event('change', { bubbles: true })); });
    await drag(host.querySelector('.rook-board-ongoing-body')!, 'drop', 999, 0, c.path);
    expect(move).toHaveBeenLastCalledWith(c, { status: 'ongoing', previousPath: b.path });
  });

  it('scrolls left, keeps scrolling across child boundaries, and never auto-scrolls ordinary columns', async () => {
    vi.useFakeTimers();
    const f = fixture({ statuses: ['backlog'], has_ongoing_row: true });
    const a = f.add('A', 'ongoing');
    await f.plugin.loadStatuses(); await mount(f.plugin); await click(button('Ongoing (1)'));
    const row = host.querySelector<HTMLElement>('.rook-board-ongoing-body')!;
    row.getBoundingClientRect = () => rect(0, 0, 300, 100);
    Object.defineProperties(row, { scrollWidth: { value: 700 }, clientWidth: { value: 300 } });
    row.scrollLeft = 300;
    await drag(row, 'dragover', 5, 50, a.path);
    const leave = new Event('dragleave', { bubbles: true });
    Object.assign(leave, { relatedTarget: row.firstElementChild });
    await act(async () => { row.dispatchEvent(leave); vi.advanceTimersByTime(64); });
    expect(row.scrollLeft).toBeLessThan(300);
    await click(button('Ongoing (1)'));
    const position = row.scrollLeft;
    await act(async () => { vi.advanceTimersByTime(64); });
    expect(row.scrollLeft).toBe(position);
    const column = host.querySelector('.rook-board-column-body')!;
    await drag(column, 'dragover', 295, 50, a.path);
    expect(vi.getTimerCount()).toBe(0);
  });

  it('edge-scrolls only the row, recomputes markers, and cancels on leave/drop/end/unmount', async () => {
    vi.useFakeTimers();
    const f = fixture({ statuses: ['backlog'], has_ongoing_row: true });
    const a = f.add('A', 'ongoing'); f.add('B', 'ongoing', 2000);
    await f.plugin.loadStatuses(); await mount(f.plugin); await click(button('Ongoing (2)'));
    const row = host.querySelector<HTMLElement>('.rook-board-ongoing-body')!;
    row.getBoundingClientRect = () => rect(0, 0, 300, 100);
    Object.defineProperties(row, { scrollWidth: { value: 700 }, clientWidth: { value: 300 } });
    const wrappers = row.querySelectorAll<HTMLElement>('.rook-board-card-wrap');
    wrappers.forEach((el, index) => { el.getBoundingClientRect = () => rect(index * 300 - row.scrollLeft, 0, 280); });
    for (const stop of ['dragleave', 'drop', 'dragend', 'unmount']) {
      row.scrollLeft = 0;
      await drag(wrappers[0].firstElementChild!, 'dragstart', 0, 0, a.path);
      await drag(row, 'dragover', 295, 50, a.path);
      await act(async () => { vi.advanceTimersByTime(350); });
      expect(row.scrollLeft).toBeGreaterThan(0);
      expect(wrappers[1].classList.contains('is-drop-after')).toBe(true);
      if (stop === 'unmount') { await act(async () => root!.unmount()); root = undefined; }
      else await drag(stop === 'dragend' ? wrappers[0].firstElementChild! : row, stop, 295, 50, a.path);
      const position = row.scrollLeft;
      await act(async () => { vi.advanceTimersByTime(100); });
      expect(row.scrollLeft).toBe(position);
    }
  });
});
