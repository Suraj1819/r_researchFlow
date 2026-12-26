/* ==========================================================
   RESEARCH FLOW
   UNIVERSAL UI AGENT V2.3

   Features:
   - Dynamic page scanning
   - Contextual button understanding
   - Native form automation
   - Semantic technology selection
   - Multiple reviewed row actions
   - Validation detection
   - Workflow continuation
   - Privacy protection
   - Action verification
========================================================== */

const CONTROL_SELECTOR = [
  'button',
  'a[href]',
  'input',
  'textarea',
  'select',
  '[role="button"]',
  '[role="tab"]',
  '[role="checkbox"]',
].join(', ');

const EXCLUDED = [
  '[data-rf-chat-ui]',
  '[data-ai-private]',
  '[data-ai-ignore]',
  '[data-sonner-toaster]',
  '[hidden]',
  '[inert]',
  '[aria-hidden="true"]',
].join(', ');

const SENSITIVE =
  /password|passcode|passphrase|api[ _-]?key|access[ _-]?token|refresh[ _-]?token|secret|credential|\botp\b|verification[ _-]?code|one[ _-]?time[ _-]?code|pin[ _-]?code/i;

const HIGH_RISK =
  /delete|remove|clear|reset|submit|save|publish|send|invite|join|leave|logout|log out|sign out|approve|reject|decline|confirm|payment|pay|transfer|upload|download|finaliz|complete|archive|cancel|disable|enable|permission|password|account|हट|मिटा|भेज|जमा|सेव|डिलीट/i;

const MAX_CONTROLS = 90;
const MAX_TEXT = 3500;
const MAX_CONTROL_DATA = 10500;
const MAX_VALUE = 400;

/* ==========================================================
   TEXT UTILITIES
========================================================== */

