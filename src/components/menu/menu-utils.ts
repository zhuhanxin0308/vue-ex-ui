import type { VNode } from 'vue';
import type { MenuItem, MenuMode } from './types';

const MENU_MODES = new Set<MenuMode>(['horizontal', 'vertical', 'inline']);

export function normalizeMenuMode(value: unknown): MenuMode {
  return MENU_MODES.has(value as MenuMode) ? (value as MenuMode) : 'vertical';
}

/** 清除空键、非字符串与重复项，同时保留调用方给出的顺序。 */
export function normalizeMenuKeys(value: unknown): string[] {
  if (!Array.isArray(value)) return [];

  const result: string[] = [];
  const seen = new Set<string>();
  for (const key of value) {
    if (typeof key !== 'string' || key.trim() === '' || seen.has(key)) continue;
    seen.add(key);
    result.push(key);
  }
  return result;
}

/**
 * 在渲染前校验递归菜单数据，阻止重复键、循环引用和不可访问的空标签。
 */
export function validateMenuItems(value: unknown): MenuItem[] {
  if (!Array.isArray(value)) throw new TypeError('Menu items 必须是数组');

  const keys = new Set<string>();
  const ancestors = new Set<MenuItem>();

  const visit = (items: unknown[]): void => {
    for (const candidate of items) {
      if (!candidate || typeof candidate !== 'object') {
        throw new TypeError('Menu item 必须是对象');
      }
      const item = candidate as MenuItem;
      if (typeof item.key !== 'string' || item.key.trim() === '') {
        throw new TypeError('Menu item key 必须是非空字符串');
      }
      if (ancestors.has(item)) {
        throw new TypeError(`Menu item "${item.key}" 存在循环 children 引用`);
      }
      if (keys.has(item.key)) {
        throw new TypeError(`Menu item key "${item.key}" 重复`);
      }

      keys.add(item.key);
      if (item.type !== undefined && !['item', 'group', 'divider'].includes(item.type)) {
        throw new TypeError(`Menu item "${item.key}" 的 type 无效`);
      }
      if (item.type === 'divider') {
        if (item.children?.length) {
          throw new TypeError(`Menu divider "${item.key}" 不能包含 children`);
        }
        continue;
      }
      if (typeof item.label !== 'string' || item.label.trim() === '') {
        throw new TypeError(`Menu item "${item.key}" 的 label 必须是非空字符串`);
      }
      if (
        item.type === 'group' &&
        (item.href !== undefined || item.target !== undefined || item.rel !== undefined)
      ) {
        throw new TypeError(`Menu group "${item.key}" 不能声明链接属性`);
      }
      if (item.children === undefined) continue;
      if (!Array.isArray(item.children)) {
        throw new TypeError(`Menu item "${item.key}" 的 children 必须是数组`);
      }
      if (item.children.length === 0) continue;
      if (item.href !== undefined || item.target !== undefined || item.rel !== undefined) {
        throw new TypeError(`Menu item "${item.key}" 不能同时声明 children 与链接属性`);
      }

      ancestors.add(item);
      visit(item.children);
      ancestors.delete(item);
    }
  };

  visit(value);
  return value as MenuItem[];
}

/** 沿数据树向上收集目标键的全部祖先 key，供祖先激活指示与搜索自动展开复用。 */
export function findMenuAncestorKeys(
  items: MenuItem[],
  targetKeys: string | ReadonlySet<string>
): Set<string> {
  const targets = typeof targetKeys === 'string' ? new Set([targetKeys]) : targetKeys;
  const result = new Set<string>();
  if (targets.size === 0) return result;

  const visit = (nodes: MenuItem[], chain: string[]): void => {
    for (const item of nodes) {
      if (targets.has(item.key)) {
        for (const ancestorKey of chain) result.add(ancestorKey);
      }
      if (item.children?.length) {
        chain.push(item.key);
        visit(item.children, chain);
        chain.pop();
      }
    }
  };

  visit(items, []);
  return result;
}