const compact = (value, max = 140) =>
  String(value ?? '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, max);

function safeText(value, max = 140) {
  return compact(value, max * 2)
    .replace(
      /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi,
      '[email]'
    )
    .replace(
      /\b(?:\+?91[- ]?)?[6-9]\d{9}\b/g,
      '[phone]'
    )
    .replace(
      /\b\d{7,}\b/g,
      '[number]'
    )
    .replace(
      /\b[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\b/gi,
      '[id]'
    )
    .replace(
      /\b(?:eyJ[A-Za-z0-9_-]{20,}\.[A-Za-z0-9_-]{10,}|sk-[A-Za-z0-9_-]{16,})\S*/g,
      '[redacted]'
    )
    .slice(0, max);
}

/* ==========================================================
   ELEMENT VISIBILITY ENGINE
========================================================== */

function rendered(element) {
  if (!(element instanceof HTMLElement)) {
    return false;
  }

  if (!element.isConnected) {
    return false;
  }

  if (element.closest(EXCLUDED)) {
    return false;
  }

  if (!element.getClientRects().length) {
    return false;
  }

  if (
    typeof element.checkVisibility === 'function' &&
    !element.checkVisibility({
      checkOpacity: true,
      checkVisibilityCSS: true,
    })
  ) {
    return false;
  }

  const style = getComputedStyle(element);

  return (
    style.visibility !== 'hidden' &&
    style.display !== 'none' &&
    Number(style.opacity) !== 0
  );
}

/* ==========================================================
   ACCESSIBLE LABEL ENGINE
========================================================== */

function accessibleLabel(element) {
  const labelledBy = compact(
    element.getAttribute('aria-labelledby'),
    300
  )
    .split(' ')
    .filter(Boolean)
    .map(
      (id) =>
        document.getElementById(id)?.textContent || ''
    )
    .join(' ');

  const labels = Array.from(element.labels || [])
    .map(
      (label) =>
        label.innerText ||
        label.textContent ||
        ''
    )
    .join(' ');

  return compact(
    element.getAttribute('aria-label') ||
      labelledBy ||
      labels ||
      element.getAttribute('title') ||
      element.getAttribute('placeholder') ||
      (
        element.matches('button, a, [role]')
          ? element.innerText
          : ''
      ) ||
      element.getAttribute('name') ||
      '',
    140
  );
}

/* ==========================================================
   SMART CONTEXT ENGINE

   Understands repeated buttons:

   Add    -> Add · React · Frontend
   Edit   -> Edit · Project title
   Delete -> Delete · Project title
========================================================== */

const SHORT_ACTION =
  /^(?:[+＋]\s*)?(add|select|choose|edit|delete|remove|open|view|copy|copy project id|manage|details|assign|reassign|approve|reject|join|leave|accept|decline)$/i;

const ROW_ADD =
  /^(?:[+＋]\s*)?(add|select|choose)$/i;

export function nearbyItemLabel(
  element,
  label
) {
  if (
    !SHORT_ACTION.test(label) ||
    !element.parentElement
  ) {
    return '';
  }

  let parent = element.parentElement;

  for (
    let depth = 0;
    parent && depth < 5;
    depth++, parent = parent.parentElement
  ) {
    if (
      parent.matches(
        'main, body, form, [role="main"], [role="dialog"], nav'
      )
    ) {
      break;
    }

    if (
      !rendered(parent) ||
      parent.querySelector(
        '[data-ai-private], [data-ai-ignore], [data-ai-no-value], [data-rf-chat-ui]'
      )
    ) {
      continue;
    }

    const interactive = Array.from(
      parent.querySelectorAll(
        CONTROL_SELECTOR
      )
    ).filter(rendered);

    const duplicates = interactive.filter(
      (item) =>
        accessibleLabel(item).toLowerCase() ===
        label.toLowerCase()
    );

    if (
      interactive.length > 4 ||
      duplicates.length > 1
    ) {
      break;
    }

    const containsOtherInputs =
      interactive.some(
        (item) =>
          item !== element &&
          item.matches(
            'input, textarea, select'
          )
      );

    if (containsOtherInputs) {
      continue;
    }

    const raw = String(
      parent.innerText || ''
    ).trim();

    if (
      !raw ||
      raw.length > 240 ||
      SENSITIVE.test(raw)
    ) {
      continue;
    }

    const actionLabels = new Set(
      interactive.map(
        (item) =>
          accessibleLabel(item)
            .toLowerCase()
      )
    );

    let lines = raw
      .split(/\n+/)
      .map((line) => compact(line, 120))
      .filter(Boolean)
      .filter(
        (line) =>
          !actionLabels.has(
            line.toLowerCase()
          ) &&
          !actionLabels.has(
            line
              .replace(/^[+＋]\s*/, '')
              .toLowerCase()
          )
      );

    if (
      lines.length === 1 &&
      lines[0]
        .toLowerCase()
        .endsWith(
          ' ' + label.toLowerCase()
        )
    ) {
      lines = [
        lines[0]
          .slice(
            0,
            -(label.length + 1)
          )
          .trim(),
      ];
    }

    const value = safeText(
      lines.join(' · '),
      100
    );

    if (
      !value ||
      value.toLowerCase() ===
        label.toLowerCase() ||
      /^[+＋\s]+$/.test(value)
    ) {
      continue;
    }

    return value;
  }

  return '';
}

/* ==========================================================
   CONTROL CLASSIFICATION
========================================================== */

function classify(element) {
  if (!rendered(element)) {
    return null;
  }

  if (
    element.matches(
      ':disabled, [aria-disabled="true"]'
    )
  ) {
    return null;
  }

  const label = accessibleLabel(element);

  if (!label) {
    return null;
  }

  const identity = [
    label,
    element.getAttribute('name'),
    element.getAttribute('id'),
    element.getAttribute('autocomplete'),
    element.getAttribute('title'),
  ].join(' ');

  if (SENSITIVE.test(identity)) {
    return null;
  }

  let kind;

  /* --------------------------------------------------------
     NATIVE INPUT
  -------------------------------------------------------- */

  if (element instanceof HTMLInputElement) {
    const type = element.type.toLowerCase();

    if (
      [
        'hidden',
        'password',
        'file',
        'image',
        'color',
        'range',
      ].includes(type)
    ) {
      return null;
    }

    if (
      [
        'button',
        'submit',
        'reset',
      ].includes(type)
    ) {
      kind = 'click';
    } else if (
      [
        'checkbox',
        'radio',
      ].includes(type)
    ) {
      kind = 'check';
    } else {
      if (element.readOnly) {
        return null;
      }

      kind = 'fill';
    }

  /* --------------------------------------------------------
     TEXTAREA
  -------------------------------------------------------- */

  } else if (
    element instanceof HTMLTextAreaElement
  ) {
    if (element.readOnly) {
      return null;
    }

    kind = 'fill';

  /* --------------------------------------------------------
     SELECT
  -------------------------------------------------------- */

  } else if (
    element instanceof HTMLSelectElement
  ) {
    if (element.multiple) {
      return null;
    }

    kind = 'select';

  /* --------------------------------------------------------
     LINKS AND BUTTONS
  -------------------------------------------------------- */

  } else {
    if (
      element instanceof HTMLAnchorElement
    ) {
      if (
        element.hasAttribute('download') ||
        element.target === '_blank'
      ) {
        return null;
      }

      try {
        const target = new URL(
          element.href,
          location.href
        );

        if (
          target.origin !== location.origin ||
          !/^https?:$/.test(
            target.protocol
          )
        ) {
          return null;
        }
      } catch {
        return null;
      }
    }

    kind = 'click';
  }

  /* --------------------------------------------------------
     CONTEXTUAL ACTION LABEL
  -------------------------------------------------------- */

  const itemContext =
    kind === 'click'
      ? nearbyItemLabel(element, label)
      : '';

  const batchClick = Boolean(
    itemContext &&
      ROW_ADD.test(label) &&
      !(element instanceof HTMLAnchorElement) &&
      !element.matches(
        'button[type="submit"], input[type="submit"], button[type="reset"]'
      ) &&
      !(
        element instanceof HTMLButtonElement &&
        element.type === 'submit' &&
        element.form
      ) &&
      !HIGH_RISK.test(itemContext) &&
      !element.closest(
        '[role="dialog"], dialog, [data-ai-confirm]'
      )
  );

  return {
    kind,

    label: safeText(
      itemContext
        ? `${label} · ${itemContext}`
        : label
    ),

    rawLabel: label,

    itemContext,

    batchClick,

    fingerprint: [
      element.tagName,
      element.id,
      element.getAttribute('name'),
      element.getAttribute('role'),
      element.getAttribute('type'),
      element instanceof HTMLAnchorElement
        ? element.href
        : '',
    ].join('|'),
  };
}

/* ==========================================================
   SELECT OPTION EXTRACTION
========================================================== */

function optionsFor(select) {
  return Array.from(select.options)
    .filter(
      (option) =>
        !option.disabled &&
        !option.hidden &&
        !option.closest(
          'optgroup[disabled]'
        ) &&
        option.value !== ''
    )
    .slice(0, 30)
    .map((option) =>
      safeText(
        option.label || option.text,
        100
      )
    );
}

/* ==========================================================
   PRIVATE FORM DATA DETECTION
========================================================== */

const DRAFT_LABEL =
  /\b(title|description|summary|abstract|problem statement|objective|purpose|scope|caption|subject|goals?|overview|notes?|explanation)\b/i;

const PRIVATE_VALUE =
  /password|passcode|token|secret|credential|\botp\b|email|e-mail|phone|mobile|address|contact|registration|roll number|student id|account|bank|card number|aadhaar|aadhar|pan number|url|website|link|repository|github|date of birth|dob|\bname\b|(?:^|\W)pin(?:$|\W)/i;

const ERROR_SELECTOR = [
  '[role="alert"]',
  '[aria-live="assertive"]',
  '[data-error]',
  '[data-validation-error]',
  'p',
  'span',
  'small',
].join(', ');

/* ==========================================================
   DRAFT VALUE SANITIZATION
========================================================== */

function safeDraftValue(value) {
  const raw = String(
    value ?? ''
  ).trim();

  if (
    !raw ||
    SENSITIVE.test(raw) ||
    /https?:\/\/|\b(?:ghp_|github_pat_|AIza|sk-|Bearer\s|eyJ[A-Za-z0-9_-]{20})|-----BEGIN/i.test(
      raw
    )
  ) {
    return undefined;
  }

  const preview = compact(
    raw,
    MAX_VALUE
  );

  const redacted = safeText(
    preview,
    MAX_VALUE
  );

  if (preview !== redacted) {
    return undefined;
  }

  return redacted;
}

function isShareableDraft(
  element,
  info
) {
  const identity = [
    info.rawLabel,
    element.getAttribute('name'),
    element.getAttribute('id'),
    element.getAttribute('autocomplete'),
    element.getAttribute('type'),
  ].join(' ');

  return (
    info.kind === 'fill' &&

    !PRIVATE_VALUE.test(identity) &&

    !SENSITIVE.test(identity) &&

    !element.closest(
      '[data-ai-no-value]'
    ) &&

    (
      element instanceof HTMLTextAreaElement ||
      (
        element instanceof HTMLInputElement &&
        ['text', 'search'].includes(
          element.type
        )
      )
    ) &&

    (
      DRAFT_LABEL.test(info.rawLabel) ||
      element.getAttribute(
        'data-ai-share-value'
      ) === 'true'
    )
  );
}

/* ==========================================================
   INPUT HELP TEXT
========================================================== */

function describedText(element) {
  const ids = [
    element.getAttribute(
      'aria-describedby'
    ),

    element.getAttribute(
      'aria-errormessage'
    ),
  ]
    .filter(Boolean)
    .join(' ')
    .split(/\s+/)
    .filter(Boolean);

  return ids
    .map(
      (id) =>
        document.getElementById(id)
    )
    .filter(
      (node) =>
        node && rendered(node)
    )
    .map(
      (node) =>
        safeText(
          node.innerText ||
          node.textContent,
          180
        )
    )
    .filter(
      (text) =>
        text && !SENSITIVE.test(text)
    )
    .slice(0, 3)
    .join(' ')
    .slice(0, 250);
}

/* ==========================================================
   FORM FIELD CONTEXT
========================================================== */

export function formFieldContext(
  element,
  info,
  shareDraftValues = false
) {
  if (info.kind === 'click') {
    return {};
  }

  const result = {};

  const required =
    element.required ||
    element.getAttribute(
      'aria-required'
    ) === 'true' ||
    /[*＊]\s*$/.test(info.rawLabel);

  if (required) {
    result.required = true;
  }

  /* Empty state */

  if (info.kind === 'check') {
    result.empty = !element.checked;
  } else {
    result.empty =
      String(
        element.value ?? ''
      ).trim() === '';
  }

  /* Input length constraints */

  if (info.kind === 'fill') {
    if (element.minLength >= 0) {
      result.minLength = Math.min(
        element.minLength,
        100000
      );
    }

    if (element.maxLength >= 0) {
      result.maxLength = Math.min(
        element.maxLength,
        100000
      );
    }

    /* Optional draft sharing */

    if (
      shareDraftValues &&
      isShareableDraft(element, info)
    ) {
      const value = safeDraftValue(
        element.value
      );

      if (value !== undefined) {
        result.currentValue = value;
      }
    }
  }

  /* Current dropdown value */

  if (
    info.kind === 'select' &&
    !result.empty
  ) {
    const selected =
      element.options?.[
        element.selectedIndex
      ];

    if (
      shareDraftValues &&
      selected &&
      /\b(type|category|status|priority|visibility)\b/i.test(
        info.rawLabel
      ) &&
      !PRIVATE_VALUE.test(
        info.rawLabel
      )
    ) {
      const value = safeDraftValue(
        selected.label ||
        selected.text
      );

      if (value !== undefined) {
        result.currentOption =
          value.slice(0, 100);
      }
    }
  }

  /* Validation state */

  const invalid =
    element.getAttribute(
      'aria-invalid'
    ) === 'true' ||
    element.validity?.valid === false;

  if (invalid) {
    result.invalid = true;
  }

  const hint = describedText(element);

  if (hint) {
    result.hint = hint;
  }

  if (
    invalid &&
    element.validationMessage
  ) {
    result.validationMessage =
      safeText(
        element.validationMessage,
        180
      );
  }

  return result;
}

/* ==========================================================
   VALIDATION MESSAGE SCANNER
========================================================== */

function visibleValidation(scope) {
  const messages = [];

  for (
    const node of scope.querySelectorAll(
      ERROR_SELECTOR
    )
  ) {
    if (
      !rendered(node) ||
      node.querySelector(
        'input,textarea,select,button'
      ) ||
      node.closest(
        'button, a[href], [contenteditable="true"]'
      )
    ) {
      continue;
    }

    const cls =
      typeof node.className === 'string'
        ? node.className
        : '';

    const marked =
      node.matches(
        '[role="alert"], [aria-live="assertive"], [data-error], [data-validation-error]'
      ) ||
      /(?:^|\s)(?:dark:)?text-(?:red|rose|destructive)(?:[-\s]|$)/.test(
        cls
      );

    if (!marked) {
      continue;
    }

    const raw = String(
      node.innerText ||
      node.textContent ||
      ''
    ).trim();

    if (
      !raw ||
      raw.length > 220 ||
      SENSITIVE.test(raw)
    ) {
      continue;
    }

    const text = safeText(
      raw,
      180
    );

    if (!messages.includes(text)) {
      messages.push(text);
    }

    if (messages.length >= 10) {
      break;
    }
  }

  return messages;
}

/* ==========================================================
   UNIVERSAL WORKSPACE SCANNER
========================================================== */

export function captureWorkspaceUi({
  shareDraftValues = false,
} = {}) {
  if (typeof document === 'undefined') {
    return null;
  }

  const root =
    document.getElementById('root') ||
    document.body;

  const page =
    root.querySelector(
      'main, [role="main"]'
    ) || root;

  const nodes = new Map();

  const controls = [];

  let controlsSize = 0;

  let ordered = [
    ...page.querySelectorAll(
      CONTROL_SELECTOR
    ),

    ...root.querySelectorAll(
      CONTROL_SELECTOR
    ),
  ];

  /* Portal-based dialogs */

  for (
    const dialog of document.querySelectorAll(
      '[role="dialog"], dialog[open]'
    )
  ) {
    if (rendered(dialog)) {
      ordered.unshift(
        ...dialog.querySelectorAll(
          CONTROL_SELECTOR
        )
      );
    }
  }

  /* Active modal detection */

  const modals = Array.from(
    document.querySelectorAll(
      '[role="dialog"][aria-modal="true"], dialog[open]'
    )
  ).filter(rendered);

  if (modals.length) {
    ordered = Array.from(
      modals
        .at(-1)
        .querySelectorAll(
          CONTROL_SELECTOR
        )
    );
  }

  /* --------------------------------------------------------
     CONTROL COLLECTION
  -------------------------------------------------------- */

  for (const element of new Set(ordered)) {
    if (
      controls.length >= MAX_CONTROLS
    ) {
      break;
    }

    const info = classify(element);

    if (!info) {
      continue;
    }

    const id =
      `c${controls.length + 1}`;

    const control = {
      id,

      kind: info.kind,

      label: info.label,
    };

    if (info.batchClick) {
      control.batchClick = true;
    }

    if (info.kind === 'select') {
      control.options =
        optionsFor(element);
    }

    if (info.kind === 'check') {
      control.checked =
        element.checked;
    }

    if (
      info.kind === 'fill' &&
      element instanceof HTMLInputElement
    ) {
      control.inputType = compact(
        element.type,
        25
      );
    }

    Object.assign(
      control,

      formFieldContext(
        element,
        info,
        shareDraftValues
      )
    );

    const controlSize =
      JSON.stringify(control).length + 1;

    if (
      controlsSize + controlSize >
      MAX_CONTROL_DATA
    ) {
      continue;
    }

    controlsSize += controlSize;

    nodes.set(id, {
      element,
      info,
      control,
    });

    controls.push(control);
  }

  /* --------------------------------------------------------
     PAGE CONTENT SCANNER
  -------------------------------------------------------- */

  const chunks = [];

  let size = 0;

  const contentSelector = [
    'h1',
    'h2',
    'h3',
    'h4',
    'h5',
    'h6',
    '[role="heading"]',
    'p',
    'li',
    'th',
    'td',
    'dt',
    'dd',
  ].join(', ');

  for (
    const element of page.querySelectorAll(
      contentSelector
    )
  ) {
    if (
      !rendered(element) ||
      element.closest(
        'button, a[href], label, form'
      )
    ) {
      continue;
    }

    if (
      element.querySelector(
        'input, textarea, select'
      ) ||
      element.closest(
        '[contenteditable="true"]'
      )
    ) {
      continue;
    }

    const content = safeText(
      element.innerText,
      180
    );

    if (
      !content ||
      SENSITIVE.test(content) ||
      chunks.includes(content)
    ) {
      continue;
    }

    if (
      size + content.length + 1 >
      MAX_TEXT
    ) {
      break;
    }

    chunks.push(content);

    size += content.length + 1;
  }

  /* --------------------------------------------------------
     SNAPSHOT GENERATION
  -------------------------------------------------------- */

  const snapshotId =
    window.crypto?.randomUUID?.() ||
    `ui-${Date.now()}-${Math.random()
      .toString(36)
      .slice(2)}`;

  const snapshot = {
    snapshotId,

    path: location.pathname.slice(
      0,
      250
    ),

    title: safeText(
      document.title,
      140
    ),

    text: chunks.join('\n'),

    controls,

    validation: visibleValidation(
      modals.at(-1) || page
    ),
  };

  /* Payload optimization */

  while (
    JSON.stringify(snapshot).length > 15000 &&
    snapshot.text.length
  ) {
    snapshot.text = snapshot.text.slice(
      0,

      Math.max(
        0,
        snapshot.text.length - 250
      )
    );
  }

  while (
    JSON.stringify(snapshot).length > 15000 &&
    snapshot.validation.length
  ) {
    snapshot.validation.pop();
  }

  return {
    snapshot,

    nodes,

    shareDraftValues,

    locationKey:
      location.pathname +
      location.search +
      location.hash,

    takenAt: Date.now(),
  };
}

/* ==========================================================
   SNAPSHOT VALIDATION
========================================================== */

function assertSnapshot(
  context,
  action
) {
  if (
    !context ||
    action?.type !== 'ui_action' ||
    context.snapshot.snapshotId !==
      action.snapshotId ||
    !Array.isArray(action.steps) ||
    action.steps.length < 1 ||
    action.steps.length > 6
  ) {
    throw new Error(
      'The action plan does not match this page.'
    );
  }

  if (
    Date.now() - context.takenAt >
    5 * 60 * 1000
  ) {
    throw new Error(
      'The page snapshot expired. Ask again.'
    );
  }

  const currentLocation =
    location.pathname +
    location.search +
    location.hash;

  if (
    context.locationKey !==
    currentLocation
  ) {
    throw new Error(
      'The page changed. Ask again on the current page.'
    );
  }
}

/* ==========================================================
   LIVE CONTROL VERIFICATION
========================================================== */

function validatedTarget(
  context,
  step
) {
  const item =
    context.nodes.get(step?.id);

  if (
    !item ||
    step.kind !== item.info.kind
  ) {
    throw new Error(
      'This control is not in the approved page snapshot.'
    );
  }

  const current =
    classify(item.element);

  if (
    !current ||
    current.kind !== item.info.kind ||
    current.rawLabel !== item.info.rawLabel ||
    (current.itemContext || '') !==
      (item.info.itemContext || '') ||
    current.fingerprint !==
      item.info.fingerprint
  ) {
    throw new Error(
      `“${item.control.label}” changed or is no longer available. Ask again.`
    );
  }

  const modals = Array.from(
    document.querySelectorAll(
      '[role="dialog"][aria-modal="true"], dialog[open]'
    )
  ).filter(rendered);

  if (
    modals.length &&
    !modals.at(-1).contains(
      item.element
    )
  ) {
    throw new Error(
      'A modal opened. Review the current page.'
    );
  }

  return item;
}

/* ==========================================================
   REVIEWABLE ACTION PREVIEW
========================================================== */

export function describeUiPlan(
  context,
  action
) {
  assertSnapshot(
    context,
    action
  );

  const unique = new Set();

  return action.steps.map(
    (step, index) => {
      if (unique.has(step.id)) {
        throw new Error(
          'A control cannot be used twice in one plan.'
        );
      }

      unique.add(step.id);

      const { control, info } =
        validatedTarget(
          context,
          step
        );

      if (
        step.kind === 'click' &&
        index !== action.steps.length - 1 &&
        !info.batchClick
      ) {
        throw new Error(
          'Only contextual Add/Select/Choose row actions can precede another action.'
        );
      }

      if (
        step.kind === 'fill' &&
        (
          typeof step.value !== 'string' ||
          step.value.length > 1000
        )
      ) {
        throw new Error(
          'Invalid field value.'
        );
      }

      if (
        step.kind === 'select' &&
        !control.options?.includes(
          step.value
        )
      ) {
        throw new Error(
          'The requested option is unavailable.'
        );
      }

      if (
        step.kind === 'check' &&
        typeof step.checked !== 'boolean'
      ) {
        throw new Error(
          'Invalid checkbox value.'
        );
      }

      return {
        id: step.id,

        kind: step.kind,

        label: control.label,

        value:
          step.kind === 'fill' ||
          step.kind === 'select'
            ? step.value
            : step.kind === 'check'
              ? (
                  step.checked
                    ? 'Checked'
                    : 'Unchecked'
                )
              : undefined,
      };
    }
  );
}

/* ==========================================================
   NATIVE REACT INPUT SETTER
========================================================== */

function writeNative(
  element,
  value,
  prototype,
  property
) {
  const setter =
    Object.getOwnPropertyDescriptor(
      prototype,
      property
    )?.set;

  if (!setter) {
    throw new Error(
      'This control cannot be filled automatically.'
    );
  }

  setter.call(
    element,
    value
  );

  element.dispatchEvent(
    new Event('input', {
      bubbles: true,
      composed: true,
    })
  );

  element.dispatchEvent(
    new Event('change', {
      bubbles: true,
    })
  );
}

/* ==========================================================
   RENDER SETTLEMENT
========================================================== */

const nextRender = () =>
  new Promise((resolve) => {
    const timeout = setTimeout(
      resolve,
      300
    );

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        clearTimeout(timeout);

        resolve();
      });
    });
  });

/* ==========================================================
   VERIFIED ACTION EXECUTION
========================================================== */

export async function executeUiPlan(
  context,
  action,
  {
    signal,
    beforeClick,
  } = {}
) {
  const preview = describeUiPlan(
    context,
    action
  );

  let completed = 0;

  try {
    for (
      const [index, step] of action.steps.entries()
    ) {
      if (signal?.aborted) {
        throw new Error(
          'Workflow stopped.'
        );
      }

      assertSnapshot(
        context,
        action
      );

      const { element, control } =
        validatedTarget(
          context,
          step
        );

      /* ----------------------------------------------------
         INPUT AUTOFILL
      ---------------------------------------------------- */

      if (step.kind === 'fill') {
        const required =
          element.required ||
          element.getAttribute(
            'aria-required'
          ) === 'true';

        if (
          required &&
          !step.value.trim()
        ) {
          throw new Error(
            `“${control.label}” is required.`
          );
        }

        if (
          step.value &&
          element.minLength >= 0 &&
          step.value.length <
            element.minLength
        ) {
          throw new Error(
            `“${control.label}” needs at least ${element.minLength} characters.`
          );
        }

        if (
          element.maxLength >= 0 &&
          step.value.length >
            element.maxLength
        ) {
          throw new Error(
            `“${control.label}” exceeds its maximum length.`
          );
        }

        const prototype =
          element instanceof HTMLTextAreaElement
            ? HTMLTextAreaElement.prototype
            : HTMLInputElement.prototype;

        writeNative(
          element,
          step.value,
          prototype,
          'value'
        );

        await nextRender();

        if (
          !element.isConnected ||
          element.value !== step.value
        ) {
          throw new Error(
            `“${control.label}” did not accept the requested value.`
          );
        }

      /* ----------------------------------------------------
         DROPDOWN SELECTION
      ---------------------------------------------------- */

      } else if (step.kind === 'select') {
        const choices = Array.from(
          element.options
        ).filter(
          (option) =>
            !option.disabled &&
            !option.hidden &&
            !option.closest(
              'optgroup[disabled]'
            ) &&
            option.value !== '' &&
            safeText(
              option.label ||
                option.text,
              100
            ) === step.value
        );

        if (choices.length !== 1) {
          throw new Error(
            'The option is ambiguous or changed.'
          );
        }

        writeNative(
          element,
          choices[0].value,
          HTMLSelectElement.prototype,
          'value'
        );

        await nextRender();

        if (
          !element.isConnected ||
          element.value !==
            choices[0].value
        ) {
          throw new Error(
            `“${control.label}” did not accept the selection.`
          );
        }

      /* ----------------------------------------------------
         CHECKBOX AND RADIO
      ---------------------------------------------------- */

      } else if (step.kind === 'check') {
        if (
          element.type === 'radio' &&
          !step.checked
        ) {
          throw new Error(
            'Choose another radio option instead.'
          );
        }

        if (
          element.checked !==
          step.checked
        ) {
          element.click();
        }

        await nextRender();

        if (
          !element.isConnected ||
          element.checked !== step.checked
        ) {
          throw new Error(
            `“${control.label}” did not accept the change.`
          );
        }

      /* ----------------------------------------------------
         BUTTON CLICK AND BULK ACTIONS
      ---------------------------------------------------- */

      } else if (step.kind === 'click') {
        const intermediate =
          index < action.steps.length - 1;

        const originalLabel =
          control.label;

        beforeClick?.();

        if (signal?.aborted) {
          throw new Error(
            'Workflow stopped.'
          );
        }

        element.click();

        completed++;

        if (intermediate) {
          await nextRender();

          assertSnapshot(
            context,
            action
          );

          if (signal?.aborted) {
            throw new Error(
              'Workflow stopped.'
            );
          }

          const after =
            classify(element);

          if (
            after?.label === originalLabel &&
            after.batchClick
          ) {
            throw new Error(
              `“${originalLabel}” did not show a verified row change. Review it before continuing.`
            );
          }

          // The next target is checked again
          // against the live page.
        }

        continue;
      } else {
        throw new Error(
          'Unsupported action.'
        );
      }

      completed++;
    }

    return {
      completed,

      total: preview.length,

      clicked:
        action.steps.at(-1).kind === 'click',
    };
  } catch (error) {
    return {
      completed,

      total: preview.length,

      error:
        error.message ||
        'The page action failed.',
    };
  }
}