export function buildMenuItemMap(items: MenuItem[]): Map<string, MenuItem> {
  const result = new Map<string, MenuItem>();
  const visit = (nodes: MenuItem[]): void => {
    for (const item of nodes) {
      result.set(item.key, item);
      if (item.children?.length) visit(item.children);
    }
  };
  visit(items);
  return result;
}

/**
 * 构建数据驱动菜单中每个子菜单到最近祖先子菜单的父级映射（顶层为 null）。
 * group 仅承担视觉分组职责，不作为可折叠父级参与层级计算。
 */
export function buildMenuSubMenuParentMap(items: MenuItem[]): Map<string, string | null> {
  const result = new Map<string, string | null>();
  const visit = (nodes: MenuItem[], parentSubMenuKey: string | null): void => {
    for (const item of nodes) {
      if (item.type === 'divider') continue;
      if (item.type === 'group') {
        if (item.children?.length) visit(item.children, parentSubMenuKey);
        continue;
      }
      if (item.children?.length) {
        result.set(item.key, parentSubMenuKey);
        visit(item.children, item.key);
      }
    }
  };
  visit(items, null);
  return result;
}

/**
 * 手风琴模式下收敛展开键：按父层级仅保留唯一展开分支，并级联清理失活兄弟的子树键。
 * 传入 preferredKey 时优先保留其所在整条祖先路径；未注册节点按原样保留以避免过早误裁。
 */
export function normalizeAccordionKeys(
  keys: readonly string[],
  parentMap: ReadonlyMap<string, string | null>,
  preferredKey?: string
): string[] {
  const normalized = normalizeMenuKeys(keys);
  if (normalized.length <= 1) return normalized;

  const buildChain = (targetKey: string): Array<{ parent: string | null; key: string }> | null => {
    if (!parentMap.has(targetKey)) return null;
    const steps: Array<{ parent: string | null; key: string }> = [];
    const visited = new Set<string>();
    let current: string | null = targetKey;
    while (current && !visited.has(current)) {
      if (!parentMap.has(current)) break;
      visited.add(current);
      const parent: string | null = parentMap.get(current) ?? null;
      steps.push({ parent, key: current });
      current = parent;
    }
    if (current && visited.has(current)) {
      return [{ parent: null, key: targetKey }];
    }
    return steps.reverse();
  };

  const chosenByParent = new Map<string | null, string>();
  if (preferredKey && normalized.includes(preferredKey)) {
    const preferredChain = buildChain(preferredKey);
    if (preferredChain) {
      for (const step of preferredChain) {
        chosenByParent.set(step.parent, step.key);
      }
    }
  }

  const result: string[] = [];
  for (const key of normalized) {
    const chain = buildChain(key);
    if (!chain) {
      result.push(key);
      continue;
    }
    let hasConflict = false;
    for (const step of chain) {
      if (chosenByParent.has(step.parent) && chosenByParent.get(step.parent) !== step.key) {
        hasConflict = true;
        break;
      }
    }
    if (hasConflict) continue;
    for (const step of chain) {
      chosenByParent.set(step.parent, step.key);
    }
    result.push(key);
  }
  return result;
}

/** 搜索命中后保留完整节点，后代命中时只保留对应祖先链。 */
export function filterMenuItems(items: MenuItem[], query: string): MenuItem[] {
  const normalizedQuery = query.trim().toLocaleLowerCase();
  if (!normalizedQuery) return items;

  const result: MenuItem[] = [];
  for (const item of items) {
    if (item.type === 'divider') continue;
    const labelMatches = (item.label ?? '').toLocaleLowerCase().includes(normalizedQuery);
    if (item.type !== 'group' && labelMatches) {
      result.push(item);
      continue;
    }

    const children = item.children ? filterMenuItems(item.children, normalizedQuery) : undefined;
    if (children?.length) result.push({ ...item, children });
  }
  return result;
}