/* ==========================================================
   SENSITIVE CLICK DETECTION
========================================================== */

export function isTerminalClick(
  context,
  action
) {
  const step =
    action.steps.at(-1);

  if (step?.kind !== 'click') {
    return false;
  }

  const { element, info } =
    validatedTarget(
      context,
      step
    );

  return (
    HIGH_RISK.test(info.rawLabel) ||

    element.matches(
      'button[type="submit"], input[type="submit"], button[type="reset"]'
    ) ||

    (
      element instanceof HTMLButtonElement &&
      element.type === 'submit' &&
      Boolean(element.form)
    )
  );
}

/* ==========================================================
   SAFE AUTOMATIC ACTIONS
========================================================== */

export function canAutoApply(
  context,
  action
) {
  try {
    describeUiPlan(
      context,
      action
    );

    if (
      isTerminalClick(
        context,
        action
      )
    ) {
      return false;
    }

    return action.steps.every(
      (step) => {
        const { element, info } =
          validatedTarget(
            context,
            step
          );

        return (
          element.getAttribute(
            'data-ai-safe'
          ) === 'true' &&

          !HIGH_RISK.test(
            info.rawLabel
          ) &&

          !element.closest(
            '[role="dialog"], dialog, [data-ai-confirm]'
          )
        );
      }
    );
  } catch {
    return false;
  }
}

/* ==========================================================
   PAGE STRUCTURE SIGNATURE
========================================================== */

export function uiStructure(context) {
  if (!context) {
    return '';
  }

  return JSON.stringify([
    context.locationKey,

    context.snapshot.controls.map(
      ({
        kind,
        label,
        options,
      }) => [
        kind,
        label,
        options,
      ]
    ),
  ]);
}

/* ==========================================================
   FORM STATE SIGNATURE
========================================================== */

export function uiFormState(context) {
  return JSON.stringify([
    uiStructure(context),

    context?.snapshot.validation || [],

    context?.snapshot.controls
      .filter(
        (control) =>
          control.kind !== 'click'
      )
      .map(
        (control) => [
          control.id,
          control.empty,
          control.invalid,
          control.currentValue,
          control.currentOption,
          control.checked,
        ]
      ) || [],
  ]);
}

/* ==========================================================
   CURRENT VALIDATION STATUS
========================================================== */

export function hasVisibleValidation(
  context
) {
  return Boolean(
    context?.snapshot.validation?.length ||

    context?.snapshot.controls.some(
      (control) =>
        control.invalid
    )
  );
}

/* ==========================================================
   WORKFLOW TRANSITION WAIT
========================================================== */

const sleep = (ms) =>
  new Promise((resolve) => {
    setTimeout(resolve, ms);
  });

export async function waitForUiChange(
  previous,
  signal,
  {
    timeout = 6500,

    interval = 200,

    shareDraftValues = false,

    includeFormState = false,
  } = {}
) {
  const signature = includeFormState
    ? uiFormState
    : uiStructure;

  const before = signature(
    previous
  );

  const deadline =
    Date.now() + timeout;

  let last = '';

  let stable = 0;

  while (
    !signal?.aborted &&
    Date.now() < deadline
  ) {
    await sleep(interval);

    if (signal?.aborted) {
      break;
    }

    const current =
      captureWorkspaceUi({
        shareDraftValues,
      });

    const key = signature(
      current
    );

    if (
      !current?.snapshot.controls.length ||
      key === before
    ) {
      last = '';

      stable = 0;

      continue;
    }

    stable =
      key === last
        ? stable + 1
        : 1;

    last = key;

    if (stable >= 3) {
      return current;
    }
  }

  return null;
}