/** 收集搜索期间因后代命中而需要临时展开的子菜单 key，避免匹配结果藏在未展开分支中。 */
export function collectSearchExpandedKeys(items: MenuItem[], query: string): string[] {
  const normalizedQuery = query.trim().toLocaleLowerCase();
  if (!normalizedQuery) return [];

  const expanded = new Set<string>();
  const hasDescendantMatch = (nodes: MenuItem[]): boolean => {
    let anyMatch = false;
    for (const node of nodes) {
      if (node.type === 'divider') continue;
      const selfMatches =
        node.type !== 'group' && (node.label ?? '').toLocaleLowerCase().includes(normalizedQuery);
      const childMatches = node.children?.length ? hasDescendantMatch(node.children) : false;
      if (node.type !== 'group' && node.children?.length && childMatches) {
        expanded.add(node.key);
      }
      if (selfMatches || childMatches) anyMatch = true;
    }
    return anyMatch;
  };

  hasDescendantMatch(items);
  return Array.from(expanded);
}

const findDirectAction = (child: Element): HTMLElement[] => {
  if (child.classList.contains('ex-menu-item')) {
    const action = child.querySelector<HTMLElement>(
      ':scope > .ex-menu-item__action, :scope > .ex-tooltip > .ex-menu-item__action'
    );
    return action ? [action] : [];
  }
  if (child.classList.contains('ex-submenu')) {
    const title = child.querySelector<HTMLElement>(
      ':scope > .ex-submenu__title, :scope > .ex-dropdown > .ex-dropdown__trigger > .ex-submenu__title'
    );
    return title ? [title] : [];
  }
  if (child.classList.contains('ex-menu__group')) {
    const groupList = child.querySelector<HTMLElement>(':scope > .ex-menu__group-list');
    return groupList ? Array.from(groupList.children).flatMap(findDirectAction) : [];
  }
  return [];
};

/** 递归提取默认插槽中的纯文本，用于折叠态 Tooltip 与无图标缩略徽标。 */
export function extractMenuLabelText(nodes: unknown): string {
  if (typeof nodes === 'string' || typeof nodes === 'number') return String(nodes);
  if (!Array.isArray(nodes)) return '';
  let text = '';
  for (const node of nodes) {
    if (typeof node === 'string' || typeof node === 'number') {
      text += String(node);
    } else if (node && typeof node === 'object') {
      const children = (node as VNode).children;
      if (typeof children === 'string' || typeof children === 'number') {
        text += String(children);
      } else if (Array.isArray(children)) {
        text += extractMenuLabelText(children);
      }
    }
  }
  return text;
}

/** 取菜单标签的首个可见字符，避免折叠无图标项整段文字挤断。 */
export function getMenuMonogram(label: string): string {
  const trimmed = label.trim();
  if (!trimmed) return '';
  return Array.from(trimmed)[0] ?? '';
}

/** 获取当前 ul 的直接交互子项（含分组列表），不会误收集后代子菜单。 */
export function getDirectMenuActions(list: HTMLElement): HTMLElement[] {
  return Array.from(list.children)
    .flatMap(findDirectAction)
    .filter(
      (action): action is HTMLElement =>
        !action.hasAttribute('disabled') && action.getAttribute('aria-disabled') !== 'true'
    );
}

export type MenuFocusDirection = 'next' | 'previous' | 'first' | 'last';

/** 在当前菜单层级移动焦点并返回实际目标。 */
export function moveMenuFocus(
  current: HTMLElement,
  direction: MenuFocusDirection
): HTMLElement | null {
  const list = current.closest<HTMLElement>('ul[data-ex-menu-list]');
  if (!list) return null;
  const actions = getDirectMenuActions(list);
  const currentIndex = actions.indexOf(current);
  if (currentIndex < 0 || actions.length === 0) return null;

  const targetIndex =
    direction === 'first'
      ? 0
      : direction === 'last'
        ? actions.length - 1
        : direction === 'next'
          ? (currentIndex + 1) % actions.length
          : (currentIndex - 1 + actions.length) % actions.length;

  const target = actions[targetIndex] ?? null;
  target?.focus({ preventScroll: true });
  return target;
}
